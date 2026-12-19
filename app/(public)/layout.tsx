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
