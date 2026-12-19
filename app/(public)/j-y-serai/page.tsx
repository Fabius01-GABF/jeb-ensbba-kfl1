import type { Metadata } from "next";
import React from "react";
import { createClient } from "@supabase/supabase-js";
import { JySeraiGenerator } from "@/components/jys/JySeraiGenerator";
import { Badge } from "@/components/ui/Badge";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Crée ton affiche J'y serai",
  description:
    "Importe ta photo, choisis ton style et télécharge ton affiche personnalisée JEB 2027 en moins d'une minute.",
  openGraph: {
    title: "Crée ton affiche J'y serai — JEB 2027",
    description: "5 & 6 février 2027 · ENSBBA Dassa-Zoumè. Montre que tu y seras !",
    images: [
      {
        url: "/og?title=Montre+que+tu+y+seras+!&subtitle=Cr%C3%A9e+ton+affiche+JEB+2027+en+moins+d'une+minute",
        width: 1200,
        height: 630,
        alt: "Générateur d'affiches J'y serai — JEB 2027",
      },
    ],
  },
};

async function getInitialPosterCount(): Promise<number> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return 0;

  try {
    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { count } = await supabase
      .from("jys_events")
      .select("id", { count: "exact", head: true });
    return count ?? 0;
  } catch {
    return 0;
  }
}

export default async function JySeraiPage() {
  const initialCount = await getInitialPosterCount();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app";

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="max-w-2xl space-y-3">
        <Badge variant="red">#JeSeraiALaJEB · 5 &amp; 6 février 2027</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Montre que tu y seras
        </h1>
        <p className="text-[length:var(--text-base)] text-[var(--text-muted)]">
          Ajoute ta photo, ton nom, ta filière : ton affiche personnalisée est prête en moins
          d&apos;une minute. Ta photo reste sur ton téléphone — elle n&apos;est jamais envoyée.
        </p>
      </div>

      <JySeraiGenerator initialCount={initialCount} siteUrl={siteUrl} />
    </section>
  );
}
