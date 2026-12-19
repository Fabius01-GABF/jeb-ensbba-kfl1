import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { logAdminAction } from "@/lib/admin/admin-service";
import { getCatalogProducts } from "@/lib/data/catalog";
import { requireAdminSession } from "@/lib/security/admin-auth";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const PatchProductSchema = z.object({
  productId: z.string().uuid(),
  priceFcfa: z.number().int().min(0).max(500000),
  active: z.boolean(),
  variants: z
    .array(
      z.object({
        id: z.string().uuid(),
        stock: z.number().int().min(0).max(10000).nullable(),
      }),
    )
    .optional(),
});

export async function GET() {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  const products = await getCatalogProducts();
  return NextResponse.json({ ok: true, data: { products } });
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

  const parsed = PatchProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Données produit invalides." } },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "SERVER_ERROR",
          message: "Supabase requis pour modifier les produits.",
        },
      },
      { status: 503 },
    );
  }

  const { error } = await supabase
    .from("products")
    .update({ price_fcfa: parsed.data.priceFcfa, active: parsed.data.active })
    .eq("id", parsed.data.productId);
  if (error) {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Mise à jour produit échouée." } },
      { status: 500 },
    );
  }

  for (const v of parsed.data.variants ?? []) {
    await supabase.from("product_variants").update({ stock: v.stock }).eq("id", v.id);
  }

  await logAdminAction(admin.userId, "product_update", "products", parsed.data.productId, {
    priceFcfa: parsed.data.priceFcfa,
    active: parsed.data.active,
  });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
