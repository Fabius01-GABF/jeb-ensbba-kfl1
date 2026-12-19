"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { CatalogProductView } from "@/lib/data/catalog";

interface AdminProductsClientProps {
  initialProducts: CatalogProductView[];
}

export function AdminProductsClient({ initialProducts }: AdminProductsClientProps) {
  const [products, setProducts] = useState(initialProducts);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function handleSave(product: CatalogProductView) {
    setSavingId(product.id);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          priceFcfa: product.priceFcfa,
          active: true,
          variants: product.variants
            .filter((v) => !v.id.startsWith("seed-"))
            .map((v) => ({ id: v.id, stock: v.stock })),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: { message?: string } };
      if (!res.ok || !json.ok) {
        setStatusMsg(json.error?.message ?? "Erreur de sauvegarde.");
        return;
      }
      setStatusMsg(`${product.name} mis à jour et site revalidé.`);
    } catch {
      setStatusMsg("Erreur réseau.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1
          className="font-extrabold"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-2xl)" }}
        >
          Produits &amp; stocks par taille
        </h1>
      </div>

      {statusMsg && (
        <p role="status" className="text-sm font-bold text-[var(--primary)]">
          {statusMsg}
        </p>
      )}

      <div className="space-y-4">
        {products.map((product) => (
          <Card key={product.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="neutral">{product.sku}</Badge>
                <h2 className="mt-1 text-lg font-bold">{product.name}</h2>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`price-${product.id}`} className="text-xs font-bold">
                  Prix (F CFA)
                </label>
                <input
                  id={`price-${product.id}`}
                  type="number"
                  min={0}
                  step={100}
                  value={product.priceFcfa}
                  onChange={(e) => {
                    const priceFcfa = Math.max(0, Number(e.target.value) || 0);
                    setProducts((prev) =>
                      prev.map((p) => (p.id === product.id ? { ...p, priceFcfa } : p)),
                    );
                  }}
                  className="min-h-[40px] w-32 rounded-[var(--radius-md)] border border-[var(--border)] px-3 text-sm font-bold"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-5">
              {product.variants.map((v) => (
                <div
                  key={v.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-3"
                >
                  <p className="text-xs font-extrabold">{v.label}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">Réservés : {v.reserved}</p>
                  <label className="mt-1.5 block text-[11px] font-bold">
                    Stock total
                    <input
                      type="number"
                      min={0}
                      placeholder="Illimité"
                      value={v.stock ?? ""}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const nextStock = raw === "" ? null : Math.max(0, Number(raw) || 0);
                        setProducts((prev) =>
                          prev.map((p) =>
                            p.id === product.id
                              ? {
                                  ...p,
                                  variants: p.variants.map((vr) =>
                                    vr.id === v.id ? { ...vr, stock: nextStock } : vr,
                                  ),
                                }
                              : p,
                          ),
                        );
                      }}
                      className="mt-1 min-h-[36px] w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2 text-xs font-bold"
                    />
                  </label>
                </div>
              ))}
            </div>

            <Button
              variant="primary"
              loading={savingId === product.id}
              onClick={() => void handleSave(product)}
              className="!min-h-[40px] text-xs"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Enregistrer
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
