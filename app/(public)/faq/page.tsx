import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { FaqExplorer } from "@/components/sections/FaqExplorer";
import { getAllFaqItems } from "@/lib/data/public-content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Foire aux questions (FAQ)",
  description:
    "Toutes les réponses sur la JEB 2027 : dates, lieu, précommande WhatsApp, affiche J'y serai et programme.",
  openGraph: {
    title: "FAQ — JEB 2027",
    description: "Toutes les réponses pratiques sur la JEB 2027 à Dassa-Zoumè.",
    images: [
      {
        url: "/og?title=Questions+fr%C3%A9quentes+JEB+2027&subtitle=Billetterie%2C+affiche+J'y+serai%2C+programme+et+infos+pratiques",
        width: 1200,
        height: 630,
        alt: "FAQ JEB 2027",
      },
    ],
  },
};

export default async function FaqPage() {
  const items = await getAllFaqItems();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "FAQ" }]} />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Foire aux questions
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Recherche par mot-clé ou filtre par thème pour trouver rapidement ta réponse.
        </p>
      </div>

      <FaqExplorer items={items} />
    </section>
  );
}
