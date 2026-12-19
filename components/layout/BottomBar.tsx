"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";

const VISIBLE_PATHS = new Set(["/", "/programme"]);

export function BottomBar() {
  const pathname = usePathname();

  if (!VISIBLE_PATHS.has(pathname)) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Actions rapides"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border)] bg-[rgba(255,255,255,0.95)] px-3 py-2.5 shadow-[var(--shadow-lg)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2">
        <ButtonLink
          href="/j-y-serai"
          variant="secondary"
          size="md"
          className="!min-h-[44px] !px-3 text-center text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]"
        >
          Créer mon affiche
        </ButtonLink>
        <ButtonLink
          href="/billetterie"
          variant="primary"
          size="md"
          className="!min-h-[44px] !px-3 text-center text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]"
        >
          Prendre mon pass
        </ButtonLink>
      </div>
    </div>
  );
}
