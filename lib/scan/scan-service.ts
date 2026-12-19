import { logAdminAction } from "@/lib/admin/admin-service";
import { listOrdersFromUnifiedStore } from "@/lib/orders/order-service";
import {
  buildTokenVerifierHash,
  hasTshirtEntitled,
  isTicketValidForDay,
  parseQrTokenInput,
  type OfflineTicketRosterEntry,
  type RecentScanEntry,
  type ScanDay,
  type ScanEvaluationResult,
  type ScanSummaryStats,
} from "@/lib/scan/offline-verifier";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { verifyTicketSignature } from "@/lib/tickets/signing";
import {
  getMemoryTicketsForOrder,
  getTicketByCode,
  type TicketRecord,
} from "@/lib/tickets/ticket-service";

interface MemoryScanLog {
  id: string;
  ticketId: string;
  code: string;
  day: ScanDay;
  scannedBy: string;
  scannedAt: string;
  holderName: string;
  productName: string;
  size: string | null;
}

const memoryScanLogsByTicketDay = new Map<string, MemoryScanLog>();
const memoryTshirtCollected = new Map<string, boolean>();

export function resetMemoryScanLogsForTest(): void {
  memoryScanLogsByTicketDay.clear();
  memoryTshirtCollected.clear();
}

export async function verifyAndRecordTicketScan(params: {
  qrInput: string;
  day: ScanDay;
  scannedBy: string;
  scannedAtIso?: string;
}): Promise<ScanEvaluationResult> {
  const scannedAt = params.scannedAtIso ?? new Date().toISOString();
  const parsed = parseQrTokenInput(params.qrInput);

  if (!parsed) {
    return {
      status: "invalid",
      reason: "QR code invalide : format attendu JEB-XXXXXXXX.SIGNATURE.",
      day: params.day,
      scannedAt,
      firstScannedAt: null,
      ticket: null,
    };
  }

  const found = await getTicketByCode(parsed.code);
  if (!found || found.orderStatus !== "paid") {
    return {
      status: "invalid",
      reason: found
        ? "Commande associée non confirmée (paiement en attente ou annulé)."
        : "Billet introuvable.",
      day: params.day,
      scannedAt,
      firstScannedAt: null,
      ticket: null,
    };
  }

  const sigValid = verifyTicketSignature(
    found.ticket.code,
    parsed.sig,
    found.ticket.orderId,
    found.ticket.daysMask,
  );
  if (!sigValid) {
    return {
      status: "invalid",
      reason: "Signature cryptographique incorrecte (billet falsifié ou altéré).",
      day: params.day,
      scannedAt,
      firstScannedAt: null,
      ticket: null,
    };
  }

  const collected = memoryTshirtCollected.get(found.ticket.code) ?? found.ticket.tshirtCollected;

  const ticketInfo = {
    code: found.ticket.code,
    orderReference: found.ticket.orderReference,
    holderName: found.ticket.holderName,
    productName: found.ticket.productName,
    size: found.ticket.size,
    tshirtCollected: collected,
    hasTshirt: hasTshirtEntitled(found.ticket.productName, found.ticket.size),
  };

  if (!isTicketValidForDay(found.ticket.daysMask, params.day)) {
    return {
      status: "invalid",
      reason: `Ce billet ne donne pas accès au Jour ${params.day}.`,
      day: params.day,
      scannedAt,
      firstScannedAt: null,
      ticket: ticketInfo,
    };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const key = `${found.ticket.code}:${params.day}`;
    const existing = memoryScanLogsByTicketDay.get(key);
    if (existing) {
      return {
        status: "already_used",
        reason: "Billet déjà validé pour cette journée.",
        day: params.day,
        scannedAt,
        firstScannedAt: existing.scannedAt,
        ticket: ticketInfo,
      };
    }

    memoryScanLogsByTicketDay.set(key, {
      id: `mem-scan-${key}`,
      ticketId: found.ticket.id,
      code: found.ticket.code,
      day: params.day,
      scannedBy: params.scannedBy,
      scannedAt,
      holderName: found.ticket.holderName,
      productName: found.ticket.productName,
      size: found.ticket.size,
    });

    return {
      status: "valid",
      reason: "Billet valide — accès autorisé.",
      day: params.day,
      scannedAt,
      firstScannedAt: null,
      ticket: ticketInfo,
    };
  }

  const { data: existingLog } = await supabase
    .from("scan_logs")
    .select("id, scanned_at")
    .eq("ticket_id", found.ticket.id)
    .eq("day", params.day)
    .maybeSingle();

  if (existingLog) {
    return {
      status: "already_used",
      reason: "Billet déjà validé pour cette journée.",
      day: params.day,
      scannedAt,
      firstScannedAt: existingLog.scanned_at ?? scannedAt,
      ticket: ticketInfo,
    };
  }

  const { error: insertErr } = await supabase.from("scan_logs").insert({
    ticket_id: found.ticket.id,
    day: params.day,
    result: "valid",
    scanned_by: params.scannedBy,
    scanned_at: scannedAt,
  });

  if (insertErr) {
    // Gestion concurrence (contrainte unique (ticket_id, day)) : le premier scan gagne
    const { data: conflictLog } = await supabase
      .from("scan_logs")
      .select("scanned_at")
      .eq("ticket_id", found.ticket.id)
      .eq("day", params.day)
      .maybeSingle();

    if (conflictLog) {
      return {
        status: "already_used",
        reason: "Billet déjà validé pour cette journée.",
        day: params.day,
        scannedAt,
        firstScannedAt: conflictLog.scanned_at ?? scannedAt,
        ticket: ticketInfo,
      };
    }

    throw insertErr;
  }

  return {
    status: "valid",
    reason: "Billet valide — accès autorisé.",
    day: params.day,
    scannedAt,
    firstScannedAt: null,
    ticket: ticketInfo,
  };
}

