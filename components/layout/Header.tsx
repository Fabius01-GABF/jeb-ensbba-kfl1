"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";
import { JebLogo } from "@/components/brand/Logos";
import { ButtonLink } from "@/components/ui/Button";
import { MAIN_NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`sticky top-0 z-40 h-[var(--header-h)] border-b transition-[box-shadow,background-color] duration-[var(--dur-fast)] ${
        scrolled
          ? "border-[var(--border)] bg-[rgba(243,246,252,0.92)] shadow-[var(--shadow-sm)] backdrop-blur-md"
          : "border-transparent bg-[rgba(243,246,252,0.8)] backdrop-blur-sm"
      }`}
    >
      <div className="container-jeb flex h-full items-center justify-between gap-2 min-[360px]:gap-3">
        <Link href="/" className="min-w-0 shrink rounded-[var(--radius-sm)] py-1">
          <JebLogo />
          <span className="sr-only"> — Retour à l&apos;accueil</span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {MAIN_NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-[var(--radius-pill)] px-3.5 py-2 text-[length:var(--text-sm)] font-bold transition duration-[var(--dur-fast)] ${
                  active
                    ? "bg-[var(--jeb-blue-100)] text-[var(--primary)]"
                    : "text-[var(--text)] hover:bg-[var(--jeb-blue-100)] hover:text-[var(--primary)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 min-[360px]:gap-2">
          <div className="hidden md:block">
            <ButtonLink
              href="/j-y-serai"
              variant="secondary"
              size="md"
              className="!min-h-[44px] !px-4"
            >
              J&apos;y serai
            </ButtonLink>
          </div>
          <ButtonLink
            href="/billetterie"
            variant="primary"
            size="md"
            className="!min-h-[44px] !px-2.5 text-xs whitespace-nowrap min-[360px]:!px-3.5 sm:!px-4 sm:text-[length:var(--text-sm)]"
          >
            Billetterie
          </ButtonLink>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu mobile"
          className="fixed inset-x-0 top-[var(--header-h)] z-40 max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-6 shadow-[var(--shadow-lg)] lg:hidden"
        >
          <nav aria-label="Menu mobile complet" className="flex flex-col gap-1.5">
            {MAIN_NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex min-h-[44px] items-center rounded-[var(--radius-md)] px-4 text-[length:var(--text-base)] font-bold ${
                    active
                      ? "bg-[var(--jeb-blue-100)] text-[var(--primary)]"
                      : "text-[var(--text)] hover:bg-[var(--jeb-ice-50)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/mes-billets"
              className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-4 text-[length:var(--text-base)] font-bold text-[var(--text)] hover:bg-[var(--jeb-ice-50)]"
            >
              Mes billets
            </Link>
            <Link
              href="/contact"
              className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-4 text-[length:var(--text-base)] font-bold text-[var(--text)] hover:bg-[var(--jeb-ice-50)]"
            >
              Contact
            </Link>
          </nav>

          <div className="mt-5 flex flex-col gap-2.5 border-t border-[var(--border)] pt-5">
            <ButtonLink href="/j-y-serai" variant="secondary" size="md" className="w-full">
              Créer mon affiche « J&apos;y serai »
            </ButtonLink>
            <ButtonLink href="/billetterie" variant="primary" size="md" className="w-full">
              Prendre mon pass
            </ButtonLink>
            <ButtonLink
              href={buildWhatsAppUrl(
                SITE_CONFIG.whatsappPrimary,
                "Bonjour l'équipe JEB 2027, j'ai une question.",
              )}
              variant="whatsapp"
              size="md"
              external
              className="w-full"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Écrire sur WhatsApp
            </ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
