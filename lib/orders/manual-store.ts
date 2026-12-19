import { formatFcfa } from "@/lib/format/fcfa";
import { generateOrderReference } from "@/lib/format/reference";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { normalizeBeninPhone } from "@/lib/validators/forms";
import seedData from "@/technical/seed.json";

export interface StoredOrderRecord {
  id: string;
  reference: string;
  idempotencyKey: string | null;
  buyerName: string;
  buyerPhone: string;
  buyerFiliere: string | null;
  buyerStatus: string | null;
  productSku: string;
  productName: string;
  size: string | null;
  qty: number;
  unitPriceFcfa: number;
  totalFcfa: number;
  status: "pending" | "paid" | "cancelled" | "expired" | "refunded";
  paymentMethod: string;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

const memoryOrders: StoredOrderRecord[] = [];
const memoryContacts: Array<{
  id: string;
  name: string;
  contact: string;
  subject: string;
  message: string;
  createdAt: string;
}> = [];
const memoryPartners: Array<{
  id: string;
  org: string;
  person: string;
  phone: string;
  email: string | null;
  supportType: string;
  message: string;
  createdAt: string;
}> = [];

function getSeedProduct(sku: string) {
  const found = seedData.products.find((p) => p.sku === sku);
  if (!found) {
    throw new Error("Produit introuvable.");
  }
  return found;
}

export function buildOrderWhatsAppLink(order: {
  reference: string;
  productName: string;
  size: string | null;
  qty: number;
  totalFcfa: number;
  buyerName: string;
  buyerPhone: string;
}): string {
  const sizeText = order.size && order.size !== "Standard" ? ` (Taille ${order.size})` : "";
  const message = [
    `Bonjour l'équipe JEB 2027 !`,
    `Je souhaite confirmer ma commande *${order.reference}* :`,
    `- Produit : ${order.productName}${sizeText} × ${order.qty}`,
    `- Total indicatif : ${formatFcfa(order.totalFcfa)}`,
    `- Nom : ${order.buyerName}`,
    `- Téléphone : ${order.buyerPhone}`,
  ].join("\n");

  return buildWhatsAppUrl(SITE_CONFIG.whatsappPrimary, message);
}

export async function saveContactMessage(input: {
  name: string;
  contact: string;
  subject: string;
  message: string;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    memoryContacts.unshift({
      id: `mem-contact-${Date.now()}`,
      ...input,
      createdAt: new Date().toISOString(),
    });
    return;
  }

  const { error } = await supabase.from("contact_messages").insert({
    name: input.name,
    contact: input.contact,
    subject: input.subject,
    message: input.message,
  });
  if (error) throw error;
}

export async function savePartnerLead(input: {
  org: string;
  person: string;
  phone: string;
  email?: string;
  supportType: string;
  message: string;
}) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    memoryPartners.unshift({
      id: `mem-partner-${Date.now()}`,
      org: input.org,
      person: input.person,
      phone: input.phone,
      email: input.email || null,
      supportType: input.supportType,
      message: input.message,
      createdAt: new Date().toISOString(),
    });
    return;
  }

  const { error } = await supabase.from("partner_leads").insert({
    org: input.org,
    person: input.person,
    phone: input.phone,
    email: input.email || null,
    support_type: input.supportType,
    message: input.message,
  });
  if (error) throw error;
}

