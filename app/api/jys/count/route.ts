import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";

const CountPayloadSchema = z
  .object({
    template: z.enum(["royal", "science", "nuit", "filiere"]),
    format: z.enum(["square", "story"]),
  })
  .strict();

// Compteur local de secours lorsque Supabase n'est pas encore configuré
let memoryFallbackCount = 0;

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ ok: true, data: { count: memoryFallbackCount } });
  }

  try {
    const { count, error } = await supabase
      .from("jys_events")
      .select("id", { count: "exact", head: true });
    if (error) throw error;
    return NextResponse.json({ ok: true, data: { count: count ?? 0 } });
  } catch {
    return NextResponse.json({ ok: true, data: { count: memoryFallbackCount } });
  }
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "JSON invalide." } },
      { status: 400 },
    );
  }

  const parsed = CountPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "VALIDATION",
          message: "Seuls template et format sont acceptés (aucune donnée personnelle).",
        },
      },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    memoryFallbackCount += 1;
    return NextResponse.json({ ok: true, data: { count: memoryFallbackCount } });
  }

  try {
    const { error: insertError } = await supabase.from("jys_events").insert({
      template: parsed.data.template,
      format: parsed.data.format,
    });
    if (insertError) throw insertError;

    const { count } = await supabase
      .from("jys_events")
      .select("id", { count: "exact", head: true });

    return NextResponse.json({ ok: true, data: { count: count ?? 1 } });
  } catch {
    memoryFallbackCount += 1;
    return NextResponse.json({ ok: true, data: { count: memoryFallbackCount } });
  }
}
