import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { InstitutionalLogoPlaceholder, JebLogo } from "@/components/brand/Logos";
import { FOOTER_NAV_LINKS, LEGAL_LINKS, SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

export function Footer() {
  return (
    <footer
      className="mt-16 border-t border-[rgba(255,255,255,0.12)] pb-24 md:pb-10"
      style={{ backgroundColor: "var(--bg-inverse)", color: "var(--text-inverse)" }}
    >
      <div className="container-jeb py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="inline-flex rounded-[var(--radius-md)] bg-[var(--jeb-white)] px-3 py-2 text-[var(--jeb-ink-900)]">
              <JebLogo />
            </div>
            <p className="max-w-sm text-[length:var(--text-sm)] opacity-85">
              {SITE_CONFIG.fullName} ({SITE_CONFIG.edition}) · {SITE_CONFIG.datesLabel} ·{" "}
              {SITE_CONFIG.venue}.
            </p>
            <p
              className="text-[length:var(--text-xl)] font-semibold"
              style={{ fontFamily: "var(--font-script)", color: "var(--jeb-amber-400)" }}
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
            <h2 className="text-[length:var(--text-sm)] font-bold tracking-wider text-[var(--jeb-amber-400)] uppercase">
              Explorer
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-[length:var(--text-sm)]">
              {FOOTER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[36px] items-center opacity-85 transition hover:underline hover:opacity-100"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-[length:var(--text-sm)] font-bold tracking-wider text-[var(--jeb-amber-400)] uppercase">
              WhatsApp officiel
            </h2>
            <div className="flex flex-col gap-2 text-[length:var(--text-sm)]">
              <a
                href={buildWhatsAppUrl(SITE_CONFIG.whatsappPrimary, "Bonjour l'équipe JEB 2027 !")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[rgba(255,255,255,0.08)] px-3.5 py-2 font-semibold transition hover:bg-[rgba(255,255,255,0.16)]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>{SITE_CONFIG.whatsappPrimaryDisplay}</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  SITE_CONFIG.whatsappSecondary,
                  "Bonjour l'équipe JEB 2027 !",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] bg-[rgba(255,255,255,0.08)] px-3.5 py-2 font-semibold transition hover:bg-[rgba(255,255,255,0.16)]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                <span>{SITE_CONFIG.whatsappSecondaryDisplay}</span>
              </a>
            </div>
            <p className="text-[length:var(--text-xs)] opacity-75">
              Réseaux sociaux : à confirmer avec le BSFE.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[rgba(255,255,255,0.14)] pt-6 text-[length:var(--text-xs)] opacity-80 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2027 {SITE_CONFIG.organizer}</span>
            {LEGAL_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:underline">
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
