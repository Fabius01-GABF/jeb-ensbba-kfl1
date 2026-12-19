import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAction } from "@/lib/admin/admin-service";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const ContentMutationSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("program_toggle"),
    id: z.string().uuid(),
    published: z.boolean(),
  }),
  z.object({
    kind: z.literal("faq_toggle"),
    id: z.number().int(),
    published: z.boolean(),
  }),
  z.object({
    kind: z.literal("partner_toggle"),
    id: z.string().uuid(),
    published: z.boolean(),
  }),
  z.object({
    kind: z.literal("partner_create"),
    name: z.string().trim().min(2).max(120),
    tier: z.enum(["principal", "or", "argent", "media", "technique", "institutionnel"]),
    website: z.string().trim().url().optional().or(z.literal("")),
    published: z.boolean().default(true),
  }),
]);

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
    return NextResponse.json({
      ok: true,
      data: { programItems: [], faqItems: [], partners: [] },
    });
  }

  const [{ data: programItems }, { data: faqItems }, { data: partners }] = await Promise.all([
    supabase.from("program_items").select("id, title, type, published, sort").order("sort"),
    supabase.from("faq_items").select("id, question, category, published, sort").order("sort"),
    supabase.from("partners").select("id, name, tier, website, published, sort").order("sort"),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      programItems: programItems ?? [],
      faqItems: faqItems ?? [],
      partners: partners ?? [],
    },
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

  const parsed = ContentMutationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Données de contenu invalides." } },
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

  const payload = parsed.data;
  if (payload.kind === "program_toggle") {
    await supabase
      .from("program_items")
      .update({ published: payload.published })
      .eq("id", payload.id);
    await logAdminAction(admin.userId, "program_toggle", "program_items", payload.id, {
      published: payload.published,
    });
  } else if (payload.kind === "faq_toggle") {
    await supabase.from("faq_items").update({ published: payload.published }).eq("id", payload.id);
    await logAdminAction(admin.userId, "faq_toggle", "faq_items", String(payload.id), {
      published: payload.published,
    });
  } else if (payload.kind === "partner_toggle") {
    await supabase.from("partners").update({ published: payload.published }).eq("id", payload.id);
    await logAdminAction(admin.userId, "partner_toggle", "partners", payload.id, {
      published: payload.published,
    });
  } else if (payload.kind === "partner_create") {
    const { data } = await supabase
      .from("partners")
      .insert({
        name: payload.name,
        tier: payload.tier,
        website: payload.website || null,
        published: payload.published,
      })
      .select("id")
      .single();
    await logAdminAction(admin.userId, "partner_create", "partners", data?.id ?? payload.name, {
      tier: payload.tier,
    });
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
