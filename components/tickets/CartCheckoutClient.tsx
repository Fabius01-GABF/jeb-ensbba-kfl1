"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextInput } from "@/components/ui/FormFields";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";
import {
  type CartItem,
  computeCartTotalFcfa,
  loadCartFromStorage,
  removeCartItem,
  saveCartToStorage,
  updateCartItemQty,
} from "@/lib/tickets/cart";

export function CartCheckoutClient() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("+229 ");
  const [buyerFiliere, setBuyerFiliere] = useState("");
  const [buyerStatus, setBuyerStatus] = useState("Étudiant·e");
  const [deliveryMode, setDeliveryMode] = useState<"Retrait sur place (ENSBBA)" | "Livraison">(
    "Retrait sur place (ENSBBA)",
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Mobile Money (MTN / Moov / Celtiis)");
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<{
    items: CartItem[];
    totalFcfa: number;
    deliveryText: string;
    waUrl: string;
  } | null>(null);

  useEffect(() => {
    setCart(loadCartFromStorage());
    setHydrated(true);
  }, []);

  const totalFcfa = computeCartTotalFcfa(cart);

  function updateCart(next: CartItem[]) {
    setCart(next);
    saveCartToStorage(next);
  }

  function buildOrderWhatsAppMessage(items: CartItem[], total: number): string {
    const lines = [
      "Bonjour le comité JEB 2027 (ENSBBA),",
      "",
      "Je souhaite commander pour la 1ʳᵉ édition :",
      "",
      "Articles choisis :",
      ...items.map((item) => {
        const sizeLabel = item.size !== "Standard" ? ` (Taille ${item.size})` : "";
        return `- ${item.name}${sizeLabel} × ${item.qty} : ${formatFcfa(item.unitPriceFcfa * item.qty)}`;
      }),
      `Total : ${formatFcfa(total)}`,
      `Mode de réception souhaité : ${deliveryMode}${
        deliveryMode === "Livraison" && deliveryAddress.trim() ? ` (${deliveryAddress.trim()})` : ""
      }`,
      `Moyen de règlement souhaité : ${paymentMethod}`,
      "",
      "Mes informations :",
      `- Nom complet : ${buyerName.trim()}`,
      `- Téléphone : ${buyerPhone.trim()}`,
      `- Statut : ${buyerStatus}`,
    ];
    if (buyerFiliere.trim()) {
      lines.push(`- Filière / établissement : ${buyerFiliere.trim()}`);
    }
    lines.push(
      "",
      "Merci de me confirmer le règlement et les modalités de retrait ou de livraison.",
    );
    return lines.join("\n");
  }

  function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) return;

    setError(null);

    if (!buyerName.trim() || buyerPhone.trim().length < 8) {
      setError("Merci de renseigner ton nom complet et ton numéro WhatsApp.");
      return;
    }
    if (deliveryMode === "Livraison" && !deliveryAddress.trim()) {
      setError("Merci d'indiquer le lieu ou l'adresse souhaitée pour la livraison.");
      return;
    }

    const itemsSnapshot = [...cart];
    const totalSnapshot = totalFcfa;
    const message = buildOrderWhatsAppMessage(itemsSnapshot, totalSnapshot);
    const waUrl = buildWhatsAppUrl(SITE_CONFIG.whatsappPrimary, message);
    const deliveryText =
      deliveryMode === "Livraison" && deliveryAddress.trim()
        ? `${deliveryMode} — ${deliveryAddress.trim()}`
        : deliveryMode;

    saveCartToStorage([]);
    setCart([]);
    setConfirmed({
      items: itemsSnapshot,
      totalFcfa: totalSnapshot,
      deliveryText,
      waUrl,
    });
    window.location.assign(waUrl);
  }

  if (!hydrated) {
    return (
      <Card>
        <p className="text-sm text-[var(--text-muted)]">Chargement du panier…</p>
      </Card>
    );
  }

  if (confirmed) {
    return (
      <Card className="mx-auto max-w-2xl space-y-5 border-[var(--jeb-green-500)] bg-[var(--jeb-green-100)]">
        <div className="flex items-center gap-2.5 text-lg font-extrabold text-[var(--jeb-green-700)]">
          <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
          <span>Commande prête — redirection vers WhatsApp</span>
        </div>
        <p className="text-sm text-[var(--jeb-ink-900)]">
          Ton récapitulatif a été formulé pour le BSFE. Si WhatsApp ne s&apos;est pas ouvert
          automatiquement, clique sur le bouton ci-dessous pour envoyer ta commande.
        </p>

        <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-sm">
          <p>
            <strong>Réception :</strong> {confirmed.deliveryText}
          </p>
          <p>
            <strong>Total :</strong> {formatFcfa(confirmed.totalFcfa)}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-[var(--text-muted)]">
            {confirmed.items.map((i) => (
              <li key={`${i.sku}-${i.size}`}>
                {i.name}
                {i.size !== "Standard" ? ` (${i.size})` : ""} × {i.qty} —{" "}
                {formatFcfa(i.unitPriceFcfa * i.qty)}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-3">
          <ButtonLink href={confirmed.waUrl} variant="whatsapp" size="lg" external>
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Ouvrir WhatsApp
          </ButtonLink>
          <ButtonLink href="/billetterie" variant="secondary" size="lg">
            Retour à la billetterie
          </ButtonLink>
        </div>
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

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)]">
                    <button
                      type="button"
                      aria-label={`Diminuer ${item.name}`}
                      onClick={() =>
                        updateCart(updateCartItemQty(cart, item.sku, item.size, item.qty - 1))
                      }
                      className="flex h-9 w-9 items-center justify-center hover:bg-[var(--jeb-ice-50)]"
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
                      className="flex h-9 w-9 items-center justify-center hover:bg-[var(--jeb-ice-50)]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="font-extrabold text-[var(--primary)]">
                    {formatFcfa(item.unitPriceFcfa * item.qty)}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-[var(--border)] pt-4">
            <span className="font-bold">Total</span>
            <span
              className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {formatFcfa(totalFcfa)}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Aucun paiement en ligne : tu envoies ta demande sur WhatsApp puis tu valides le retrait
            ou la livraison avec le BSFE.
          </p>
        </Card>
      </div>

      {/* Formulaire de commande WhatsApp */}
      <div className="lg:col-span-7">
        <Card>
          <form onSubmit={handleCheckout} className="space-y-4">
            <h2 className="text-[length:var(--text-xl)] font-bold">Tes informations</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                id="buyer-name"
                label="Nom complet"
                placeholder="Ex. Aïcha Bello"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
              />
              <TextInput
                id="buyer-phone"
                label="Téléphone WhatsApp"
                placeholder="+229 01 92 85 34 50"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="buyer-status"
                label="Statut"
                value={buyerStatus}
                onChange={(e) => setBuyerStatus(e.target.value)}
                options={[
                  { value: "Étudiant·e", label: "Étudiant·e" },
                  { value: "Enseignant·e / Chercheur", label: "Enseignant·e / Chercheur" },
                  { value: "Professionnel·le", label: "Professionnel·le" },
                  { value: "Invité·e", label: "Invité·e" },
                ]}
              />
              <TextInput
                id="buyer-filiere"
                label="Filière ou établissement (optionnel)"
                placeholder="Ex. BM, BP, GBA, GBB, DN…"
                value={buyerFiliere}
                onChange={(e) => setBuyerFiliere(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="delivery-mode"
                label="Mode de réception souhaité"
                value={deliveryMode}
                onChange={(e) =>
                  setDeliveryMode(e.target.value as "Retrait sur place (ENSBBA)" | "Livraison")
                }
                options={[
                  { value: "Retrait sur place (ENSBBA)", label: "Retrait au campus ENSBBA" },
                  { value: "Livraison", label: "Livraison à Dassa-Zoumè" },
                ]}
              />
              <SelectField
                id="payment-method"
                label="Moyen de règlement souhaité"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                options={[
                  {
                    value: "Mobile Money (MTN / Moov / Celtiis)",
                    label: "Mobile Money (MTN / Moov / Celtiis)",
                  },
                  { value: "Espèces à la remise", label: "Espèces à la remise" },
                ]}
              />
            </div>

            {deliveryMode === "Livraison" && (
              <TextInput
                id="delivery-address"
                label="Adresse ou repère de livraison"
                placeholder="Ex. Quartier, résidence ou repère à Dassa-Zoumè"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
              />
            )}

            {error && (
              <p role="alert" className="text-xs font-bold text-[var(--danger)]">
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Envoyer ma commande sur WhatsApp ({formatFcfa(totalFcfa)})
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
