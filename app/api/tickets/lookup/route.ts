import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidOrderReference } from "@/lib/format/reference";
import { lookupOrderAndTicketsForBuyer } from "@/lib/orders/order-service";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const LookupSchema = z.object({
  phone: z.string().trim().min(8).max(24),
  reference: z.string().trim().min(6).max(24),
});

const GENERIC_LOOKUP_ERROR = "Aucune commande validée ne correspond à ces informations.";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`tickets-lookup:${ip}`, 10, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "RATE_LIMIT",
          message:
            "Trop de tentatives. Réessaie dans quelques minutes ou contacte-nous sur WhatsApp.",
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
      { ok: false, error: { code: "NOT_FOUND", message: GENERIC_LOOKUP_ERROR } },
      { status: 404 },
    );
  }

  const parsed = LookupSchema.safeParse(body);
  if (!parsed.success || !isValidOrderReference(parsed.data.reference)) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: GENERIC_LOOKUP_ERROR } },
      { status: 404 },
    );
  }

  const found = await lookupOrderAndTicketsForBuyer(parsed.data.phone, parsed.data.reference);
  if (!found || found.tickets.length === 0) {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: GENERIC_LOOKUP_ERROR } },
      { status: 404 },
    );
  }

  return NextResponse.json({
    ok: true,
    data: {
      reference: found.order.reference,
      buyerName: found.order.buyerName,
      totalFcfa: found.order.totalFcfa,
      tickets: found.tickets,
    },
  });
}
