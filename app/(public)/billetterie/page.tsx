import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { CatalogClient } from "@/components/tickets/CatalogClient";
import { Badge } from "@/components/ui/Badge";
import { getCatalogProducts } from "@/lib/data/catalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Billetterie JEB 2027 — Pass & tee-shirt officiel",
  description:
    "Choisis ton Pack JEB, Pass ou Tee-shirt officiel, ajoute au panier et confirme directement sur WhatsApp.",
  openGraph: {
    title: "Billetterie JEB 2027 — Pass & tee-shirt officiel",
    description: "Prends ton pass et ton tee-shirt officiel pour les 5 & 6 février 2027.",
    images: [
      {
        url: "/og?title=Billetterie+JEB+2027&subtitle=Pass%2C+restauration+et+tee-shirt+officiel+%C2%B7+5+%26+6+f%C3%A9vrier+2027",
        width: 1200,
        height: 630,
        alt: "Billetterie JEB 2027",
      },
    ],
  },
};

export default async function BilletteriePage() {
  const products = await getCatalogProducts();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Billetterie" }]} />
        <Badge variant="amber">Tarif unique définitif : 2 500 F CFA · Commande via WhatsApp</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Prends ton pass, enfile le tee-shirt
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Un seul tarif de 2 500 F CFA donnant droit au tee-shirt officiel JEB et à la restauration
          sur les deux jours. Ajoute au panier puis envoie ta commande sur WhatsApp au BSFE.
        </p>
      </div>

      <CatalogClient products={products} />
    </section>
  );
}
