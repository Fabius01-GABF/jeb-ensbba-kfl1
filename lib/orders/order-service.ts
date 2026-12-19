import { formatFcfa } from "@/lib/format/fcfa";
import { generateOrderReference } from "@/lib/format/reference";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import {
  getMemoryTicketsForOrder,
  getTicketsByOrderReference,
  issueMemoryTickets,
  issueTicketsForPaidOrderInDb,
  resetMemoryTicketsForTest,
  type TicketRecord,
} from "@/lib/tickets/ticket-service";
import { normalizeBeninPhone } from "@/lib/validators/forms";
import type { CreateCartOrderInput } from "@/lib/validators/orders";
import seedData from "@/technical/seed.json";

export interface OrderLineSummary {
  productSku: string;
  productName: string;
  size: string;
  qty: number;
  unitPriceFcfa: number;
  holderNames: string[];
  variantId?: string;
}

export interface OrderRecord {
  id: string;
  reference: string;
  idempotencyKey: string | null;
  buyerName: string;
  buyerPhone: string;
  buyerFiliere: string | null;
  buyerStatus: string | null;
  totalFcfa: number;
  status: "pending" | "paid" | "cancelled" | "expired" | "refunded";
  paymentMethod: string;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
  items: OrderLineSummary[];
}

export class OrderServiceError extends Error {
  constructor(
    public readonly code: "OUT_OF_STOCK" | "VALIDATION" | "NOT_FOUND",
    message: string,
  ) {
    super(message);
  }
}

// État en mémoire pour tests unitaires et dev local sans Supabase
interface MemoryVariantStock {
  stock: number | null;
  reserved: number;
}

const memoryOrders = new Map<string, OrderRecord>();
const memoryVariantStocks = new Map<string, MemoryVariantStock>();
const memoryProcessedTxIds = new Set<string>();
const memoryAuditAlerts: Array<{
  action: string;
  entityId: string;
  meta: Record<string, unknown>;
}> = [];

export function setMemoryVariantStockForTest(
  sku: string,
  size: string,
  stock: number | null,
  reserved = 0,
): void {
  memoryVariantStocks.set(`${sku}:${size}`, { stock, reserved });
}

export function resetMemoryOrderStoreForTest(): void {
  memoryOrders.clear();
  memoryVariantStocks.clear();
  memoryProcessedTxIds.clear();
  memoryAuditAlerts.length = 0;
  resetMemoryTicketsForTest();
}

export function getMemoryAuditAlertsForTest() {
  return [...memoryAuditAlerts];
}

function getSeedProduct(sku: string) {
  const found = seedData.products.find((p) => p.sku === sku);
  if (!found) {
    throw new OrderServiceError("VALIDATION", `Produit inconnu : ${sku}`);
  }
  return found;
}

export function buildMultiItemWhatsAppUrl(order: OrderRecord): string {
  const itemLines = order.items.map((item) => {
    const sizeText = item.size && item.size !== "Standard" ? ` (Taille ${item.size})` : "";
    return `- ${item.productName}${sizeText} × ${item.qty} (${formatFcfa(item.unitPriceFcfa * item.qty)})`;
  });

  const message = [
    `Bonjour l'équipe JEB 2027 !`,
    `Je souhaite confirmer ma commande *${order.reference}* :`,
    ...itemLines,
    `Total indicatif : *${formatFcfa(order.totalFcfa)}*`,
    `Nom : ${order.buyerName}`,
    `Téléphone : ${order.buyerPhone}`,
  ].join("\n");

  return buildWhatsAppUrl(SITE_CONFIG.whatsappPrimary, message);
}

