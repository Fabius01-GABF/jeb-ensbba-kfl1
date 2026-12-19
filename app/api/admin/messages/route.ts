import { NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAction } from "@/lib/admin/admin-service";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const MarkHandledSchema = z.object({
  kind: z.enum(["contact", "partner"]),
  id: z.string().uuid(),
  handled: z.boolean(),
});

export async function GET() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ ok: true, data: { messages: [], partnerLeads: [] } });
  }

  const [{ data: messages }, { data: partnerLeads }] = await Promise.all([
    supabase
      .from("contact_messages")
      .select("id, name, contact, subject, message, created_at, handled")
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("partner_leads")
      .select("id, org, person, phone, email, support_type, message, created_at, handled")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return NextResponse.json({
    ok: true,
    data: { messages: messages ?? [], partnerLeads: partnerLeads ?? [] },
  });
}

export async function PATCH(request: Request) {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "JSON invalide." } },
      { status: 400 },
    );
  }

  const parsed = MarkHandledSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Requête invalide." } },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Supabase requis." } },
      { status: 503 },
    );
  }

  const table = parsed.data.kind === "contact" ? "contact_messages" : "partner_leads";
  await supabase.from(table).update({ handled: parsed.data.handled }).eq("id", parsed.data.id);

  await logAdminAction(admin.userId, `${parsed.data.kind}_handled`, table, parsed.data.id, {
    handled: parsed.data.handled,
  });

  return NextResponse.json({ ok: true });
}
