"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { JebLogo } from "@/components/brand/Logos";
import { ButtonLink } from "@/components/ui/Button";
import { LEGAL_LINKS, MAIN_NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

const MOBILE_EXTRA_LINKS = [
  { href: "/#a-propos", label: "À propos" },
  { href: "/galerie", label: "Galerie" },
  { href: "/actualites", label: "Actualités" },
  { href: "/telechargements", label: "Téléchargements" },
  { href: "/comite", label: "Comité" },
  { href: "/contact", label: "Contact" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      if (progressRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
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
      className={`animate-jeb-header-in sticky top-0 z-40 h-[var(--header-h)] border-b transition-[box-shadow,background-color,border-color] duration-[var(--dur-fast)] ${
        scrolled
          ? "border-[var(--border)] bg-[rgba(246,247,244,0.94)] shadow-[var(--shadow-sm)] backdrop-blur-md"
          : "border-[rgba(226,229,220,0.55)] bg-[rgba(246,247,244,0.82)] backdrop-blur-md"
      }`}
    >
      {/* Barre de progression continue pilotée par le défilement */}
      <div
        ref={progressRef}
        aria-hidden="true"
        style={{ transform: "scaleX(0)" }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#157A42] via-[#22B463] to-[#E4FC56] will-change-transform motion-reduce:hidden"
      />
      <div className="container-jeb flex h-full items-center justify-between gap-2 min-[360px]:gap-3">
        <Link href="/" className="min-w-0 shrink overflow-hidden rounded-[var(--radius-sm)] py-1">
          <JebLogo />
          <span className="sr-only"> — Retour à l&apos;accueil</span>
        </Link>

        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] p-1 shadow-[var(--shadow-sm)] lg:flex"
        >
          {MAIN_NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-[var(--radius-pill)] px-2.5 py-1.5 text-[length:var(--text-sm)] font-semibold whitespace-nowrap transition duration-[var(--dur-fast)] xl:px-3.5 ${
                  active
                    ? "bg-[#121512] text-[#FFFFFF]"
                    : "text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text)]"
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
            className="!min-h-[44px] !px-3 text-xs whitespace-nowrap min-[360px]:!px-4 sm:text-[length:var(--text-sm)]"
          >
            Billetterie
          </ButtonLink>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] shadow-[var(--shadow-sm)] transition hover:border-[var(--border-strong)] lg:hidden"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <span className="flex w-4 flex-col gap-1.5" aria-hidden="true">
                <span className="block h-[2px] w-full rounded-full bg-current" />
                <span className="block h-[2px] w-3 rounded-full bg-current" />
              </span>
            )}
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
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-[var(--radius-pill)] px-4 text-[length:var(--text-base)] font-semibold ${
                    active
                      ? "bg-[#121512] text-[#FFFFFF]"
                      : "text-[var(--text)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {MOBILE_EXTRA_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-[var(--radius-pill)] px-4 text-[length:var(--text-base)] font-semibold ${
                    active
                      ? "bg-[#121512] text-[#FFFFFF]"
                      : "text-[var(--text)] hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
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

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-[var(--border)] pt-4 text-xs font-medium text-[var(--text-muted)]">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="py-1 transition hover:text-[var(--text)] hover:underline"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
