import { NextResponse } from "next/server";
import { isValidOrderReference } from "@/lib/format/reference";
import { buildMultiItemWhatsAppUrl, getOrderByReference } from "@/lib/orders/order-service";

export async function GET(request: Request, context: { params: Promise<{ ref: string }> }) {
  const { ref } = await context.params;
  const normalizedRef = ref.trim().toUpperCase();

  if (!isValidOrderReference(normalizedRef)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Référence invalide." } },
      { status: 400 },
    );
  }

  const { searchParams } = new URL(request.url);
  const phone = searchParams.get("phone") ?? undefined;
  if (phone !== undefined && phone.replace(/[^\d]/g, "").length < 4) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION",
          message: "Renseigne au moins les 4 derniers chiffres du téléphone.",
        },
      },
      { status: 400 },
    );
  }

  const order = await getOrderByReference(normalizedRef, phone);
  if (!order) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Commande introuvable." } },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    data: {
      reference: order.reference,
      status: order.status,
      totalFcfa: order.totalFcfa,
      paymentMethod: order.paymentMethod,
      expiresAt: order.expiresAt,
      paidAt: order.paidAt,
      items: order.items,
      whatsappUrl: buildMultiItemWhatsAppUrl(order),
    },
  });
}
