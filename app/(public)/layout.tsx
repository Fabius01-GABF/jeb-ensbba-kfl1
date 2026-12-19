import React from "react";
import { BiotechBackgroundMotifs } from "@/components/brand/Motifs";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipLink } from "@/components/layout/SkipLink";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      {/* Animation d'entrée non bloquante au chargement du site */}
      <div
        aria-hidden="true"
        className="animate-jeb-entry-sweep pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[#157A42] via-[#22B463] to-[#E4FC56]"
      />
      <BiotechBackgroundMotifs />
      <SkipLink />
      <Header />
      <main id="main-content" className="min-w-0 flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
