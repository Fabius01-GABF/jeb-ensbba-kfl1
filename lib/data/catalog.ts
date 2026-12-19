import { createClient } from "@supabase/supabase-js";
import seedData from "@/technical/seed.json";

export interface CatalogVariantView {
  id: string;
  label: string;
  stock: number | null;
  reserved: number;
  remaining: number | null;
}

export interface CatalogProductView {
  id: string;
  sku: "PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB";
  kind: "pack" | "pass" | "tshirt";
  name: string;
  description: string;
  priceFcfa: number;
  tbc: boolean;
  maxPerOrder: number;
  saleEndsAt: string | null;
  variants: CatalogVariantView[];
}

const PRODUCT_PUBLIC_DESCRIPTIONS: Record<string, string> = {
  "PACK-JEB": "Accès aux deux jours, restauration et tee-shirt officiel JEB.",
  "PASS-JEB": "Accès aux deux jours et restauration, sans tee-shirt.",
  "TSHIRT-JEB": "Tee-shirt officiel JEB seul, disponible de S à XXL.",
};

function getSeedCatalog(): CatalogProductView[] {
  return seedData.products.map((p, idx) => {
    const variantLabels =
      "variants" in p && Array.isArray(p.variants) && p.variants.length > 0
        ? p.variants
        : ["Standard"];

    return {
      id: `seed-prod-${idx}`,
      sku: p.sku as CatalogProductView["sku"],
      kind: p.kind as CatalogProductView["kind"],
      name: p.name,
      description: PRODUCT_PUBLIC_DESCRIPTIONS[p.sku] ?? p.description,
      priceFcfa: p.price_fcfa,
      tbc: Boolean(p.tbc),
      maxPerOrder: 10,
      saleEndsAt: null,
      variants: variantLabels.map((label) => ({
        id: `seed-var-${p.sku}-${label}`,
        label,
        stock: null,
        reserved: 0,
        remaining: null,
      })),
    };
  });
}

export async function getCatalogProducts(): Promise<CatalogProductView[]> {
  const fallback = getSeedCatalog();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return fallback;

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [{ data: prodRows }, { data: varRows }] = await Promise.all([
      supabase
        .from("products")
        .select("id, sku, kind, name, description, price_fcfa, max_per_order, sale_ends_at, sort")
        .eq("active", true)
        .order("sort"),
      supabase.from("product_variants").select("id, product_id, label, stock, reserved"),
    ]);

    if (!prodRows || prodRows.length === 0) return fallback;

    const varsByProd = new Map<string, CatalogVariantView[]>();
    for (const v of varRows ?? []) {
      const remaining =
        v.stock === null || v.stock === undefined ? null : Math.max(0, v.stock - (v.reserved ?? 0));
      const list = varsByProd.get(v.product_id) ?? [];
      list.push({
        id: v.id,
        label: v.label,
        stock: v.stock ?? null,
        reserved: v.reserved ?? 0,
        remaining,
      });
      varsByProd.set(v.product_id, list);
    }

    return prodRows.map((p) => ({
      id: p.id,
      sku: p.sku as CatalogProductView["sku"],
      kind: p.kind as CatalogProductView["kind"],
      name: p.name,
      description: PRODUCT_PUBLIC_DESCRIPTIONS[p.sku] ?? p.description ?? "",
      priceFcfa: p.price_fcfa,
      tbc: true,
      maxPerOrder: p.max_per_order ?? 10,
      saleEndsAt: p.sale_ends_at ?? null,
      variants: varsByProd.get(p.id) ?? [
        {
          id: `${p.id}-standard`,
          label: "Standard",
          stock: null,
          reserved: 0,
          remaining: null,
        },
      ],
    }));
  } catch {
    return fallback;
  }
}
