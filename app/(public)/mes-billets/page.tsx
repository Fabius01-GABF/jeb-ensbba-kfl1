import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { LookupTicketsClient } from "@/components/tickets/LookupTicketsClient";

export const metadata: Metadata = {
  title: "Mes billets",
  description:
    "Retrouve et télécharge tes billets QR JEB 2027 avec ton téléphone WhatsApp et ta référence de commande.",
};

export default function MesBilletsPage() {
  return (
    <section className="container-jeb max-w-3xl space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Mes billets" }]} />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Retrouver mes billets
        </h1>
        <p className="text-[length:var(--text-base)] text-[var(--text-muted)]">
          Saisis le numéro WhatsApp utilisé lors de la commande et ta référence{" "}
          <code>JEB-27-XXXXX</code> pour afficher et télécharger tes billets QR.
        </p>
      </div>

      <LookupTicketsClient />
    </section>
  );
}
