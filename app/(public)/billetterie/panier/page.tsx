import type { Metadata } from "next";
import React from "react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { CartCheckoutClient } from "@/components/tickets/CartCheckoutClient";

export const metadata: Metadata = {
  title: "Panier & informations",
  robots: { index: false, follow: false },
};

export default function PanierPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-2">
        <Breadcrumb items={[{ label: "Billetterie", href: "/billetterie" }, { label: "Panier" }]} />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Ton panier
        </h1>
      </div>

      <CartCheckoutClient />
    </section>
  );
}
