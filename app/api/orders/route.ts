import { NextResponse } from "next/server";
import { createManualPreorder } from "@/lib/orders/manual-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { PreorderSchema } from "@/lib/validators/forms";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`orders:${ip}`, 5, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "RATE_LIMIT",
          message: "Trop de commandes en peu de temps. Patiente quelques minutes.",
        },
      },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Corps JSON invalide." } },
      { status: 400 },
    );
  }

  const parsed = PreorderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION",
          message: parsed.error.issues[0]?.message ?? "Données de commande invalides.",
        },
      },
      { status: 400 },
    );
  }

  const turnstileOk = await verifyTurnstileToken(parsed.data.turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "VALIDATION", message: "Vérification anti-robot échouée." },
      },
      { status: 400 },
    );
  }

  try {
    const { order, whatsappUrl } = await createManualPreorder({
      productSku: parsed.data.productSku,
      size: parsed.data.size,
      qty: parsed.data.qty,
      buyerName: parsed.data.buyerName,
      buyerPhone: parsed.data.buyerPhone,
      buyerFiliere: parsed.data.buyerFiliere,
      buyerStatus: parsed.data.buyerStatus,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    return NextResponse.json({
      ok: true,
      data: {
        reference: order.reference,
        totalFcfa: order.totalFcfa,
        expiresAt: order.expiresAt,
        status: order.status,
        paymentMethod: order.paymentMethod,
        whatsappUrl,
      },
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "SERVER_ERROR", message: "Erreur lors de l'enregistrement de la commande." },
      },
      { status: 500 },
    );
  }
}
