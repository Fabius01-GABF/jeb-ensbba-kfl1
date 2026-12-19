import { NextResponse } from "next/server";
import { markMemoryOrderPaidAndRecordPayment } from "@/lib/orders/order-service";
import { getPaymentProvider } from "@/lib/payments/provider";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const provider = getPaymentProvider();

  let event;
  try {
    event = await provider.verifyWebhook(request.headers, rawBody);
  } catch {
    event = null;
  }

  if (!event) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_SIGNATURE", message: "Signature webhook invalide." } },
      { status: 401 },
    );
  }

  if (event.status !== "paid") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const result = await markMemoryOrderPaidAndRecordPayment({
    reference: event.orderReference,
    provider: event.provider,
    providerTxId: event.providerTxId,
    amountFcfa: event.amountFcfa,
    currency: event.currency,
    raw: event.raw,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: result.reason === "AMOUNT_MISMATCH" ? "PAYMENT_FAILED" : "NOT_FOUND",
          message:
            result.reason === "AMOUNT_MISMATCH"
              ? "Montant ou devise incohérent."
              : "Commande introuvable.",
        },
      },
      { status: result.reason === "AMOUNT_MISMATCH" ? 400 : 404 },
    );
  }

  return NextResponse.json({ ok: true, alreadyProcessed: Boolean(result.alreadyProcessed) });
}
