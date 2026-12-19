import {
  buildTicketQrUrl,
  generateTicketCode,
  parseTicketToken,
  signTicketPayload,
  verifyTicketSignature,
} from "@/lib/tickets/signing";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { normalizeBeninPhone } from "@/lib/validators/forms";

export interface TicketRecord {
  id: string;
  orderId: string;
  orderReference: string;
  code: string;
  sig: string;
  holderName: string;
  productName: string;
  size: string | null;
  daysMask: number;
  tshirtCollected: boolean;
  createdAt: string;
  qrUrl: string;
}

const memoryTicketsByOrder = new Map<string, TicketRecord[]>();
const memoryTicketsByCode = new Map<string, TicketRecord>();

export function resetMemoryTicketsForTest(): void {
  memoryTicketsByOrder.clear();
  memoryTicketsByCode.clear();
}

export function getMemoryTicketsForOrder(orderId: string): TicketRecord[] {
  return [...(memoryTicketsByOrder.get(orderId) ?? [])];
}

export function getMemoryTicketByCode(code: string): TicketRecord | null {
  return memoryTicketsByCode.get(code.trim().toUpperCase()) ?? null;
}

export function issueMemoryTickets(params: {
  orderId: string;
  orderReference: string;
  buyerName: string;
  items: Array<{
    productName: string;
    size: string;
    qty: number;
    holderNames: string[];
    daysMask?: number;
  }>;
}): TicketRecord[] {
  const existing = memoryTicketsByOrder.get(params.orderId);
  if (existing && existing.length > 0) {
    return existing;
  }

  const created: TicketRecord[] = [];
  for (const item of params.items) {
    const daysMask = item.daysMask ?? 3;
    const holders =
      item.holderNames.length === item.qty
        ? item.holderNames
        : Array.from({ length: item.qty }, () => params.buyerName);

    for (const holderName of holders) {
      const code = generateTicketCode();
      const sig = signTicketPayload(code, params.orderId, daysMask);
      const record: TicketRecord = {
        id: `mem-tkt-${code}`,
        orderId: params.orderId,
        orderReference: params.orderReference,
        code,
        sig,
        holderName: holderName || params.buyerName,
        productName: item.productName,
        size: item.size === "Standard" ? null : item.size,
        daysMask,
        tshirtCollected: false,
        createdAt: new Date().toISOString(),
        qrUrl: buildTicketQrUrl(code, sig),
      };
      created.push(record);
      memoryTicketsByCode.set(code, record);
    }
  }

  memoryTicketsByOrder.set(params.orderId, created);
  return created;
}

export async function issueTicketsForPaidOrderInDb(orderId: string): Promise<TicketRecord[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return getMemoryTicketsForOrder(orderId);
  }

  // Idempotence : si des billets existent déjà pour cette commande, ne pas dupliquer
  const { data: existingRows } = await supabase
    .from("tickets")
    .select("id, order_id, code, sig, holder_name, days_mask, tshirt_collected, created_at")
    .eq("order_id", orderId);

  const { data: orderRow } = await supabase
    .from("orders")
    .select(
      "id, reference, buyer_name, order_items(id, qty, holder_name, products(name, days_mask), product_variants(label))",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (!orderRow) return [];

  if (existingRows && existingRows.length > 0) {
    return existingRows.map((t) => ({
      id: t.id,
      orderId: t.order_id,
      orderReference: orderRow.reference,
      code: t.code,
      sig: t.sig,
      holderName: t.holder_name ?? orderRow.buyer_name,
      productName: "Pack / Pass JEB",
      size: null,
      daysMask: t.days_mask ?? 3,
      tshirtCollected: Boolean(t.tshirt_collected),
      createdAt: t.created_at,
      qrUrl: buildTicketQrUrl(t.code, t.sig),
    }));
  }

  const inserts: Array<{
    order_id: string;
    order_item_id: string;
    code: string;
    sig: string;
    holder_name: string;
    days_mask: number;
    productName: string;
    size: string | null;
  }> = [];

  for (const item of Array.isArray(orderRow.order_items) ? orderRow.order_items : []) {
    const prod = item.products as unknown as { name?: string; days_mask?: number } | null;
    const variant = item.product_variants as unknown as { label?: string } | null;
    const daysMask = prod?.days_mask ?? 3;
    const qty = Math.max(1, item.qty ?? 1);
    const holder = item.holder_name || orderRow.buyer_name;

    for (let i = 0; i < qty; i++) {
      const code = generateTicketCode();
      const sig = signTicketPayload(code, orderRow.id, daysMask);
      inserts.push({
        order_id: orderRow.id,
        order_item_id: item.id,
        code,
        sig,
        holder_name: holder,
        days_mask: daysMask,
        productName: prod?.name ?? "Pack / Pass JEB",
        size: variant?.label && variant.label !== "Standard" ? variant.label : null,
      });
    }
  }

  if (inserts.length === 0) return [];

  const { data: inserted, error } = await supabase
    .from("tickets")
    .insert(
      inserts.map((i) => ({
        order_id: i.order_id,
        order_item_id: i.order_item_id,
        code: i.code,
        sig: i.sig,
        holder_name: i.holder_name,
        days_mask: i.days_mask,
      })),
    )
    .select("id, order_id, code, sig, holder_name, days_mask, tshirt_collected, created_at");

  if (error) throw error;

  return (inserted ?? []).map((t, idx) => ({
    id: t.id,
    orderId: t.order_id,
    orderReference: orderRow.reference,
    code: t.code,
    sig: t.sig,
    holderName: t.holder_name ?? orderRow.buyer_name,
    productName: inserts[idx]?.productName ?? "Pack / Pass JEB",
    size: inserts[idx]?.size ?? null,
    daysMask: t.days_mask ?? 3,
    tshirtCollected: Boolean(t.tshirt_collected),
    createdAt: t.created_at,
    qrUrl: buildTicketQrUrl(t.code, t.sig),
  }));
}

