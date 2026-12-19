import { NextResponse } from "next/server";
import { createTransactionalOrder, OrderServiceError } from "@/lib/orders/order-service";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { PreorderSchema } from "@/lib/validators/forms";
import { CreateCartOrderSchema, type CreateCartOrderInput } from "@/lib/validators/orders";

function normalizeOrderPayload(
  rawBody: unknown,
): { success: true; data: CreateCartOrderInput } | { success: false; message: string } {
  const cartParsed = CreateCartOrderSchema.safeParse(rawBody);
  if (cartParsed.success) {
    return { success: true, data: cartParsed.data };
  }

  const singleParsed = PreorderSchema.safeParse(rawBody);
  if (singleParsed.success) {
    const s = singleParsed.data;
    return {
      success: true,
      data: {
        items: [
          {
            productSku: s.productSku,
            size: s.size,
            qty: s.qty,
            holderNames: Array.from({ length: s.qty }, () => s.buyerName),
          },
        ],
        buyer: {
          fullName: s.buyerName,
          phone: s.buyerPhone,
          filiere: s.buyerFiliere,
          status: s.buyerStatus,
        },
        acceptTerms: true,
        idempotencyKey: s.idempotencyKey,
        turnstileToken: s.turnstileToken,
      },
    };
  }

  return {
    success: false,
    message: cartParsed.error.issues[0]?.message ?? "Données de commande invalides.",
  };
}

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

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Corps JSON invalide." } },
      { status: 400 },
    );
  }

  const normalized = normalizeOrderPayload(rawBody);
  if (!normalized.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: normalized.message } },
      { status: 400 },
    );
  }

  const turnstileOk = await verifyTurnstileToken(normalized.data.turnstileToken, ip);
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
    const { order, whatsappUrl } = await createTransactionalOrder(normalized.data);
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
  } catch (err) {
    if (err instanceof OrderServiceError) {
      return NextResponse.json(
        { ok: false, error: { code: err.code, message: err.message } },
        { status: err.code === "OUT_OF_STOCK" ? 409 : 400 },
      );
    }
    return NextResponse.json(
      {
        ok: false,
        error: { code: "SERVER_ERROR", message: "Erreur lors de l'enregistrement de la commande." },
      },
      { status: 500 },
    );
  }
}