export async function createManualPreorder(input: {
  productSku: "PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB";
  size?: string;
  qty: number;
  buyerName: string;
  buyerPhone: string;
  buyerFiliere?: string;
  buyerStatus?: string;
  idempotencyKey?: string;
}): Promise<{ order: StoredOrderRecord; whatsappUrl: string }> {
  const normalizedPhone = normalizeBeninPhone(input.buyerPhone);
  const seedProduct = getSeedProduct(input.productSku);
  const requiresSize = input.productSku !== "PASS-JEB";
  const resolvedSize = requiresSize ? input.size || "M" : "Standard";
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    if (input.idempotencyKey) {
      const existing = memoryOrders.find((o) => o.idempotencyKey === input.idempotencyKey);
      if (existing) {
        return { order: existing, whatsappUrl: buildOrderWhatsAppLink(existing) };
      }
    }

    const totalFcfa = seedProduct.price_fcfa * input.qty;
    const order: StoredOrderRecord = {
      id: `mem-ord-${Date.now()}`,
      reference: generateOrderReference(),
      idempotencyKey: input.idempotencyKey ?? null,
      buyerName: input.buyerName,
      buyerPhone: normalizedPhone,
      buyerFiliere: input.buyerFiliere || null,
      buyerStatus: input.buyerStatus || null,
      productSku: seedProduct.sku,
      productName: seedProduct.name,
      size: resolvedSize,
      qty: input.qty,
      unitPriceFcfa: seedProduct.price_fcfa,
      totalFcfa,
      status: "pending",
      paymentMethod: "manual",
      expiresAt,
      paidAt: null,
      createdAt: new Date().toISOString(),
    };
    memoryOrders.unshift(order);
    return { order, whatsappUrl: buildOrderWhatsAppLink(order) };
  }

  // Idempotence en base
  if (input.idempotencyKey) {
    const { data: existingOrder } = await supabase
      .from("orders")
      .select(
        "id, reference, buyer_name, buyer_phone, total_fcfa, status, payment_method, expires_at, paid_at, created_at",
      )
      .eq("idempotency_key", input.idempotencyKey)
      .maybeSingle();

    if (existingOrder) {
      const record: StoredOrderRecord = {
        id: existingOrder.id,
        reference: existingOrder.reference,
        idempotencyKey: input.idempotencyKey,
        buyerName: existingOrder.buyer_name,
        buyerPhone: existingOrder.buyer_phone,
        buyerFiliere: input.buyerFiliere || null,
        buyerStatus: input.buyerStatus || null,
        productSku: seedProduct.sku,
        productName: seedProduct.name,
        size: resolvedSize,
        qty: input.qty,
        unitPriceFcfa: seedProduct.price_fcfa,
        totalFcfa: existingOrder.total_fcfa,
        status: existingOrder.status,
        paymentMethod: existingOrder.payment_method ?? "manual",
        expiresAt: existingOrder.expires_at ?? expiresAt,
        paidAt: existingOrder.paid_at,
        createdAt: existingOrder.created_at,
      };
      return { order: record, whatsappUrl: buildOrderWhatsAppLink(record) };
    }
  }

  // Lire le prix officiel depuis la table products si disponible
  const { data: dbProduct } = await supabase
    .from("products")
    .select("id, sku, name, price_fcfa")
    .eq("sku", input.productSku)
    .maybeSingle();

  const unitPrice = dbProduct?.price_fcfa ?? seedProduct.price_fcfa;
  const productName = dbProduct?.name ?? seedProduct.name;
  const totalFcfa = unitPrice * input.qty;
  const reference = generateOrderReference();

  let variantId: string | null = null;
  if (dbProduct?.id) {
    const { data: dbVariant } = await supabase
      .from("product_variants")
      .select("id")
      .eq("product_id", dbProduct.id)
      .eq("label", resolvedSize)
      .maybeSingle();
    variantId = dbVariant?.id ?? null;
  }

  const { data: insertedOrder, error: orderError } = await supabase
    .from("orders")
    .insert({
      reference,
      idempotency_key: input.idempotencyKey ?? null,
      buyer_name: input.buyerName,
      buyer_phone: normalizedPhone,
      buyer_filiere: input.buyerFiliere || null,
      buyer_status: input.buyerStatus || null,
      total_fcfa: totalFcfa,
      status: "pending",
      payment_method: "manual",
      expires_at: expiresAt,
    })
    .select("id, reference, created_at")
    .single();

  if (orderError) throw orderError;

  if (dbProduct?.id) {
    await supabase.from("order_items").insert({
      order_id: insertedOrder.id,
      product_id: dbProduct.id,
      variant_id: variantId,
      qty: input.qty,
      unit_price_fcfa: unitPrice,
      holder_name: input.buyerName,
    });
  }

  const record: StoredOrderRecord = {
    id: insertedOrder.id,
    reference: insertedOrder.reference,
    idempotencyKey: input.idempotencyKey ?? null,
    buyerName: input.buyerName,
    buyerPhone: normalizedPhone,
    buyerFiliere: input.buyerFiliere || null,
    buyerStatus: input.buyerStatus || null,
    productSku: input.productSku,
    productName,
    size: resolvedSize,
    qty: input.qty,
    unitPriceFcfa: unitPrice,
    totalFcfa,
    status: "pending",
    paymentMethod: "manual",
    expiresAt,
    paidAt: null,
    createdAt: insertedOrder.created_at,
  };

  return { order: record, whatsappUrl: buildOrderWhatsAppLink(record) };
}

