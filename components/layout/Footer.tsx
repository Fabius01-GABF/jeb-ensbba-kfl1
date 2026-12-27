import React from "react";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { InstitutionalLogoPlaceholder, JebLogo } from "@/components/brand/Logos";
import { LEGAL_LINKS, SITE_CONFIG } from "@/lib/site";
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
    <footer className="bg-vonics-obsidian relative z-30 mt-12 overflow-hidden rounded-t-[20px] border-t border-[rgba(255,255,255,0.1)] pb-10 text-[#FFFFFF] shadow-[0_-10px_28px_-18px_rgba(18,21,18,0.16)] sm:rounded-t-[28px]">
      {/* Anneaux orbitaux discrets style laboratoire biotech */}
      <svg
        aria-hidden="true"
        viewBox="0 0 900 420"
        preserveAspectRatio="xMidYMin slice"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-[420px] w-full max-w-[900px] opacity-35"
        fill="none"
      >
        <circle cx="450" cy="110" r="190" stroke="#22B463" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="450" cy="110" r="285" stroke="#22B463" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="450" cy="110" r="380" stroke="#E4FC56" strokeOpacity="0.12" strokeWidth="1" />
      </svg>

      <div className="container-jeb relative z-10 py-10 sm:py-16">
        {/* Callout centré inspiré de la séquence finale Vonics */}
        <div className="mx-auto max-w-2xl pb-9 text-center sm:pb-12">
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[rgba(228,252,86,0.3)] bg-[rgba(228,252,86,0.1)] px-3.5 py-1 text-[length:var(--text-xs)] font-bold tracking-[0.06em] text-[#E4FC56] uppercase">
            ENSBBA · {SITE_CONFIG.datesLabel}
          </span>
          <h2
            className="mt-4 text-[clamp(1.65rem,4vw,2.75rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#FFFFFF]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Rejoins la 1ʳᵉ édition à Dassa-Zoumè.
          </h2>
          <p className="mt-3 text-[length:var(--text-sm)] text-[rgba(255,255,255,0.78)] sm:text-[length:var(--text-base)]">
            Une question sur le pass, le tee-shirt officiel ou le programme ? Le bureau des
            étudiants répond directement sur WhatsApp.
          </p>

          <div className="mt-6 flex flex-col items-center gap-3 sm:mt-7">
            <a
              href={primaryWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-[54px] w-full max-w-md items-center justify-between gap-3 rounded-[var(--radius-pill)] bg-[#FFFFFF] py-1.5 pr-1.5 pl-4 text-left text-[#121512] shadow-[var(--shadow-lg)] transition hover:bg-[#F6F7F4] sm:pl-5"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#157A42]" aria-hidden="true" />
                <span className="flex flex-col leading-tight sm:flex-row sm:items-center sm:gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--text-muted)] sm:text-[length:var(--text-base)] sm:text-[#121512]">
                    Écrire au BSFE
                  </span>
                  <span className="hidden text-[#121512] sm:inline" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[length:var(--text-sm)] font-extrabold whitespace-nowrap text-[#121512] sm:text-[length:var(--text-base)]">
                    {SITE_CONFIG.whatsappPrimaryDisplay}
                  </span>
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
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-pill)] border border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.06)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold whitespace-nowrap text-[rgba(255,255,255,0.88)] transition hover:bg-[rgba(255,255,255,0.12)]"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#E4FC56]" aria-hidden="true" />
              <span>Ligne secondaire · {SITE_CONFIG.whatsappSecondaryDisplay}</span>
            </a>
          </div>
        </div>

        <div className="grid gap-8 border-t border-[rgba(255,255,255,0.12)] pt-9 sm:gap-10 sm:pt-10 lg:grid-cols-12">
          <div className="space-y-4 text-center md:text-left lg:col-span-5">
            <div className="flex justify-center md:justify-start">
              <JebLogo inverse />
            </div>
            <p className="mx-auto max-w-sm text-[length:var(--text-sm)] text-[rgba(255,255,255,0.78)] md:mx-0">
              {SITE_CONFIG.fullName} ({SITE_CONFIG.edition}) · {SITE_CONFIG.datesLabel} ·{" "}
              {SITE_CONFIG.venue}.
            </p>
            <p
              className="text-[length:var(--text-xl)] font-semibold text-[#E4FC56]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              « {SITE_CONFIG.tagline} »
            </p>
            <div className="mx-auto grid max-w-xs grid-cols-1 gap-2 pt-2 sm:flex sm:max-w-none sm:flex-wrap md:mx-0">
              <InstitutionalLogoPlaceholder org="ENSBBA" tone="dark" />
              <InstitutionalLogoPlaceholder org="BSFE" tone="dark" />
              <InstitutionalLogoPlaceholder org="UNSTIM" tone="dark" />
            </div>
          </div>

          <nav
            aria-label="Liens du pied de page"
            className="grid grid-cols-2 gap-x-6 gap-y-6 text-[length:var(--text-sm)] sm:grid-cols-3 lg:col-span-7"
          >
            {/* Colonne 1 */}
            <ul className="space-y-2">
              <li>
                <Link
                  href="/#a-propos"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  À propos
                </Link>
              </li>
              <li>
                <Link
                  href="/programme"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Programme
                </Link>
              </li>
              <li>
                <Link
                  href="/intervenants"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Intervenants &amp; Marraine
                </Link>
              </li>
              <li>
                <Link
                  href="/billetterie"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Billetterie
                </Link>
              </li>
              <li>
                <Link
                  href="/j-y-serai"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  J&apos;y serai
                </Link>
              </li>
              <li>
                <Link
                  href="/partenaires"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Sponsors
                </Link>
              </li>
            </ul>

            {/* Colonne 2 */}
            <ul className="space-y-2">
              <li>
                <Link
                  href="/filieres"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Établissements
                </Link>
              </li>
              <li>
                <Link
                  href="/galerie"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Galerie
                </Link>
              </li>
              <li>
                <Link
                  href="/actualites"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Actualités
                </Link>
              </li>
              <li>
                <Link
                  href="/telechargements"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Téléchargements
                </Link>
              </li>
              <li>
                <Link
                  href="/infos-pratiques"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Lieu &amp; accès
                </Link>
              </li>
            </ul>

            {/* Colonne 3 */}
            <ul className="col-span-2 grid grid-cols-2 gap-x-6 gap-y-2 sm:col-span-1 sm:block sm:space-y-2">
              <li>
                <a
                  href={primaryWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  WhatsApp
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Formulaire de contact
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/mentions"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link
                  href="/legal/confidentialite"
                  className="inline-flex min-h-[36px] items-center text-[rgba(255,255,255,0.86)] transition hover:text-[#E4FC56] hover:underline"
                >
                  Confidentialité
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2.5 border-t border-[rgba(255,255,255,0.12)] pt-6 text-center text-[length:var(--text-xs)] text-[rgba(255,255,255,0.72)] sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <span>© 2027 {SITE_CONFIG.organizer}</span>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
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
          <span className="inline-flex flex-wrap items-center justify-center gap-1">
            Conçu avec{" "}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="inline-block h-4 w-4 shrink-0 align-[-0.15em] drop-shadow-[0_0_8px_rgba(34,180,99,0.45)]"
            >
              <defs>
                <linearGradient id="jeb-footer-heart-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0F5B31" />
                  <stop offset="55%" stopColor="#22B463" />
                  <stop offset="100%" stopColor="#8CE8B2" />
                </linearGradient>
              </defs>
              <path
                fill="url(#jeb-footer-heart-grad)"
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              />
            </svg>
            <span className="sr-only">amour</span> par{" "}
            <a
              href="https://wa.me/2290143505847"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FFFFFF] underline decoration-[rgba(228,252,86,0.55)] underline-offset-2 transition hover:text-[#E4FC56]"
            >
              gabf graphika
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
