import { NextResponse } from "next/server";
import { savePartnerLead } from "@/lib/orders/manual-store";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import { PartnerFormSchema } from "@/lib/validators/forms";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`partners:${ip}`, 5, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "RATE_LIMIT",
          message: "Trop de soumissions. Réessaie dans quelques minutes ou écris sur WhatsApp.",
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

  const parsed = PartnerFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION",
          message: parsed.error.issues[0]?.message ?? "Formulaire invalide.",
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
    await savePartnerLead({
      org: parsed.data.org,
      person: parsed.data.person,
      phone: parsed.data.phone,
      email: parsed.data.email || undefined,
      supportType: parsed.data.supportType,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "SERVER_ERROR", message: "Impossible d'enregistrer ta demande." },
      },
      { status: 500 },
    );
  }
}
