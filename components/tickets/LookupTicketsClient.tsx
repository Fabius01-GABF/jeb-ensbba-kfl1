"use client";

import React, { useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { TicketCardsClient } from "@/components/tickets/TicketCardsClient";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextInput } from "@/components/ui/FormFields";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";
import type { TicketRecord } from "@/lib/tickets/ticket-service";

export function LookupTicketsClient() {
  const [phone, setPhone] = useState("+229 ");
  const [reference, setReference] = useState("JEB-27-");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    reference: string;
    buyerName: string;
    tickets: TicketRecord[];
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/tickets/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, reference }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        data?: { reference: string; buyerName: string; tickets: TicketRecord[] };
        error?: { message?: string };
      };

      if (!res.ok || !json.ok || !json.data) {
        setError(
          json.error?.message ?? "Aucune commande validée ne correspond à ces informations.",
        );
        return;
      }

      setResult(json.data);
    } catch {
      setError("Erreur réseau. Réessaie ou écris au BSFE sur WhatsApp.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput
              id="lookup-phone"
              label="Téléphone WhatsApp utilisé"
              placeholder="+229 01 92 85 34 50"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextInput
              id="lookup-ref"
              label="Référence commande"
              placeholder="JEB-27-XXXXX"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value.toUpperCase())}
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-[var(--danger)]">
              {error}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" loading={loading}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Retrouver mes billets
          </Button>
        </form>
      </Card>

      {result && (
        <div className="space-y-4">
          <h2 className="text-[length:var(--text-xl)] font-extrabold">
            Billets de {result.buyerName} ({result.reference})
          </h2>
          <TicketCardsClient tickets={result.tickets} />
        </div>
      )}

      <Card className="space-y-3 bg-[var(--bg-elevated)]">
        <p className="text-sm font-bold">
          Tu as payé mais ta commande n&apos;apparaît pas encore ?
        </p>
        <p className="text-xs text-[var(--text-muted)]">
          Écris-nous sur WhatsApp avec ta référence <code>JEB-27-XXXXX</code> pour que le BSFE
          valide ton règlement.
        </p>
        <ButtonLink
          href={buildWhatsAppUrl(
            SITE_CONFIG.whatsappPrimary,
            "Bonjour l'équipe JEB 2027, je souhaite vérifier ma commande (référence : JEB-27-).",
          )}
          variant="whatsapp"
          size="md"
          external
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Contacter le support WhatsApp
        </ButtonLink>
      </Card>
    </div>
  );
}
