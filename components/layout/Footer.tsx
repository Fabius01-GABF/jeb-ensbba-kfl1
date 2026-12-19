import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { InstitutionalLogoPlaceholder, JebLogo } from "@/components/brand/Logos";
import { FOOTER_NAV_LINKS, LEGAL_LINKS, SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

export function Footer() {
  const primaryWhatsAppHref = buildWhatsAppUrl(
    SITE_CONFIG.whatsappPrimary,
    "Bonjour l'équipe JEB 2027 !",
  );
  const secondaryWhatsAppHref = buildWhatsAppUrl(
    SITE_CONFIG.whatsappSecondary,
    "Bonjour l'équipe JEB 2027 !",
  );

  return (
    <footer className="bg-vonics-obsidian relative mt-16 overflow-hidden border-t border-[rgba(255,255,255,0.1)] pb-10 text-[#FFFFFF]">
      {/* Anneaux orbitaux discrets style laboratoire biotech */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 420"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 opacity-35"
        fill="none"
      >
        <circle cx="450" cy="110" r="190" stroke="#22B463" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="450" cy="110" r="285" stroke="#22B463" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="450" cy="110" r="380" stroke="#E4FC56" strokeOpacity="0.12" strokeWidth="1" />
      </svg>

      <div className="container-jeb relative z-10 py-14 sm:py-16">
        {/* Callout centré inspiré de la séquence finale Vonics */}
        <div className="mx-auto max-w-2xl pb-12 text-center">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[rgba(228,252,86,0.3)] bg-[rgba(228,252,86,0.1)] px-3.5 py-1 text-[length:var(--text-xs)] font-bold tracking-[0.06em] text-[#E4FC56] uppercase">
            ENSBBA · {SITE_CONFIG.datesLabel}
          </span>
          <h2
            className="mt-4 text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#FFFFFF]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Rejoins la 1ʳᵉ édition à Dassa-Zoumè.
          </h2>
          <p className="mt-3 text-[length:var(--text-sm)] text-[rgba(255,255,255,0.78)] sm:text-[length:var(--text-base)]">
            Une question sur le pass, le tee-shirt officiel ou le programme ? Le bureau des
            étudiants répond directement sur WhatsApp.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3">
            <a
              href={primaryWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[52px] w-full max-w-md items-center justify-between gap-3 rounded-[var(--radius-pill)] bg-[#FFFFFF] py-1.5 pr-1.5 pl-5 text-left text-[#121512] shadow-[var(--shadow-lg)] transition hover:bg-[#F6F7F4]"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#157A42]" aria-hidden="true" />
                <span className="truncate text-[length:var(--text-sm)] font-bold sm:text-[length:var(--text-base)]">
                  Écrire au BSFE · {SITE_CONFIG.whatsappPrimaryDisplay}
                </span>
              </span>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4FC56] text-[#121512] transition group-hover:scale-105">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </a>

            <a
              href={secondaryWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-pill)] border border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.06)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold text-[rgba(255,255,255,0.88)] transition hover:bg-[rgba(255,255,255,0.12)]"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#E4FC56]" aria-hidden="true" />
              <span>Ligne secondaire · {SITE_CONFIG.whatsappSecondaryDisplay}</span>
            </a>
          </div>
        </div>

        <div className="grid gap-10 border-t border-[rgba(255,255,255,0.12)] pt-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <JebLogo inverse />
            <p className="max-w-sm text-[length:var(--text-sm)] text-[rgba(255,255,255,0.78)]">
              {SITE_CONFIG.fullName} ({SITE_CONFIG.edition}) · {SITE_CONFIG.datesLabel} ·{" "}
              {SITE_CONFIG.venue}.
            </p>
            <p
              className="text-[length:var(--text-xl)] font-semibold text-[#E4FC56]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              « {SITE_CONFIG.tagline} »
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <InstitutionalLogoPlaceholder org="ENSBBA" tone="dark" />
              <InstitutionalLogoPlaceholder org="BSFE" tone="dark" />
              <InstitutionalLogoPlaceholder org="UNSTIM" tone="dark" />
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[length:var(--text-xs)] font-bold tracking-[0.08em] text-[#E4FC56] uppercase">
              Explorer
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[length:var(--text-sm)]">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.82)] transition hover:text-[#E4FC56] hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-[length:var(--text-xs)] font-bold tracking-[0.08em] text-[#E4FC56] uppercase">
              Infos rapides
            </h3>
            <p className="text-[length:var(--text-sm)] text-[rgba(255,255,255,0.8)]">
              Commandes &amp; réservations gérées exclusivement sur WhatsApp avec billet QR vérifié
              sur le campus.
            </p>
            <p className="text-[length:var(--text-xs)] text-[rgba(255,255,255,0.68)]">
              Réseaux sociaux : à confirmer avec le BSFE.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[rgba(255,255,255,0.12)] pt-6 text-[length:var(--text-xs)] text-[rgba(255,255,255,0.72)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2027 {SITE_CONFIG.organizer}</span>
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-[#FFFFFF] hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <span>Site conçu par gabf graphika</span>
        </div>
      </div>
    </footer>
  );
}
