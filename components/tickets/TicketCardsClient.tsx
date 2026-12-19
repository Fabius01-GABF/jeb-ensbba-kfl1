"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { CalendarPlus, Download, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { TicketRecord } from "@/lib/tickets/ticket-service";

interface TicketCardsClientProps {
  tickets: TicketRecord[];
}

export function TicketCardsClient({ tickets }: TicketCardsClientProps) {
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [shareNote, setShareNote] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all(
      tickets.map(async (t) => {
        const url = await QRCode.toDataURL(t.qrUrl, {
          width: 220,
          margin: 1,
          color: { dark: "#0E1330", light: "#FFFFFF" },
        });
        return [t.code, url] as const;
      }),
    ).then((entries) => {
      if (!active) return;
      setQrMap(Object.fromEntries(entries));
    });
    return () => {
      active = false;
    };
  }, [tickets]);

  async function handleShare(ticket: TicketRecord) {
    setShareNote(null);
    const url = `${window.location.origin}/commande/${encodeURIComponent(ticket.orderReference)}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Mon billet JEB 2027 — ${ticket.code}`,
          text: `Voici mon billet pour la JEB 2027 (5–6 fév. 2027, ENSBBA Dassa-Zoumè).`,
          url,
        });
        return;
      } catch {
        // Repli copie
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareNote(`Lien de la commande ${ticket.orderReference} copié !`);
    } catch {
      setShareNote(`Télécharge le PNG pour l'enregistrer sur ton téléphone.`);
    }
  }

  return (
    <div className="space-y-5">
      {shareNote && (
        <p role="status" className="text-xs font-bold text-[var(--jeb-green-700)]">
          {shareNote}
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {tickets.map((ticket) => (
          <article
            key={ticket.code}
            data-testid={`ticket-card-${ticket.code}`}
            className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] shadow-[var(--shadow-md)]"
          >
            <div className="flex items-center justify-between bg-[var(--primary)] px-5 py-3.5 text-[var(--jeb-white)]">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[var(--jeb-amber-400)] uppercase">
                  JEB 2027 · 1ʳᵉ édition
                </p>
                <p className="font-extrabold">BILLET OFFICIEL</p>
              </div>
              <span className="font-mono text-xs font-bold">{ticket.code}</span>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5 text-center sm:text-left">
                  <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Titulaire</p>
                  <p
                    className="text-xl font-extrabold text-[var(--text)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {ticket.holderName}
                  </p>
                  <p className="text-sm font-bold text-[var(--primary)]">
                    {ticket.productName}
                    {ticket.size ? ` · Taille ${ticket.size}` : ""}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Ven 5 &amp; Sam 6 fév. 2027 · ENSBBA Dassa-Zoumè
                  </p>
                  <div className="pt-1">
                    <Badge variant="green">Valide · V &amp; S</Badge>
                  </div>
                </div>

                <div className="flex h-[156px] w-[156px] shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-2">
                  {qrMap[ticket.code] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrMap[ticket.code]}
                      alt={`QR code du billet ${ticket.code}`}
                      width={140}
                      height={140}
                      className="h-[140px] w-[140px]"
                    />
                  ) : (
                    <span className="text-xs text-[var(--text-muted)]">QR…</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-dashed border-[var(--border)] pt-4">
                <ButtonLink
                  href={`/api/tickets/${encodeURIComponent(ticket.code)}/image`}
                  variant="primary"
                  size="md"
                  download={`Billet-JEB2027-${ticket.code}.png`}
                  className="!min-h-[42px] !px-4 text-xs"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Télécharger (PNG)
                </ButtonLink>
                <Button
                  variant="secondary"
                  onClick={() => void handleShare(ticket)}
                  className="!min-h-[42px] !px-4 text-xs"
                >
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Partager
                </Button>
                <ButtonLink
                  href="/api/program/ics"
                  variant="ghost"
                  size="md"
                  download="JEB-2027-Programme.ics"
                  className="!min-h-[42px] !px-3 text-xs"
                >
                  <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  Agenda
                </ButtonLink>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
