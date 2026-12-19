import type { Metadata } from "next";
import React from "react";
import {
  Calendar,
  Compass,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Shirt,
  Utensils,
} from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Infos pratiques — ENSBBA Dassa-Zoumè",
  description:
    "Lieu, accès, restauration, tenue conseillée et consignes de sécurité pour la JEB 2027 à Dassa-Zoumè.",
};

export default function InfosPratiquesPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Infos pratiques" }]} />
        <Badge variant="blue">5 &amp; 6 février 2027 · Dassa-Zoumè</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Infos pratiques
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Tout ce dont tu as besoin pour préparer ta venue à l&apos;ENSBBA de Dassa-Zoumè.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-bold text-[var(--primary)]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              Lieu exact
            </span>
            <Badge variant="neutral">GPS à confirmer</Badge>
          </div>
          <p className="text-[length:var(--text-base)] font-bold">
            ENSBBA — Centre universitaire de Dassa-Zoumè
          </p>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            École Nationale Supérieure des Biosciences et Biotechnologies Appliquées (UNSTIM),
            Dassa-Zoumè, département des Collines, Bénin.
          </p>
          <ButtonLink
            href="https://www.google.com/maps/search/?api=1&query=ENSBBA+Dassa-Zoume+Benin"
            variant="secondary"
            size="md"
            external
          >
            Ouvrir dans Google Maps
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </Card>

        <Card className="space-y-3">
          <span className="inline-flex items-center gap-2 font-bold text-[var(--primary)]">
            <Calendar className="h-5 w-5" aria-hidden="true" />
            Dates &amp; accueil
          </span>
          <p className="text-[length:var(--text-base)] font-bold">
            Vendredi 5 &amp; samedi 6 février 2027, dès 09h00
          </p>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Pré-JEB (tournoi de football inter-promotions) organisé en amont — calendrier à
            confirmer.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-bold text-[var(--primary)]">
              <Compass className="h-5 w-5" aria-hidden="true" />
              Accès &amp; hébergement
            </span>
            <Badge variant="neutral">Annoncé prochainement</Badge>
          </div>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Les indications détaillées de transport depuis Cotonou, Abomey, Bohicon et Savè ainsi
            que les options d&apos;hébergement à proximité seront ajoutées dès validation par la
            commission Logistique.
          </p>
        </Card>

        <Card className="space-y-3">
          <span className="inline-flex items-center gap-2 font-bold text-[var(--secondary)]">
            <Utensils className="h-5 w-5" aria-hidden="true" />
            Restauration
          </span>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            <strong>Vendredi :</strong> collation offerte aux participants par le BSFE.
            <br />
            <strong>Samedi :</strong> pique-nique convivial par filière et promotion.
          </p>
        </Card>

        <Card className="space-y-3">
          <span className="inline-flex items-center gap-2 font-bold text-[var(--primary)]">
            <Shirt className="h-5 w-5" aria-hidden="true" />
            Tenue conseillée
          </span>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Tee-shirt officiel JEB conseillé (retrait sur place sur présentation de ta référence ou
            ton QR), tenue confortable et chaussures adaptées au sport le samedi.
          </p>
        </Card>

        <Card className="space-y-3">
          <span className="inline-flex items-center gap-2 font-bold text-[var(--jeb-red-600)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            Règles &amp; premiers secours
          </span>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Respect, fair-play et tolérance zéro envers toute violence. Une équipe de sécurité et de
            premiers secours (CoGeDE, AEP) est mobilisée sur le site.
          </p>
        </Card>
      </div>
    </section>
  );
}
