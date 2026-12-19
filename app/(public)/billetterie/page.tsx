import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { PreorderForm } from "@/components/tickets/PreorderForm";
import { Badge } from "@/components/ui/Badge";
import { getHomeContent } from "@/lib/data/public-content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Billetterie JEB 2027 — Pass & tee-shirt officiel",
  description:
    "Réserve ton Pack JEB, ton Pass 2 jours ou ton tee-shirt officiel JEB 2027 et confirme directement sur WhatsApp.",
};

export default async function BilletteriePage() {
  const data = await getHomeContent();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Billetterie" }]} />
        <Badge variant="neutral">Tarifs indicatifs à confirmer · Confirmation WhatsApp</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Prends ton pass, enfile le tee-shirt
        </h1>
        <p className="max-w-2xl text-[var(--text-base)] text-[var(--text-muted)]">
          Un pass = deux jours + restauration. Le Pack inclut le tee-shirt officiel JEB. Toutes les
          commandes sont confirmées par message WhatsApp auprès du BSFE.
        </p>
      </div>

      <PreorderForm products={data.products} />
    </section>
  );
}
