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
        <p className="max-w-2xl text-[var(--text-base)] text-[var(--text-muted)]">
          Recherche par mot-clé ou filtre par thème pour trouver rapidement ta réponse.
        </p>
      </div>

      <FaqExplorer items={items} />
    </section>
  );
}
