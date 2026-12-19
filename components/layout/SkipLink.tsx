import React from "react";

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[110] focus:rounded-[var(--radius-pill)] focus:bg-[var(--primary)] focus:px-4 focus:py-2.5 focus:text-[length:var(--text-sm)] focus:font-bold focus:text-[var(--jeb-white)] focus:shadow-[var(--shadow-md)]"
    >
      Aller au contenu
    </a>
  );
}
