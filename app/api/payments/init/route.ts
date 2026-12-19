import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidOrderReference } from "@/lib/format/reference";
import { getOrderByReference } from "@/lib/orders/order-service";
import { getPaymentProvider } from "@/lib/payments/provider";

const InitPayloadSchema = z.object({
  reference: z.string().trim().min(5),
  method: z.enum(["manual", "momo_mtn", "momo_moov"]).default("manual"),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Corps JSON invalide." } },
      { status: 400 },
    );
  }

  const parsed = InitPayloadSchema.safeParse(body);
  if (!parsed.success || !isValidOrderReference(parsed.data.reference)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Référence de commande invalide." } },
      { status: 400 },
    );
  }

  const order = await getOrderByReference(parsed.data.reference);
  if (!order) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Commande introuvable." } },
      { status: 404 },
    );
  }

  const provider = getPaymentProvider();
  const result = await provider.init(order);
  return NextResponse.json({ ok: true, data: result });
}