export async function createTransactionalOrder(
  input: CreateCartOrderInput,
): Promise<{ order: OrderRecord; whatsappUrl: string }> {
  const normalizedPhone = normalizeBeninPhone(input.buyer.phone);
  const totalUnits = input.items.reduce((sum, l) => sum + l.qty, 0);
  if (totalUnits > 10) {
    throw new OrderServiceError("VALIDATION", "Maximum 10 articles par commande.");
  }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const supabase = getSupabaseAdmin();

  // ===== Mode mémoire (local / tests sans Supabase) =====
  if (!supabase) {
    if (input.idempotencyKey) {
      for (const existing of memoryOrders.values()) {
        if (existing.idempotencyKey === input.idempotencyKey) {
          return { order: existing, whatsappUrl: buildMultiItemWhatsAppUrl(existing) };
        }
      }
    }

    const reservedKeys: Array<{ key: string; qty: number }> = [];
    const builtLines: OrderLineSummary[] = [];

    try {
      for (const line of input.items) {
        const prod = getSeedProduct(line.productSku);
        const size = line.productSku === "PASS-JEB" ? "Standard" : line.size || "M";
        const key = `${line.productSku}:${size}`;
        const stockState = memoryVariantStocks.get(key);

        if (stockState && stockState.stock !== null) {
          if (stockState.reserved + line.qty > stockState.stock) {
            throw new OrderServiceError(
              "OUT_OF_STOCK",
              `Stock insuffisant pour ${prod.name} (taille ${size}).`,
            );
          }
          stockState.reserved += line.qty;
          reservedKeys.push({ key, qty: line.qty });
        }

        const holders = Array.from({ length: line.qty }, (_, idx) => {
          const custom = line.holderNames?.[idx]?.trim();
          return custom || input.buyer.fullName;
        });

        builtLines.push({
          productSku: prod.sku,
          productName: prod.name,
          size,
          qty: line.qty,
          unitPriceFcfa: prod.price_fcfa,
          holderNames: holders,
        });
      }
    } catch (err) {
      // Rollback atomique des réservations déjà effectuées
      for (const r of reservedKeys) {
        const state = memoryVariantStocks.get(r.key);
        if (state) state.reserved = Math.max(0, state.reserved - r.qty);
      }
      throw err;
    }

    const totalFcfa = builtLines.reduce((sum, l) => sum + l.unitPriceFcfa * l.qty, 0);
    const order: OrderRecord = {
      id: `mem-ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reference: generateOrderReference(),
      idempotencyKey: input.idempotencyKey ?? null,
      buyerName: input.buyer.fullName,
      buyerPhone: normalizedPhone,
      buyerFiliere: input.buyer.filiere || null,
      buyerStatus: input.buyer.status || null,
      totalFcfa,
      status: "pending",
      paymentMethod: "manual",
      expiresAt,
      paidAt: null,
      createdAt: new Date().toISOString(),
      items: builtLines,
    };

    memoryOrders.set(order.reference, order);
    return { order, whatsappUrl: buildMultiItemWhatsAppUrl(order) };
  }

  // ===== Mode Supabase transactionnel =====
  if (input.idempotencyKey) {
    const existing = await findOrderByIdempotencyKey(input.idempotencyKey);
    if (existing) {
      return { order: existing, whatsappUrl: buildMultiItemWhatsAppUrl(existing) };
    }
  }

  const skus = Array.from(new Set(input.items.map((l) => l.productSku)));
  const { data: prodRows, error: prodErr } = await supabase
    .from("products")
    .select("id, sku, name, price_fcfa")
    .in("sku", skus);
  if (prodErr) throw prodErr;

  const prodBySku = new Map((prodRows ?? []).map((p) => [p.sku, p]));
  const prodIds = (prodRows ?? []).map((p) => p.id);
  const { data: varRows } = prodIds.length
    ? await supabase
        .from("product_variants")
        .select("id, product_id, label")
        .in("product_id", prodIds)
    : { data: [] };

  const reservedVariants: Array<{ variantId: string; qty: number }> = [];
  const preparedItems: Array<{
    productId: string | null;
    variantId: string | null;
    line: OrderLineSummary;
  }> = [];

  try {
    for (const line of input.items) {
      const seedProd = getSeedProduct(line.productSku);
      const dbProd = prodBySku.get(line.productSku);
      const size = line.productSku === "PASS-JEB" ? "Standard" : line.size || "M";
      const matchedVariant = dbProd
        ? (varRows ?? []).find((v) => v.product_id === dbProd.id && v.label === size)
        : undefined;

      if (matchedVariant) {
        const { data: reservedOk, error: reserveErr } = await supabase.rpc("reserve_stock", {
          p_variant: matchedVariant.id,
          p_qty: line.qty,
        });
        if (reserveErr) throw reserveErr;
        if (!reservedOk) {
          throw new OrderServiceError(
            "OUT_OF_STOCK",
            `Plus assez de stock pour ${dbProd?.name ?? seedProd.name} (taille ${size}).`,
          );
        }
        reservedVariants.push({ variantId: matchedVariant.id, qty: line.qty });
      }

      const unitPrice = dbProd?.price_fcfa ?? seedProd.price_fcfa;
      const prodName = dbProd?.name ?? seedProd.name;
      const holders = Array.from({ length: line.qty }, (_, idx) => {
        const custom = line.holderNames?.[idx]?.trim();
        return custom || input.buyer.fullName;
      });

      preparedItems.push({
        productId: dbProd?.id ?? null,
        variantId: matchedVariant?.id ?? null,
        line: {
          productSku: line.productSku,
          productName: prodName,
          size,
          qty: line.qty,
          unitPriceFcfa: unitPrice,
          holderNames: holders,
          variantId: matchedVariant?.id,
        },
      });
    }
  } catch (err) {
    for (const r of reservedVariants) {
      await supabase.rpc("release_stock", { p_variant: r.variantId, p_qty: r.qty });
    }
    throw err;
  }

  const totalFcfa = preparedItems.reduce(
    (sum, item) => sum + item.line.unitPriceFcfa * item.line.qty,
    0,
  );
  const reference = generateOrderReference();

  const { data: insertedOrder, error: insertErr } = await supabase
    .from("orders")
    .insert({
      reference,
      idempotency_key: input.idempotencyKey ?? null,
      buyer_name: input.buyer.fullName,
      buyer_phone: normalizedPhone,
      buyer_filiere: input.buyer.filiere || null,
      buyer_status: input.buyer.status || null,
      total_fcfa: totalFcfa,
      status: "pending",
      payment_method: "manual",
      expires_at: expiresAt,
    })
    .select("id, reference, created_at")
    .single();

  if (insertErr) {
    for (const r of reservedVariants) {
      await supabase.rpc("release_stock", { p_variant: r.variantId, p_qty: r.qty });
    }
    throw insertErr;
  }

  const itemInserts = preparedItems.flatMap((entry) =>
    entry.line.holderNames.map((holderName) => ({
      order_id: insertedOrder.id,
      product_id: entry.productId,
      variant_id: entry.variantId,
      qty: 1,
      unit_price_fcfa: entry.line.unitPriceFcfa,
      holder_name: holderName,
    })),
  );

  if (itemInserts.length > 0 && itemInserts.some((i) => i.product_id !== null)) {
    await supabase.from("order_items").insert(itemInserts);
  }

  const order: OrderRecord = {
    id: insertedOrder.id,
    reference: insertedOrder.reference,
    idempotencyKey: input.idempotencyKey ?? null,
    buyerName: input.buyer.fullName,
    buyerPhone: normalizedPhone,
    buyerFiliere: input.buyer.filiere || null,
    buyerStatus: input.buyer.status || null,
    totalFcfa,
    status: "pending",
    paymentMethod: "manual",
    expiresAt,
    paidAt: null,
    createdAt: insertedOrder.created_at,
    items: preparedItems.map((p) => p.line),
  };

  return { order, whatsappUrl: buildMultiItemWhatsAppUrl(order) };
}

async function findOrderByIdempotencyKey(key: string): Promise<OrderRecord | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const { data } = await supabase
    .from("orders")
    .select("reference")
    .eq("idempotency_key", key)
    .maybeSingle();

  if (!data?.reference) return null;
  return getOrderByReference(data.reference);
}

export async function getOrderByReference(
  reference: string,
  phoneFilter?: string,
): Promise<OrderRecord | null> {
  const normalizedRef = reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const found = memoryOrders.get(normalizedRef) ?? null;
    if (!found) return null;
    if (phoneFilter) {
      const last4 = phoneFilter.replace(/[^\d]/g, "").slice(-4);
      if (last4.length < 4 || !found.buyerPhone.endsWith(last4)) return null;
    }
    return found;
  }

  const { data: row } = await supabase
    .from("orders")
    .select(
      "id, reference, idempotency_key, buyer_name, buyer_phone, buyer_filiere, buyer_status, total_fcfa, status, payment_method, expires_at, paid_at, created_at, order_items(qty, unit_price_fcfa, holder_name, products(sku, name), product_variants(label))",
    )
    .eq("reference", normalizedRef)
    .maybeSingle();

  if (!row) return null;

  if (phoneFilter) {
    const last4 = phoneFilter.replace(/[^\d]/g, "").slice(-4);
    if (last4.length < 4 || !row.buyer_phone.endsWith(last4)) return null;
  }

  const grouped = new Map<string, OrderLineSummary>();
  for (const item of Array.isArray(row.order_items) ? row.order_items : []) {
    const prod = item.products as unknown as { sku?: string; name?: string } | null;
    const variant = item.product_variants as unknown as { label?: string } | null;
    const sku = prod?.sku ?? "PACK-JEB";
    const size = variant?.label ?? "Standard";
    const groupKey = `${sku}:${size}`;
    const existing = grouped.get(groupKey);
    const holder = item.holder_name || row.buyer_name;

    if (existing) {
      existing.qty += item.qty;
      existing.holderNames.push(holder);
    } else {
      grouped.set(groupKey, {
        productSku: sku,
        productName: prod?.name ?? "Pack JEB",
        size,
        qty: item.qty,
        unitPriceFcfa: item.unit_price_fcfa,
        holderNames: [holder],
      });
    }
  }

  return {
    id: row.id,
    reference: row.reference,
    idempotencyKey: row.idempotency_key,
    buyerName: row.buyer_name,
    buyerPhone: row.buyer_phone,
    buyerFiliere: row.buyer_filiere,
    buyerStatus: row.buyer_status,
    totalFcfa: row.total_fcfa,
    status: row.status,
    paymentMethod: row.payment_method ?? "manual",
    expiresAt: row.expires_at ?? row.created_at,
    paidAt: row.paid_at,
    createdAt: row.created_at,
    items: Array.from(grouped.values()),
  };
}

export async function markMemoryOrderPaidAndRecordPayment(params: {
  reference: string;
  provider: string;
  providerTxId: string;
  amountFcfa: number;
  currency: string;
  raw?: Record<string, unknown>;
}): Promise<{ ok: boolean; alreadyProcessed?: boolean; reason?: string }> {
  const normalizedRef = params.reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    if (memoryProcessedTxIds.has(params.providerTxId)) {
      return { ok: true, alreadyProcessed: true };
    }

    const order = memoryOrders.get(normalizedRef);
    if (!order) return { ok: false, reason: "NOT_FOUND" };

    if (params.currency.toUpperCase() !== "XOF" || params.amountFcfa !== order.totalFcfa) {
      memoryAuditAlerts.push({
        action: "webhook_amount_mismatch",
        entityId: normalizedRef,
        meta: {
          expected: order.totalFcfa,
          received: params.amountFcfa,
          currency: params.currency,
        },
      });
      return { ok: false, reason: "AMOUNT_MISMATCH" };
    }

    memoryProcessedTxIds.add(params.providerTxId);
    if (order.status === "pending") {
      order.status = "paid";
      order.paidAt = new Date().toISOString();
      issueMemoryTickets({
        orderId: order.id,
        orderReference: order.reference,
        buyerName: order.buyerName,
        items: order.items,
      });
    }
    return { ok: true, alreadyProcessed: false };
  }

  // Idempotence via provider_tx_id unique
  const { data: existingTx } = await supabase
    .from("payments")
    .select("id")
    .eq("provider_tx_id", params.providerTxId)
    .maybeSingle();

  if (existingTx) {
    return { ok: true, alreadyProcessed: true };
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id, total_fcfa, status")
    .eq("reference", normalizedRef)
    .maybeSingle();

  if (!order) return { ok: false, reason: "NOT_FOUND" };

  if (params.currency.toUpperCase() !== "XOF" || params.amountFcfa !== order.total_fcfa) {
    await supabase.from("audit_log").insert({
      action: "webhook_amount_mismatch",
      entity: "orders",
      entity_id: normalizedRef,
      meta: {
        expected: order.total_fcfa,
        received: params.amountFcfa,
        currency: params.currency,
        provider_tx_id: params.providerTxId,
      },
    });
    return { ok: false, reason: "AMOUNT_MISMATCH" };
  }

  await supabase.from("payments").insert({
    order_id: order.id,
    provider: params.provider,
    provider_tx_id: params.providerTxId,
    amount_fcfa: params.amountFcfa,
    status: "succeeded",
    raw: params.raw ?? {},
  });

  if (order.status === "pending") {
    await supabase
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", order.id)
      .eq("status", "pending");
    await issueTicketsForPaidOrderInDb(order.id);
  }

  return { ok: true, alreadyProcessed: false };
}

export async function markOrderPaidWithTickets(
  reference: string,
  actorId: string,
): Promise<{ ok: boolean; tickets: TicketRecord[] }> {
  const normalizedRef = reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const order = memoryOrders.get(normalizedRef);
    if (!order || order.status !== "pending") {
      return { ok: false, tickets: [] };
    }
    order.status = "paid";
    order.paidAt = new Date().toISOString();
    const tickets = issueMemoryTickets({
      orderId: order.id,
      orderReference: order.reference,
      buyerName: order.buyerName,
      items: order.items,
    });
    return { ok: true, tickets };
  }

  const { data: updated, error } = await supabase
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("reference", normalizedRef)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (!updated) return { ok: false, tickets: [] };

  const tickets = await issueTicketsForPaidOrderInDb(updated.id);

  await supabase.from("audit_log").insert({
    actor: actorId,
    action: "order_mark_paid",
    entity: "orders",
    entity_id: normalizedRef,
    meta: { tickets_issued: tickets.length },
  });

  return { ok: true, tickets };
}

export async function cancelOrderAndReleaseStock(
  reference: string,
  actorId: string,
): Promise<boolean> {
  const normalizedRef = reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const order = memoryOrders.get(normalizedRef);
    if (!order || order.status !== "pending") return false;
    order.status = "cancelled";
    for (const item of order.items) {
      const stockState = memoryVariantStocks.get(`${item.productSku}:${item.size}`);
      if (stockState) {
        stockState.reserved = Math.max(0, stockState.reserved - item.qty);
      }
    }
    return true;
  }

  const { data: row } = await supabase
    .from("orders")
    .select("id, order_items(variant_id, qty)")
    .eq("reference", normalizedRef)
    .eq("status", "pending")
    .maybeSingle();

  if (!row) return false;

  const { data: updated } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", row.id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (!updated) return false;

  for (const item of Array.isArray(row.order_items) ? row.order_items : []) {
    if (item.variant_id) {
      await supabase.rpc("release_stock", {
        p_variant: item.variant_id,
        p_qty: item.qty,
      });
    }
  }

  await supabase.from("audit_log").insert({
    actor: actorId,
    action: "order_cancel",
    entity: "orders",
    entity_id: normalizedRef,
    meta: {},
  });

  return true;
}

export async function lookupOrderAndTicketsForBuyer(
  phone: string,
  reference: string,
): Promise<{ order: OrderRecord; tickets: TicketRecord[] } | null> {
  const normalizedPhone = normalizeBeninPhone(phone);
  const normalizedRef = reference.trim().toUpperCase();
  const order = await getOrderByReference(normalizedRef);
  if (!order || order.status !== "paid") return null;

  const storedDigits = order.buyerPhone.replace(/[^\d]/g, "");
  const inputDigits = normalizedPhone.replace(/[^\d]/g, "");
  if (!storedDigits || storedDigits !== inputDigits) {
    return null;
  }

  const supabase = getSupabaseAdmin();
  const tickets = supabase
    ? await getTicketsByOrderReference(order.reference)
    : getMemoryTicketsForOrder(order.id);

  return { order, tickets };
}

export async function listOrdersFromUnifiedStore(statusFilter?: string): Promise<OrderRecord[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const all = Array.from(memoryOrders.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    return statusFilter && statusFilter !== "all"
      ? all.filter((o) => o.status === statusFilter)
      : all;
  }

  let query = supabase
    .from("orders")
    .select(
      "id, reference, idempotency_key, buyer_name, buyer_phone, buyer_filiere, buyer_status, total_fcfa, status, payment_method, expires_at, paid_at, created_at, order_items(qty, unit_price_fcfa, holder_name, products(sku, name), product_variants(label))",
    )
    .order("created_at", { ascending: false })
    .limit(300);

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => {
    const grouped = new Map<string, OrderLineSummary>();
    for (const item of Array.isArray(row.order_items) ? row.order_items : []) {
      const prod = item.products as unknown as { sku?: string; name?: string } | null;
      const variant = item.product_variants as unknown as { label?: string } | null;
      const sku = prod?.sku ?? "PACK-JEB";
      const size = variant?.label ?? "Standard";
      const groupKey = `${sku}:${size}`;
      const existing = grouped.get(groupKey);
      const holder = item.holder_name || row.buyer_name;

      if (existing) {
        existing.qty += item.qty;
        existing.holderNames.push(holder);
      } else {
        grouped.set(groupKey, {
          productSku: sku,
          productName: prod?.name ?? "Pack JEB",
          size,
          qty: item.qty,
          unitPriceFcfa: item.unit_price_fcfa,
          holderNames: [holder],
        });
      }
    }

    return {
      id: row.id,
      reference: row.reference,
      idempotencyKey: row.idempotency_key,
      buyerName: row.buyer_name,
      buyerPhone: row.buyer_phone,
      buyerFiliere: row.buyer_filiere,
      buyerStatus: row.buyer_status,
      totalFcfa: row.total_fcfa,
      status: row.status,
      paymentMethod: row.payment_method ?? "manual",
      expiresAt: row.expires_at ?? row.created_at,
      paidAt: row.paid_at,
      createdAt: row.created_at,
      items: Array.from(grouped.values()),
    };
  });
}

/**
 * Expire les commandes `pending` dépassant 24h et libère le stock réservé.
 */
export async function expireStaleOrders(nowMs = Date.now()): Promise<number> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    let expiredCount = 0;
    for (const order of memoryOrders.values()) {
      if (order.status === "pending" && Date.parse(order.expiresAt) <= nowMs) {
        order.status = "expired";
        for (const item of order.items) {
          const stockState = memoryVariantStocks.get(`${item.productSku}:${item.size}`);
          if (stockState) {
            stockState.reserved = Math.max(0, stockState.reserved - item.qty);
          }
        }
        expiredCount += 1;
      }
    }
    return expiredCount;
  }

  const nowIso = new Date(nowMs).toISOString();
  const { data: staleOrders } = await supabase
    .from("orders")
    .select("id, order_items(variant_id, qty)")
    .eq("status", "pending")
    .lte("expires_at", nowIso)
    .limit(100);

  if (!staleOrders || staleOrders.length === 0) return 0;

  let expiredCount = 0;
  for (const row of staleOrders) {
    const { data: updated } = await supabase
      .from("orders")
      .update({ status: "expired" })
      .eq("id", row.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updated) {
      expiredCount += 1;
      for (const item of Array.isArray(row.order_items) ? row.order_items : []) {
        if (item.variant_id) {
          await supabase.rpc("release_stock", {
            p_variant: item.variant_id,
            p_qty: item.qty,
          });
        }
      }
    }
  }

  return expiredCount;
}
