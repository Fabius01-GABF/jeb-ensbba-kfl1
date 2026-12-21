"use client";

import React, { useEffect, useState } from "react";
import { Check, MessageCircle, Minus, Plus, ShoppingBag, ShoppingCart } from "lucide-react";
import { TshirtPreviewCard } from "@/components/tickets/TshirtPreviewCard";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { CatalogProductView } from "@/lib/data/catalog";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";
import {
  addCartItem,
  type CartItem,
  computeCartTotalFcfa,
  loadCartFromStorage,
  saveCartToStorage,
  totalCartUnits,
} from "@/lib/tickets/cart";

interface CatalogClientProps {
  products: CatalogProductView[];
}

export function CatalogClient({ products }: CatalogClientProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of products) {
      const firstAvailable = p.variants.find((v) => v.remaining === null || v.remaining > 0);
      initial[p.sku] = firstAvailable?.label ?? p.variants[0]?.label ?? "Standard";
    }
    return initial;
  });
  const [quantities, setQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const p of products) initial[p.sku] = 1;
    return initial;
  });
  const [justAddedSku, setJustAddedSku] = useState<string | null>(null);

  useEffect(() => {
    setCart(loadCartFromStorage());
  }, []);

  const cartUnits = totalCartUnits(cart);
  const cartTotal = computeCartTotalFcfa(cart);

  function handleAdd(product: CatalogProductView) {
    const sizeLabel = selectedSizes[product.sku] ?? "Standard";
    const variant = product.variants.find((v) => v.label === sizeLabel);
    if (variant?.remaining === 0) return;

    const qty = quantities[product.sku] ?? 1;
    const nextCart = addCartItem(cart, {
      sku: product.sku,
      name: product.name,
      unitPriceFcfa: product.priceFcfa,
      size: sizeLabel,
      qty,
      variantId: variant?.id,
      tbc: product.tbc,
    });
    setCart(nextCart);
    saveCartToStorage(nextCart);
    setJustAddedSku(product.sku);
    window.setTimeout(() => setJustAddedSku((curr) => (curr === product.sku ? null : curr)), 1800);
  }

  return (
    <div className="space-y-10 pb-20">
      <div
        className={`grid gap-5 ${products.length === 1 ? "mx-auto max-w-lg" : "md:grid-cols-3"}`}
      >
        {products.map((product) => {
          const isPack = product.kind === "pack";
          const hasSizes = product.variants.some((v) => v.label !== "Standard");
          const currentSize = selectedSizes[product.sku] ?? "Standard";
          const currentVariant = product.variants.find((v) => v.label === currentSize);
          const remaining = currentVariant?.remaining ?? null;
          const outOfStock = remaining === 0;
          const lowStock = remaining !== null && remaining > 0 && remaining < 15;
          const qty = quantities[product.sku] ?? 1;
          const salesClosed =
            product.saleEndsAt !== null && Date.parse(product.saleEndsAt) <= Date.now();

          return (
            <Card
              key={product.sku}
              interactive
              accentColor={isPack ? "var(--jeb-amber-400)" : "var(--jeb-blue-700)"}
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={isPack ? "amber" : "neutral"}>
                    {isPack
                      ? "Tarif unique définitif"
                      : product.kind === "tshirt"
                        ? "Tee-shirt"
                        : "Pass"}
                  </Badge>
                  {product.tbc && <Badge variant="neutral">À confirmer</Badge>}
                </div>

                {hasSizes && (
                  <TshirtPreviewCard variant="compact" defaultView={isPack ? "face" : "dos"} />
                )}

                <h2 className="text-[length:var(--text-xl)] font-bold">{product.name}</h2>
                <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                  {product.description}
                </p>

                {hasSizes && (
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                      Taille
                    </span>
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label={`Taille pour ${product.name}`}
                    >
                      {product.variants.map((v) => {
                        const selected = v.label === currentSize;
                        const soldOut = v.remaining === 0;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={soldOut}
                            aria-pressed={selected}
                            onClick={() =>
                              setSelectedSizes((prev) => ({ ...prev, [product.sku]: v.label }))
                            }
                            className={`min-h-[38px] min-w-[44px] rounded-[var(--radius-sm)] border px-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              selected
                                ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                                : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                            }`}
                          >
                            {v.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {lowStock && (
                  <Badge variant="amber">
                    Plus que {remaining} en taille {currentSize} !
                  </Badge>
                )}
                {outOfStock && <Badge variant="red">Taille épuisée — choisis-en une autre.</Badge>}
              </div>

              <div className="space-y-3 border-t border-[var(--border)] pt-4">
                <div className="flex items-center justify-between gap-2">
                  <p
                    className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {formatFcfa(product.priceFcfa)}
                  </p>

                  <div className="flex items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)]">
                    <button
                      type="button"
                      aria-label={`Diminuer quantité ${product.name}`}
                      onClick={() =>
                        setQuantities((prev) => ({
                          ...prev,
                          [product.sku]: Math.max(1, (prev[product.sku] ?? 1) - 1),
                        }))
                      }
                      className="flex h-9 w-9 items-center justify-center hover:bg-[var(--jeb-ice-50)]"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-7 text-center text-sm font-bold">{qty}</span>
                    <button
                      type="button"
                      aria-label={`Augmenter quantité ${product.name}`}
                      onClick={() =>
                        setQuantities((prev) => ({
                          ...prev,
                          [product.sku]: Math.min(10, (prev[product.sku] ?? 1) + 1),
                        }))
                      }
                      className="flex h-9 w-9 items-center justify-center hover:bg-[var(--jeb-ice-50)]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {salesClosed ? (
                  <ButtonLink
                    href={buildWhatsAppUrl(
                      SITE_CONFIG.whatsappPrimary,
                      `Bonjour, les ventes en ligne sont fermées, je souhaite commander : ${product.name}.`,
                    )}
                    variant="whatsapp"
                    size="md"
                    external
                    className="w-full"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Vente terminée — WhatsApp
                  </ButtonLink>
                ) : (
                  <Button
                    variant={justAddedSku === product.sku ? "secondary" : "primary"}
                    disabled={outOfStock || cartUnits >= 10}
                    onClick={() => handleAdd(product)}
                    className="w-full"
                  >
                    {justAddedSku === product.sku ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Ajouté au panier
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                        Ajouter au panier
                      </>
                    )}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Vitrine interactive Face / Dos / Studio du tee-shirt officiel */}
      <TshirtPreviewCard variant="showcase" />

      {/* Bandeau Du clic au billet */}
      <Card className="bg-[var(--bg-elevated)]">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--primary)] uppercase">
              Étape 1
            </p>
            <p className="mt-1 font-bold">Choisis ta taille et ta quantité</p>
            <p className="text-xs text-[var(--text-muted)]">
              Tarif unique de 2 500 F CFA (tee-shirt officiel + restauration), jusqu&apos;à 10 par
              commande.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--primary)] uppercase">
              Étape 2
            </p>
            <p className="mt-1 font-bold">Confirme ta commande sur WhatsApp</p>
            <p className="text-xs text-[var(--text-muted)]">
              Aucun paiement direct sur le site : ton récapitulatif s&apos;ouvre dans WhatsApp vers
              le numéro officiel du BSFE.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--primary)] uppercase">
              Étape 3
            </p>
            <p className="mt-1 font-bold">Reçois ta validation</p>
            <p className="text-xs text-[var(--text-muted)]">
              Une fois validée par le BSFE, ta commande est confirmée pour l&apos;accueil et le
              retrait du tee-shirt.
            </p>
          </div>
        </div>
      </Card>

      {/* Groupes / filières */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-[length:var(--text-lg)] font-bold">
            Commande pour un groupe ou une filière ?
          </h3>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Plus de 10 participants ? Écris directement au BSFE sur WhatsApp.
          </p>
        </div>
        <ButtonLink
          href={buildWhatsAppUrl(
            SITE_CONFIG.whatsappSecondary,
            "Bonjour, nous souhaitons commander pour un groupe / une filière (JEB 2027).",
          )}
          variant="whatsapp"
          size="md"
          external
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Commander pour un groupe
        </ButtonLink>
      </div>

      {/* Panier flottant */}
      {cartUnits > 0 && (
        <div
          role="region"
          aria-label="Panier en cours"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[rgba(255,255,255,0.96)] px-3 py-2.5 shadow-[var(--shadow-lg)] backdrop-blur-md sm:px-5"
        >
          <div className="mx-auto flex max-w-[var(--container)] items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--jeb-blue-100)] text-[var(--primary)]">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p
                  className="truncate text-xs font-extrabold sm:text-sm"
                  data-testid="floating-cart-count"
                >
                  {cartUnits} {cartUnits > 1 ? "articles" : "article"}
                </p>
                <p className="truncate text-xs font-bold text-[var(--primary)]">
                  {formatFcfa(cartTotal)}
                </p>
              </div>
            </div>
            <ButtonLink
              href="/billetterie/panier"
              variant="primary"
              size="md"
              className="!min-h-[44px] shrink-0 !px-4 text-xs sm:text-[length:var(--text-sm)]"
            >
              Voir mon panier →
            </ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
