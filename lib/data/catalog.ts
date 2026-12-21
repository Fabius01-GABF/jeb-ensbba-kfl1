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

const PACK_DESCRIPTION =
  "Tarif unique définitif : accès aux deux jours, tee-shirt officiel JEB et restauration.";

function getSeedCatalog(): CatalogProductView[] {
  const packSeed = seedData.products.find((p) => p.sku === "PACK-JEB") ?? seedData.products[0];
  const variantLabels =
    packSeed &&
    "variants" in packSeed &&
    Array.isArray(packSeed.variants) &&
    packSeed.variants.length > 0
      ? packSeed.variants
      : ["S", "M", "L", "XL", "XXL"];

  return [
    {
      id: "seed-prod-0",
      sku: "PACK-JEB",
      kind: "pack",
      name: "Pass JEB — Tee-shirt + Restauration",
      description: PACK_DESCRIPTION,
      priceFcfa: 2500,
      tbc: false,
      maxPerOrder: 10,
      saleEndsAt: null,
      variants: variantLabels.map((label) => ({
        id: `seed-var-PACK-JEB-${label}`,
        label,
        stock: null,
        reserved: 0,
        remaining: null,
      })),
    },
  ];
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

    const packRows = prodRows.filter((p) => p.sku === "PACK-JEB");
    const selectedRows = packRows.length > 0 ? packRows : prodRows.slice(0, 1);

    return selectedRows.map((p) => ({
      id: p.id,
      sku: "PACK-JEB",
      kind: "pack",
      name: "Pass JEB — Tee-shirt + Restauration",
      description: PACK_DESCRIPTION,
      priceFcfa: 2500,
      tbc: false,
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