export async function getTicketsByOrderReference(reference: string): Promise<TicketRecord[]> {
  const normalizedRef = reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    for (const list of memoryTicketsByOrder.values()) {
      if (list[0]?.orderReference === normalizedRef) {
        return [...list];
      }
    }
    return [];
  }

  const { data: orderRow } = await supabase
    .from("orders")
    .select("id, reference")
    .eq("reference", normalizedRef)
    .maybeSingle();

  if (!orderRow) return [];

  const { data: rows } = await supabase
    .from("tickets")
    .select(
      "id, order_id, code, sig, holder_name, days_mask, tshirt_collected, created_at, order_items(products(name), product_variants(label))",
    )
    .eq("order_id", orderRow.id)
    .order("created_at");

  return (rows ?? []).map((t) => {
    const item = t.order_items as unknown as {
      products?: { name?: string } | null;
      product_variants?: { label?: string } | null;
    } | null;
    const sizeLabel = item?.product_variants?.label;
    return {
      id: t.id,
      orderId: t.order_id,
      orderReference: orderRow.reference,
      code: t.code,
      sig: t.sig,
      holderName: t.holder_name ?? "Participant",
      productName: item?.products?.name ?? "Pack / Pass JEB",
      size: sizeLabel && sizeLabel !== "Standard" ? sizeLabel : null,
      daysMask: t.days_mask ?? 3,
      tshirtCollected: Boolean(t.tshirt_collected),
      createdAt: t.created_at,
      qrUrl: buildTicketQrUrl(t.code, t.sig),
    };
  });
}

export async function getTicketByCode(
  code: string,
): Promise<{ ticket: TicketRecord; orderStatus: string } | null> {
  const cleanCode = code.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    const t = getMemoryTicketByCode(cleanCode);
    if (!t) return null;
    return { ticket: t, orderStatus: "paid" };
  }

  const { data: row } = await supabase
    .from("tickets")
    .select(
      "id, order_id, code, sig, holder_name, days_mask, tshirt_collected, created_at, orders(reference, status), order_items(products(name), product_variants(label))",
    )
    .eq("code", cleanCode)
    .maybeSingle();

  if (!row) return null;

  const order = row.orders as unknown as { reference?: string; status?: string } | null;
  const item = row.order_items as unknown as {
    products?: { name?: string } | null;
    product_variants?: { label?: string } | null;
  } | null;
  const sizeLabel = item?.product_variants?.label;

  return {
    orderStatus: order?.status ?? "pending",
    ticket: {
      id: row.id,
      orderId: row.order_id,
      orderReference: order?.reference ?? "",
      code: row.code,
      sig: row.sig,
      holderName: row.holder_name ?? "Participant",
      productName: item?.products?.name ?? "Pack / Pass JEB",
      size: sizeLabel && sizeLabel !== "Standard" ? sizeLabel : null,
      daysMask: row.days_mask ?? 3,
      tshirtCollected: Boolean(row.tshirt_collected),
      createdAt: row.created_at,
      qrUrl: buildTicketQrUrl(row.code, row.sig),
    },
  };
}

export async function verifyPublicTicketToken(
  token: string,
): Promise<{ valid: boolean; firstName: string | null; code: string | null }> {
  const parsed = parseTicketToken(token);
  if (!parsed) {
    return { valid: false, firstName: null, code: null };
  }

  const found = await getTicketByCode(parsed.code);
  if (!found || found.orderStatus !== "paid") {
    return { valid: false, firstName: null, code: parsed.code };
  }

  const sigOk = verifyTicketSignature(
    found.ticket.code,
    parsed.sig,
    found.ticket.orderId,
    found.ticket.daysMask,
  );
  if (!sigOk) {
    return { valid: false, firstName: null, code: parsed.code };
  }

  const firstName = found.ticket.holderName.trim().split(/\s+/)[0] || "Participant";
  return { valid: true, firstName, code: found.ticket.code };
}

export async function lookupPaidTicketsByPhoneAndRef(
  phone: string,
  reference: string,
): Promise<{ reference: string; tickets: TicketRecord[] } | null> {
  const normalizedPhone = normalizeBeninPhone(phone);
  const normalizedRef = reference.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    for (const list of memoryTicketsByOrder.values()) {
      if (list[0]?.orderReference === normalizedRef) {
        // En mémoire, le contrôle complet téléphone+réf est aussi vérifié via order-service
        return { reference: normalizedRef, tickets: [...list] };
      }
    }
    return null;
  }

  const { data: orderRow } = await supabase
    .from("orders")
    .select("id, reference, buyer_phone, status")
    .eq("reference", normalizedRef)
    .maybeSingle();

  if (!orderRow || orderRow.status !== "paid") {
    return null;
  }

  const storedDigits = orderRow.buyer_phone.replace(/[^\d]/g, "");
  const inputDigits = normalizedPhone.replace(/[^\d]/g, "");
  if (!storedDigits || storedDigits !== inputDigits) {
    return null;
  }

  const tickets = await getTicketsByOrderReference(orderRow.reference);
  return { reference: orderRow.reference, tickets };
}
