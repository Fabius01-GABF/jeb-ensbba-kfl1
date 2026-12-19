"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextInput } from "@/components/ui/FormFields";
import { formatFcfa } from "@/lib/format/fcfa";
import {
  type CartItem,
  computeCartTotalFcfa,
  loadCartFromStorage,
  removeCartItem,
  saveCartToStorage,
  updateCartItemQty,
} from "@/lib/tickets/cart";

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `jeb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CartCheckoutClient() {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("+229 ");
  const [buyerFiliere, setBuyerFiliere] = useState("");
  const [buyerStatus, setBuyerStatus] = useState("Étudiant·e");
  const [holderOverrides, setHolderOverrides] = useState<Record<string, string>>({});
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [idempotencyKey] = useState<string>(() => makeIdempotencyKey());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCart(loadCartFromStorage());
    setHydrated(true);
  }, []);

  const totalFcfa = computeCartTotalFcfa(cart);

  function updateCart(next: CartItem[]) {
    setCart(next);
    saveCartToStorage(next);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        items: cart.map((item) => ({
          productSku: item.sku,
          size: item.size,
          qty: item.qty,
          holderNames: Array.from({ length: item.qty }, (_, idx) => {
            const key = `${item.sku}:${item.size}:${idx}`;
            return holderOverrides[key]?.trim() || buyerName.trim();
          }),
        })),
        buyer: {
          fullName: buyerName,
          phone: buyerPhone,
          filiere: buyerFiliere || undefined,
          status: buyerStatus || undefined,
        },
        acceptTerms,
        idempotencyKey,
        turnstileToken,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        data?: { reference: string };
        error?: { message?: string };
      };

      if (!res.ok || !json.ok || !json.data) {
        setError(json.error?.message ?? "Impossible de créer la commande.");
        return;
      }

      saveCartToStorage([]);
      setCart([]);
      router.push(`/billetterie/paiement/${encodeURIComponent(json.data.reference)}`);
    } catch {
      setError("Erreur réseau. Réessaie ou contacte le BSFE sur WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <Card>
        <p className="text-sm text-[var(--text-muted)]">Chargement du panier…</p>
      </Card>
    );
  }

  if (cart.length === 0) {
    return (
      <Card className="space-y-4 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-[var(--primary)]" aria-hidden="true" />
        <h2 className="text-[length:var(--text-xl)] font-bold">Ton panier est vide</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Ajoute un Pack JEB, un Pass ou un Tee-shirt depuis le catalogue.
        </p>
        <ButtonLink href="/billetterie" variant="primary" size="md">
          Retour à la billetterie
        </ButtonLink>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Récapitulatif panier */}
      <div className="space-y-4 lg:col-span-5">
        <Card className="space-y-4">
          <h2 className="text-[length:var(--text-xl)] font-bold">Récapitulatif</h2>
          <ul className="divide-y divide-[var(--border)]">
            {cart.map((item) => (
              <li key={`${item.sku}-${item.size}`} className="space-y-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold">{item.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {item.size !== "Standard" ? `Taille ${item.size} · ` : ""}
                      {formatFcfa(item.unitPriceFcfa)} / unité
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Retirer ${item.name}`}
                    onClick={() => updateCart(removeCartItem(cart, item.sku, item.size))}
                    className="rounded p-1.5 text-[var(--text-muted)] hover:bg-[var(--jeb-red-100)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-[var(--radius-md)] border border-[var(--border)]">
                    <button
                      type="button"
                      aria-label={`Diminuer ${item.name}`}
                      onClick={() =>
                        updateCart(updateCartItemQty(cart, item.sku, item.size, item.qty - 1))
                      }
                      className="flex h-9 w-9 items-center justify-center"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{item.qty}</span>
                    <button
                      type="button"
                      aria-label={`Augmenter ${item.name}`}
                      onClick={() =>
                        updateCart(updateCartItemQty(cart, item.sku, item.size, item.qty + 1))
                      }
                      className="flex h-9 w-9 items-center justify-center"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-extrabold text-[var(--primary)]">
                    {formatFcfa(item.unitPriceFcfa * item.qty)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="font-bold">Total indicatif</span>
            <span
              className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatFcfa(totalFcfa)}
            </span>
          </div>
        </Card>
      </div>

      {/* Infos acheteur + titulaires */}
      <div className="lg:col-span-7">
        <Card>
          <form onSubmit={(e) => void handleCheckout(e)} className="space-y-5">
            <h2 className="text-[length:var(--text-xl)] font-bold">Tes coordonnées</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                id="cart-buyer-name"
                label="Nom complet"
                placeholder="Ex. Aïcha Bello"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
              />
              <TextInput
                id="cart-buyer-phone"
                label="Téléphone WhatsApp"
                placeholder="+229 01 92 85 34 50"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="cart-buyer-filiere"
                label="Filière (optionnel)"
                value={buyerFiliere}
                onChange={(e) => setBuyerFiliere(e.target.value)}
                options={[
                  { value: "", label: "Non précisée / Externe" },
                  { value: "BM", label: "BM — Biotechnologie Médicale" },
                  { value: "BP", label: "BP — Biotechnologie Pharmaceutique" },
                  { value: "GBA", label: "GBA — Génétique, Biotech & Applications" },
                  { value: "GBB", label: "GBB — Génie Biologique & Bioprocédés" },
                  { value: "DN", label: "DN — Diététique et Nutrition" },
                ]}
              />
              <SelectField
                id="cart-buyer-status"
                label="Statut"
                value={buyerStatus}
                onChange={(e) => setBuyerStatus(e.target.value)}
                options={[
                  { value: "Étudiant·e", label: "Étudiant·e" },
                  { value: "Enseignant·e", label: "Enseignant·e" },
                  { value: "Ancien·ne", label: "Ancien·ne" },
                  { value: "Invité·e", label: "Invité·e" },
                  { value: "Partenaire", label: "Partenaire" },
                ]}
              />
            </div>

            {/* Titulaires si plusieurs unités */}
            {cart.some((i) => i.qty > 1) && (
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-4">
                <p className="text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                  Nom des titulaires (optionnel — par défaut ton nom)
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {cart.flatMap((item) =>
                    Array.from({ length: item.qty }, (_, idx) => {
                      const key = `${item.sku}:${item.size}:${idx}`;
                      return (
                        <TextInput
                          key={key}
                          id={`holder-${key}`}
                          label={`${item.name} #${idx + 1}`}
                          placeholder={buyerName || "Titulaire"}
                          value={holderOverrides[key] ?? ""}
                          onChange={(e) =>
                            setHolderOverrides((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                        />
                      );
                    }),
                  )}
                </div>
              </div>
            )}

            <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 text-xs text-[var(--text-muted)]">
              <input
                type="checkbox"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
                required
              />
              <span>
                J&apos;accepte les{" "}
                <Link href="/legal/cgv" className="font-bold text-[var(--primary)] underline">
                  CGV
                </Link>{" "}
                et la{" "}
                <Link
                  href="/legal/confidentialite"
                  className="font-bold text-[var(--primary)] underline"
                >
                  politique de confidentialité
                </Link>
                .
              </span>
            </label>

            <TurnstileField onToken={setTurnstileToken} />

            {error && (
              <p role="alert" className="text-xs font-bold text-[var(--danger)]">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              Valider la commande ({formatFcfa(totalFcfa)})
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
