import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbProps {
  items: Array<{ label: string; href?: string }>;
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Fil d'Ariane"
      className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]"
    >
      <Link href="/" className="hover:text-[var(--primary)] hover:underline">
        Accueil
      </Link>
      {items.map((item) => (
        <React.Fragment key={item.label}>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[var(--primary)] hover:underline">
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-bold text-[var(--text)]">
              {item.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
