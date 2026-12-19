import { listOrdersFromUnifiedStore, type OrderRecord } from "@/lib/orders/order-service";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getTicketsByOrderReference, type TicketRecord } from "@/lib/tickets/ticket-service";

export interface AdminDashboardStats {
  totalRevenueFcfa: number;
  paidOrdersCount: number;
  pendingOrdersCount: number;
  ticketsIssuedCount: number;
  tshirtsBySize: Record<string, { paid: number; pending: number }>;
  salesByDay: Array<{ date: string; count: number; totalFcfa: number }>;
  jysTotal: number;
  jysByTemplate: Record<string, number>;
  recentAudit: Array<{
    id: number;
    action: string;
    entity: string;
    entityId: string;
    at: string;
  }>;
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const orders = await listOrdersFromUnifiedStore("all");
  const paidOrders = orders.filter((o) => o.status === "paid");
  const pendingOrders = orders.filter((o) => o.status === "pending");

  const totalRevenueFcfa = paidOrders.reduce((sum, o) => sum + o.totalFcfa, 0);

  const tshirtsBySize: Record<string, { paid: number; pending: number }> = {
    S: { paid: 0, pending: 0 },
    M: { paid: 0, pending: 0 },
    L: { paid: 0, pending: 0 },
    XL: { paid: 0, pending: 0 },
    XXL: { paid: 0, pending: 0 },
  };

  for (const order of orders) {
    if (order.status !== "paid" && order.status !== "pending") continue;
    for (const item of order.items) {
      if (item.productSku === "PASS-JEB" || item.size === "Standard") continue;
      const bucket = tshirtsBySize[item.size] ?? { paid: 0, pending: 0 };
      if (order.status === "paid") bucket.paid += item.qty;
      else bucket.pending += item.qty;
      tshirtsBySize[item.size] = bucket;
    }
  }

  const dayMap = new Map<string, { count: number; totalFcfa: number }>();
  for (const order of paidOrders) {
    const day = (order.paidAt ?? order.createdAt).slice(0, 10);
    const prev = dayMap.get(day) ?? { count: 0, totalFcfa: 0 };
    prev.count += 1;
    prev.totalFcfa += order.totalFcfa;
    dayMap.set(day, prev);
  }
  const salesByDay = Array.from(dayMap.entries())
    .map(([date, val]) => ({ date, ...val }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const supabase = getSupabaseAdmin();
  let ticketsIssuedCount = 0;
  let jysTotal = 0;
  const jysByTemplate: Record<string, number> = {
    royal: 0,
    science: 0,
    nuit: 0,
    filiere: 0,
  };
  let recentAudit: AdminDashboardStats["recentAudit"] = [];

  if (supabase) {
    const [{ count: tktCount }, { data: jysRows }, { data: auditRows }] = await Promise.all([
      supabase.from("tickets").select("id", { count: "exact", head: true }),
      supabase.from("jys_events").select("template"),
      supabase
        .from("audit_log")
        .select("id, action, entity, entity_id, at")
        .order("at", { ascending: false })
        .limit(12),
    ]);

    ticketsIssuedCount = tktCount ?? 0;
    for (const row of jysRows ?? []) {
      jysTotal += 1;
      if (row.template) {
        jysByTemplate[row.template] = (jysByTemplate[row.template] ?? 0) + 1;
      }
    }
    recentAudit = (auditRows ?? []).map((a) => ({
      id: a.id,
      action: a.action ?? "",
      entity: a.entity ?? "",
      entityId: a.entity_id ?? "",
      at: a.at ?? "",
    }));
  } else {
    ticketsIssuedCount = paidOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.qty, 0),
      0,
    );
  }

  return {
    totalRevenueFcfa,
    paidOrdersCount: paidOrders.length,
    pendingOrdersCount: pendingOrders.length,
    ticketsIssuedCount,
    tshirtsBySize,
    salesByDay,
    jysTotal,
    jysByTemplate,
    recentAudit,
  };
}

export async function listAllPaidTicketsForExport(): Promise<TicketRecord[]> {
  const orders = await listOrdersFromUnifiedStore("paid");
  const allTickets: TicketRecord[] = [];
  for (const order of orders) {
    const tickets = await getTicketsByOrderReference(order.reference);
    allTickets.push(...tickets);
  }
  return allTickets;
}

export async function logAdminAction(
  actor: string,
  action: string,
  entity: string,
  entityId: string,
  meta: Record<string, unknown> = {},
): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  await supabase.from("audit_log").insert({
    actor,
    action,
    entity,
    entity_id: entityId,
    meta,
  });
}

export function buildOrderResendMessage(order: OrderRecord, siteUrl: string): string {
  const cleanSite = siteUrl.replace(/\/+$/, "");
  return `Bonjour ${order.buyerName} ! Ta commande JEB 2027 (${order.reference}) est confirmée. Retrouve et télécharge ton billet QR ici : ${cleanSite}/commande/${order.reference}`;
}
