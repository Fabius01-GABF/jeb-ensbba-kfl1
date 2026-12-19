"use client";

import React, { useState } from "react";
import { Minus, Plus } from "lucide-react";

export interface AccordionItemData {
  id: string | number;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItemData[];
}

export function Accordion({ items }: AccordionProps) {
  const [openId, setOpenId] = useState<string | number | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `accordion-panel-${item.id}`;
        const buttonId = `accordion-btn-${item.id}`;

        return (
          <div
            key={item.id}
            className={`overflow-hidden rounded-[var(--radius-lg)] border transition duration-[var(--dur)] ${
              isOpen
                ? "bg-vonics-mint-soft border-[#8CD9AA] shadow-[var(--shadow-sm)]"
                : "border-[var(--border)] bg-[var(--bg-elevated)]"
            }`}
          >
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                className="flex min-h-[58px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-[length:var(--text-base)] font-semibold tracking-tight text-[var(--text)] transition"
              >
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition ${
                    isOpen
                      ? "border-[rgba(18,21,18,0.16)] bg-[var(--jeb-white)] text-[var(--text)]"
                      : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
                  }`}
                >
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-5 pb-5 text-[length:var(--text-sm)] leading-relaxed text-[var(--text)] opacity-85"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
