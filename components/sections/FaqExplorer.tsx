"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { Card } from "@/components/ui/Card";
import type { FaqItemView } from "@/lib/data/public-content";

interface FaqExplorerProps {
  items: FaqItemView[];
}

export function FaqExplorer({ items }: FaqExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Toutes");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) set.add(item.category);
    return ["Toutes", ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const catOk = category === "Toutes" || item.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q);
    });
  }, [items, query, category]);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="faq-search" className="sr-only">
            Rechercher dans la FAQ
          </label>
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une question (ex. WhatsApp, photo, pass)…"
            className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] py-2 pr-4 pl-10 text-[length:var(--text-sm)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:col-span-6">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] rounded-[var(--radius-pill)] border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)]"
                    : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length > 0 ? (
        <Accordion items={filtered} />
      ) : (
        <Card>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Aucune question trouvée pour « {query} ». Écris-nous sur WhatsApp ou via la page Contact
            !
          </p>
        </Card>
      )}
    </div>
  );
}