export async function markTicketTshirtCollected(params: {
  code: string;
  collected: boolean;
  actor: string;
}): Promise<{ ok: boolean; code: string; tshirtCollected: boolean }> {
  const cleanCode = params.code.trim().toUpperCase();
  const found = await getTicketByCode(cleanCode);
  if (!found || found.orderStatus !== "paid") {
    return { ok: false, code: cleanCode, tshirtCollected: false };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    memoryTshirtCollected.set(cleanCode, params.collected);
    found.ticket.tshirtCollected = params.collected;
    return { ok: true, code: cleanCode, tshirtCollected: params.collected };
  }

  const { error } = await supabase
    .from("tickets")
    .update({ tshirt_collected: params.collected })
    .eq("id", found.ticket.id);

  if (error) throw error;

  await logAdminAction(params.actor, "ticket_tshirt_collected", "tickets", found.ticket.id, {
    code: cleanCode,
    collected: params.collected,
  });

  return { ok: true, code: cleanCode, tshirtCollected: params.collected };
}

export async function getScanDashboardSnapshot(day: ScanDay): Promise<{
  stats: ScanSummaryStats;
  roster: OfflineTicketRosterEntry[];
  recentScans: RecentScanEntry[];
}> {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const paidOrders = await listOrdersFromUnifiedStore("paid");
    const tickets: TicketRecord[] = [];
    for (const order of paidOrders) {
      tickets.push(...getMemoryTicketsForOrder(order.id));
    }

    const roster: OfflineTicketRosterEntry[] = tickets.map((t) => {
      const log1 = memoryScanLogsByTicketDay.get(`${t.code}:1`);
      const log2 = memoryScanLogsByTicketDay.get(`${t.code}:2`);
      const collected = memoryTshirtCollected.get(t.code) ?? t.tshirtCollected;
      return {
        ticketId: t.id,
        code: t.code,
        orderReference: t.orderReference,
        holderName: t.holderName,
        productName: t.productName,
        size: t.size,
        daysMask: t.daysMask,
        tshirtCollected: collected,
        verifierHash: buildTokenVerifierHash(t.code, t.sig),
        scannedDay1At: log1?.scannedAt ?? null,
        scannedDay2At: log2?.scannedAt ?? null,
      };
    });

    const recentScans: RecentScanEntry[] = Array.from(memoryScanLogsByTicketDay.values())
      .filter((l) => l.day === day)
      .sort((a, b) => b.scannedAt.localeCompare(a.scannedAt))
      .slice(0, 20)
      .map((l) => ({
        id: l.id,
        code: l.code,
        holderName: l.holderName,
        productName: l.productName,
        size: l.size,
        day: l.day,
        status: "valid",
        scannedAt: l.scannedAt,
        tshirtCollected: memoryTshirtCollected.get(l.code) ?? false,
      }));

    const expectedCount = roster.filter((r) => isTicketValidForDay(r.daysMask, day)).length;
    const scannedCount = roster.filter((r) =>
      day === 1 ? Boolean(r.scannedDay1At) : Boolean(r.scannedDay2At),
    ).length;
    const tshirtsExpectedCount = roster.filter((r) =>
      hasTshirtEntitled(r.productName, r.size),
    ).length;
    const tshirtsCollectedCount = roster.filter(
      (r) => hasTshirtEntitled(r.productName, r.size) && r.tshirtCollected,
    ).length;

    return {
      stats: {
        day,
        scannedCount,
        expectedCount,
        tshirtsCollectedCount,
        tshirtsExpectedCount,
      },
      roster,
      recentScans,
    };
  }

  const { data: ticketRows } = await supabase
    .from("tickets")
    .select(
      "id, code, sig, holder_name, days_mask, tshirt_collected, orders!inner(reference, status), order_items(products(name), product_variants(label))",
    )
    .eq("orders.status", "paid");

  const { data: scanRows } = await supabase
    .from("scan_logs")
    .select("id, ticket_id, day, result, scanned_at")
    .order("scanned_at", { ascending: false });

  const logByTicketDay = new Map<string, string>();
  for (const s of scanRows ?? []) {
    if (s.ticket_id && (s.day === 1 || s.day === 2) && s.scanned_at) {
      logByTicketDay.set(`${s.ticket_id}:${s.day}`, s.scanned_at);
    }
  }

  const roster: OfflineTicketRosterEntry[] = (ticketRows ?? []).map((t) => {
    const order = t.orders as unknown as { reference?: string } | null;
    const item = t.order_items as unknown as {
      products?: { name?: string } | null;
      product_variants?: { label?: string } | null;
    } | null;
    const sizeLabel = item?.product_variants?.label;
    const size = sizeLabel && sizeLabel !== "Standard" ? sizeLabel : null;

    return {
      ticketId: t.id,
      code: t.code,
      orderReference: order?.reference ?? "",
      holderName: t.holder_name ?? "Participant",
      productName: item?.products?.name ?? "Pack / Pass JEB",
      size,
      daysMask: t.days_mask ?? 3,
      tshirtCollected: Boolean(t.tshirt_collected),
      verifierHash: buildTokenVerifierHash(t.code, t.sig),
      scannedDay1At: logByTicketDay.get(`${t.id}:1`) ?? null,
      scannedDay2At: logByTicketDay.get(`${t.id}:2`) ?? null,
    };
  });

  const rosterById = new Map(roster.map((r) => [r.ticketId, r]));
  const recentScans: RecentScanEntry[] = (scanRows ?? [])
    .filter((s) => s.day === day && s.ticket_id && rosterById.has(s.ticket_id))
    .slice(0, 20)
    .map((s) => {
      const r = rosterById.get(s.ticket_id!)!;
      return {
        id: s.id,
        code: r.code,
        holderName: r.holderName,
        productName: r.productName,
        size: r.size,
        day,
        status: (s.result as "valid" | "already_used" | "invalid") ?? "valid",
        scannedAt: s.scanned_at ?? new Date().toISOString(),
        tshirtCollected: r.tshirtCollected,
      };
    });

  const expectedCount = roster.filter((r) => isTicketValidForDay(r.daysMask, day)).length;
  const scannedCount = roster.filter((r) =>
    day === 1 ? Boolean(r.scannedDay1At) : Boolean(r.scannedDay2At),
  ).length;
  const tshirtsExpectedCount = roster.filter((r) =>
    hasTshirtEntitled(r.productName, r.size),
  ).length;
  const tshirtsCollectedCount = roster.filter(
    (r) => hasTshirtEntitled(r.productName, r.size) && r.tshirtCollected,
  ).length;

  return {
    stats: {
      day,
      scannedCount,
      expectedCount,
      tshirtsCollectedCount,
      tshirtsExpectedCount,
    },
    roster,
    recentScans,
  };
}
