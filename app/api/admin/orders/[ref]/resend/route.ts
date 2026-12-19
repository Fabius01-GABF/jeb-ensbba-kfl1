import { NextResponse } from "next/server";
import { buildOrderResendMessage, logAdminAction } from "@/lib/admin/admin-service";
import { isValidOrderReference } from "@/lib/format/reference";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { getOrderByReference } from "@/lib/orders/order-service";
import { requireAdminSession } from "@/lib/security/admin-auth";

export async function POST(_request: Request, context: { params: Promise<{ ref: string }> }) {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  const { ref } = await context.params;
  const normalizedRef = ref.trim().toUpperCase();
  if (!isValidOrderReference(normalizedRef)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Référence invalide." } },
      { status: 400 },
    );
  }

  const order = await getOrderByReference(normalizedRef);
  if (!order) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Commande introuvable." } },
      { status: 404 },
    );
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app";
  const text = buildOrderResendMessage(order, siteUrl);
  const whatsappUrl = buildWhatsAppUrl(order.buyerPhone, text);

  await logAdminAction(admin.userId, "ticket_resend", "orders", normalizedRef, {
    phone: order.buyerPhone,
  });

  return NextResponse.json({ ok: true, data: { whatsappUrl } });
}
