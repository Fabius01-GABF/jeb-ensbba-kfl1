import {
  cancelOrderAndReleaseStock,
  createTransactionalOrder,
  listOrdersFromUnifiedStore,
  markOrderPaidWithTickets,
  type OrderRecord,
} from "@/lib/orders/order-service";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { TicketRecord } from "@/lib/tickets/ticket-service";

export type StoredOrderRecord = OrderRecord;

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
}) {
  return createTransactionalOrder({
    items: [
      {
        productSku: input.productSku,
        size: input.size as "S" | "M" | "L" | "XL" | "XXL" | "Standard" | undefined,
        qty: input.qty,
        holderNames: Array.from({ length: input.qty }, () => input.buyerName),
      },
    ],
    buyer: {
      fullName: input.buyerName,
      phone: input.buyerPhone,
      filiere: input.buyerFiliere,
      status: input.buyerStatus,
    },
    acceptTerms: true,
    idempotencyKey: input.idempotencyKey,
  });
}

export async function listOrdersForAdmin(statusFilter?: string): Promise<OrderRecord[]> {
  return listOrdersFromUnifiedStore(statusFilter);
}

export async function markOrderPaidByReference(
  reference: string,
  actorId: string,
): Promise<boolean> {
  const res = await markOrderPaidWithTickets(reference, actorId);
  return res.ok;
}

export async function cancelOrderByReference(reference: string, actorId: string): Promise<boolean> {
  return cancelOrderAndReleaseStock(reference, actorId);
}

/**
 * Neutralise l'injection de formules tableur (=, +, -, @) et échappe les guillemets RFC 4180.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildOrdersCsv(orders: OrderRecord[]): string {
  const header = [
    "Référence",
    "Acheteur",
    "Téléphone",
    "Filière",
    "Produits",
    "Total (F CFA)",
    "Statut",
    "Méthode",
    "Créée le",
    "Payée le",
  ].join(";");

  const rows = orders.map((o) => {
    const prodSummary = o.items
      .map((i) => `${i.productName}${i.size !== "Standard" ? ` (${i.size})` : ""} x${i.qty}`)
      .join(" + ");

    return [
      o.reference,
      o.buyerName,
      o.buyerPhone,
      o.buyerFiliere ?? "",
      prodSummary,
      o.totalFcfa,
      o.status,
      o.paymentMethod,
      o.createdAt,
      o.paidAt ?? "",
    ]
      .map(escapeCsvCell)
      .join(";");
  });

  return `\uFEFF${[header, ...rows].join("\r\n")}\r\n`;
}

export function buildTshirtsBySizeCsv(orders: OrderRecord[]): string {
  const counts = new Map<string, { paid: number; pending: number }>();
  for (const size of ["S", "M", "L", "XL", "XXL"]) {
    counts.set(size, { paid: 0, pending: 0 });
  }

  for (const order of orders) {
    if (order.status !== "paid" && order.status !== "pending") continue;
    for (const item of order.items) {
      if (item.productSku === "PASS-JEB" || item.size === "Standard") continue;
      const entry = counts.get(item.size) ?? { paid: 0, pending: 0 };
      if (order.status === "paid") entry.paid += item.qty;
      else entry.pending += item.qty;
      counts.set(item.size, entry);
    }
  }

  const header = ["Taille", "Confirmés (payés)", "En attente", "Total"].join(";");
  const rows = Array.from(counts.entries()).map(([size, val]) =>
    [size, val.paid, val.pending, val.paid + val.pending].map(escapeCsvCell).join(";"),
  );
  return `\uFEFF${[header, ...rows].join("\r\n")}\r\n`;
}

export function buildAttendanceCsv(tickets: TicketRecord[]): string {
  const header = [
    "Code billet",
    "Référence commande",
    "Titulaire",
    "Produit",
    "Taille tee-shirt",
    "Tee-shirt remis",
    "Émis le",
  ].join(";");

  const rows = tickets.map((t) =>
    [
      t.code,
      t.orderReference,
      t.holderName,
      t.productName,
      t.size ?? "-",
      t.tshirtCollected ? "Oui" : "Non",
      t.createdAt,
    ]
      .map(escapeCsvCell)
      .join(";"),
  );

  return `\uFEFF${[header, ...rows].join("\r\n")}\r\n`;
}
