"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, MessageCircle, Minus, Plus, Ticket } from "lucide-react";
import { TurnstileField } from "@/components/security/TurnstileField";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextInput } from "@/components/ui/FormFields";
import type { ProductView } from "@/lib/data/public-content";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

interface PreorderFormProps {
  products: ProductView[];
}

interface OrderConfirmation {
  reference: string;
  totalFcfa: number;
  whatsappUrl: string;
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `jeb-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function PreorderForm({ products }: PreorderFormProps) {
  const [selectedSku, setSelectedSku] = useState<"PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB">(
    "PACK-JEB",
  );
  const [size, setSize] = useState<"S" | "M" | "L" | "XL" | "XXL">("M");
  const [qty, setQty] = useState(1);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("+229 ");
  const [buyerFiliere, setBuyerFiliere] = useState("");
  const [buyerStatus, setBuyerStatus] = useState("Étudiant·e");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => makeIdempotencyKey());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);

  const selectedProduct = useMemo(
    () => products.find((p) => p.sku === selectedSku) ?? products[0]!,
    [products, selectedSku],
  );

  const needsSize = selectedProduct.sku !== "PASS-JEB";
  const totalFcfa = selectedProduct.priceFcfa * qty;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSku: selectedProduct.sku,
          size: needsSize ? size : "Standard",
          qty,
          buyerName,
          buyerPhone,
          buyerFiliere: buyerFiliere || undefined,
          buyerStatus: buyerStatus || undefined,
          acceptTerms,
          idempotencyKey,
          turnstileToken,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        data?: OrderConfirmation;
        error?: { message?: string };
      };

      if (!res.ok || !json.ok || !json.data) {
        setError(json.error?.message ?? "Impossible d'enregistrer ta commande.");
        return;
      }

      setConfirmation(json.data);
    } catch {
      setError("Erreur réseau. Réessaie ou contacte-nous directement sur WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Catalogue 3 produits */}
      <div className="grid gap-5 md:grid-cols-3">
        {products.map((product) => {
          const isSelected = product.sku === selectedProduct.sku;
          const isPack = product.kind === "pack";
          return (
            <Card
              key={product.sku}
              interactive
              accentColor={
                isSelected ? "var(--primary)" : isPack ? "var(--jeb-amber-400)" : undefined
              }
              className={`flex flex-col justify-between gap-4 ${
                isSelected ? "ring-2 ring-[var(--primary)]" : ""
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={isPack ? "amber" : "neutral"}>
                    {isPack ? "Pack complet" : product.kind === "tshirt" ? "Tee-shirt" : "Pass"}
                  </Badge>
                  {product.tbc && <Badge variant="neutral">À confirmer</Badge>}
                </div>
                <h2 className="font-bold text-[var(--text-xl)]">{product.name}</h2>
                <p className="text-[var(--text-muted)] text-[var(--text-sm)]">
                  {product.description}
                </p>
              </div>

              <div className="space-y-3 border-t border-[var(--border)] pt-4">
                <p
                  className="font-extrabold text-[var(--primary)] text-[var(--text-2xl)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatFcfa(product.priceFcfa)}
                </p>
                <Button
                  variant={isSelected ? "primary" : "secondary"}
                  className="w-full"
                  onClick={() => {
                    setSelectedSku(product.sku as "PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB");
                    setConfirmation(null);
                    document
                      .getElementById("preorder-form-section")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {isSelected && <Check className="h-4 w-4" aria-hidden="true" />}
                  {isSelected ? "Sélectionné" : "Choisir ce produit"}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Formulaire de précommande WhatsApp */}
      <div id="preorder-form-section" className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {confirmation ? (
            <Card className="space-y-5 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
              <div className="flex items-center gap-2.5 text-[var(--jeb-green-700)]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <h2 className="font-extrabold text-[var(--text-xl)]">
                  Commande {confirmation.reference} enregistrée !
                </h2>
              </div>
              <p className="text-[var(--jeb-ink-900)] text-[var(--text-sm)]">
                Total indicatif : <strong>{formatFcfa(confirmation.totalFcfa)}</strong>. Clique
                ci-dessous pour envoyer ton message pré-rempli sur WhatsApp et finaliser la
                confirmation avec le BSFE.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={confirmation.whatsappUrl} variant="whatsapp" size="lg" external>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Finaliser sur WhatsApp ({SITE_CONFIG.whatsappPrimaryDisplay})
                </ButtonLink>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    setConfirmation(null);
                    setIdempotencyKey(makeIdempotencyKey());
                  }}
                >
                  Nouvelle commande
                </Button>
              </div>
            </Card>
          ) : (
            <Card>
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                <h2 className="font-extrabold text-[var(--text-xl)]">
                  Précommander &amp; confirmer sur WhatsApp
                </h2>

                <SelectField
                  id="preorder-sku"
                  label="Produit"
                  value={selectedProduct.sku}
                  onChange={(e) =>
                    setSelectedSku(e.target.value as "PACK-JEB" | "PASS-JEB" | "TSHIRT-JEB")
                  }
                  options={products.map((p) => ({
                    value: p.sku,
                    label: `${p.name} — ${formatFcfa(p.priceFcfa)}`,
                  }))}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  {needsSize && (
                    <SelectField
                      id="preorder-size"
                      label="Taille du tee-shirt"
                      value={size}
                      onChange={(e) => setSize(e.target.value as "S" | "M" | "L" | "XL" | "XXL")}
                      options={["S", "M", "L", "XL", "XXL"].map((s) => ({
                        value: s,
                        label: `Taille ${s}`,
                      }))}
                    />
                  )}

                  <div className="flex flex-col gap-1.5">
                    <span className="font-bold text-[var(--text-sm)]">Quantité</span>
                    <div className="flex min-h-[44px] items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] px-2">
                      <button
                        type="button"
                        aria-label="Diminuer la quantité"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--jeb-ice-50)]"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span data-testid="preorder-qty" className="text-base font-extrabold">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Augmenter la quantité"
                        onClick={() => setQty((q) => Math.min(10, q + 1))}
                        className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--jeb-ice-50)]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <TextInput
                    id="preorder-name"
                    label="Nom complet"
                    placeholder="Ex. Aïcha Bello"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                  />
                  <TextInput
                    id="preorder-phone"
                    label="Téléphone WhatsApp"
                    placeholder="+229 01 92 85 34 50"
                    hint="Format Bénin (10 chiffres après +229)"
                    required
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <SelectField
                    id="preorder-filiere"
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
                    id="preorder-status"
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
                      conditions de commande (CGV)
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
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                  Enregistrer &amp; passer sur WhatsApp ({formatFcfa(totalFcfa)})
                </Button>
              </form>
            </Card>
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Card className="space-y-3 bg-[var(--bg-elevated)]">
            <h3 className="font-bold text-[var(--text-lg)]">Comment ça marche ?</h3>
            <ol className="space-y-2.5 text-[var(--text-muted)] text-[var(--text-sm)]">
              <li>
                <strong>1.</strong> Choisis ton produit (Pack, Pass ou Tee-shirt), ta taille et ta
                quantité.
              </li>
              <li>
                <strong>2.</strong> Enregistre ta commande : une référence unique{" "}
                <code>JEB-27-XXXXX</code> est créée.
              </li>
              <li>
                <strong>3.</strong> Un lien WhatsApp pré-rempli s&apos;ouvre vers les numéros
                officiels ({SITE_CONFIG.whatsappPrimaryDisplay}) pour confirmer et régler
                directement avec le BSFE.
              </li>
            </ol>
            <p className="border-t border-[var(--border)] pt-3 text-xs text-[var(--text-muted)]">
              Aucun paiement direct par carte ou formulaire bancaire n&apos;est demandé sur le site
              web. Les prix indiqués « À confirmer » sont provisoires.
            </p>
          </Card>

          <Card className="space-y-3">
            <h3 className="font-bold text-[var(--text-base)]">Commande de groupe / filière ?</h3>
            <p className="text-xs text-[var(--text-muted)]">
              Pour 10 personnes ou plus, contacte directement le BSFE sur WhatsApp.
            </p>
            <ButtonLink
              href={buildWhatsAppUrl(
                SITE_CONFIG.whatsappSecondary,
                "Bonjour, nous souhaitons passer une commande de groupe pour la JEB 2027.",
              )}
              variant="whatsapp"
              size="md"
              external
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Commande groupe ({SITE_CONFIG.whatsappSecondaryDisplay})
            </ButtonLink>
          </Card>
        </div>
      </div>
    </div>
  );
}
