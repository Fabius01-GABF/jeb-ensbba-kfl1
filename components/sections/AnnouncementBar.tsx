"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="region"
      aria-label="Annonce JEB 2027"
      className="border-b border-[rgba(255,255,255,0.16)] bg-[var(--jeb-navy-900)] text-[var(--jeb-white)]"
    >
      <div className="container-jeb flex min-h-[42px] items-center justify-between gap-2 py-1.5 text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]">
        <Link
          href="/billetterie"
          className="inline-flex flex-wrap items-center gap-1.5 font-semibold hover:underline"
        >
          <span>5 &amp; 6 février 2027 · ENSBBA Dassa-Zoumè · Les pass sont disponibles</span>
          <ArrowRight
            className="h-3.5 w-3.5 shrink-0 text-[var(--jeb-amber-400)]"
            aria-hidden="true"
          />
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Fermer le bandeau d'annonce"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-[rgba(255,255,255,0.14)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
