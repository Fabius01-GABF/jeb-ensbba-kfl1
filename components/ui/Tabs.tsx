"use client";

import React, { useState } from "react";

export interface TabItem {
  id: string;
  label: string;
  accentColor?: string;
  content: React.ReactNode;
}

interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
  ariaLabel?: string;
}

export function Tabs({ items, defaultTabId, ariaLabel = "Onglets" }: TabsProps) {
  const [activeId, setActiveId] = useState(defaultTabId ?? items[0]?.id ?? "");

  function handleKeyDown(e: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % items.length;
    else if (e.key === "ArrowLeft") nextIndex = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = items.length - 1;
    else return;

    e.preventDefault();
    const target = items[nextIndex];
    if (target) {
      setActiveId(target.id);
      document.getElementById(`tab-${target.id}`)?.focus();
    }
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex max-w-full flex-wrap gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] p-1.5"
      >
        {items.map((tab, index) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-pill)] px-4 py-2 text-[length:var(--text-sm)] font-semibold transition ${
                selected
                  ? "bg-[var(--primary)] text-[var(--jeb-white)] shadow-[var(--shadow-sm)]"
                  : "text-[var(--text-muted)] hover:bg-[var(--jeb-ice-50)] hover:text-[var(--text)]"
              }`}
            >
              {tab.accentColor && (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: selected ? "var(--jeb-amber-400)" : tab.accentColor }}
                />
              )}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {items.map((tab) => (
        <div
          key={tab.id}
          id={`tabpanel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={tab.id !== activeId}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