export async function listOrdersForAdmin(statusFilter?: string): Promise<StoredOrderRecord[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return statusFilter && statusFilter !== "all"
      ? memoryOrders.filter((o) => o.status === statusFilter)
      : [...memoryOrders];
  }

  let query = supabase
    .from("orders")
    .select(
      "id, reference, idempotency_key, buyer_name, buyer_phone, buyer_filiere, buyer_status, total_fcfa, status, payment_method, expires_at, paid_at, created_at, order_items(qty, unit_price_fcfa, products(sku, name), product_variants(label))",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => {
    const firstItem = Array.isArray(row.order_items) ? row.order_items[0] : undefined;
    const prod = firstItem?.products as unknown as { sku?: string; name?: string } | null;
    const variant = firstItem?.product_variants as unknown as { label?: string } | null;
    return {
      id: row.id,
      reference: row.reference,
      idempotencyKey: row.idempotency_key,
      buyerName: row.buyer_name,
      buyerPhone: row.buyer_phone,
      buyerFiliere: row.buyer_filiere,
      buyerStatus: row.buyer_status,
      productSku: prod?.sku ?? "PACK-JEB",
      productName: prod?.name ?? "Commande JEB",
      size: variant?.label ?? null,
      qty: firstItem?.qty ?? 1,
      unitPriceFcfa: firstItem?.unit_price_fcfa ?? row.total_fcfa,
      totalFcfa: row.total_fcfa,
      status: row.status,
      paymentMethod: row.payment_method ?? "manual",
      expiresAt: row.expires_at ?? row.created_at,
      paidAt: row.paid_at,
      createdAt: row.created_at,
    };
  });
}

export async function markOrderPaidByReference(
  reference: string,
  actorId: string,
): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    const found = memoryOrders.find((o) => o.reference === reference);
    if (!found) return false;
    found.status = "paid";
    found.paidAt = new Date().toISOString();
    return true;
  }

  const { data: updated, error } = await supabase
    .from("orders")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("reference", reference)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (!updated) return false;

  await supabase.from("audit_log").insert({
    actor: actorId,
    action: "order_mark_paid",
    entity: "orders",
    entity_id: reference,
    meta: { via: "admin_p2" },
  });

  return true;
}

/**
 * Neutralise l'injection de formules tableur (=, +, -, @) et échappe les guillemets RFC 4180.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildOrdersCsv(orders: StoredOrderRecord[]): string {
  const header = [
    "Référence",
    "Acheteur",
    "Téléphone",
    "Filière",
    "Produit",
    "Taille",
    "Quantité",
    "Total (F CFA)",
    "Statut",
    "Méthode",
    "Créée le",
    "Payée le",
  ].join(";");

  const rows = orders.map((o) =>
    [
      o.reference,
      o.buyerName,
      o.buyerPhone,
      o.buyerFiliere ?? "",
      o.productName,
      o.size ?? "",
      o.qty,
      o.totalFcfa,
      o.status,
      o.paymentMethod,
      o.createdAt,
      o.paidAt ?? "",
    ]
      .map(escapeCsvCell)
      .join(";"),
  );

  return `\uFEFF${[header, ...rows].join("\r\n")}\r\n`;
}
