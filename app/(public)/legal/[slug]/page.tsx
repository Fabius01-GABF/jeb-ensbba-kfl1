import type { Metadata } from "next";
import React from "react";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Card } from "@/components/ui/Card";
import { SITE_CONFIG } from "@/lib/site";

const LEGAL_PAGES: Record<
  string,
  { title: string; subtitle: string; sections: Array<{ heading: string; body: string }> }
> = {
  mentions: {
    title: "Mentions légales",
    subtitle: "Informations réglementaires relatives au site officiel JEB 2027.",
    sections: [
      {
        heading: "Éditeur du site",
        body: "Bureau des Sections Fédérales d'Entités (BSFE) de l'École Nationale Supérieure des Biosciences et Biotechnologies Appliquées (ENSBBA — UNSTIM), Centre universitaire de Dassa-Zoumè, Bénin.",
      },
      {
        heading: "Contacts officiels",
        body: `WhatsApp : ${SITE_CONFIG.whatsappPrimaryDisplay} et ${SITE_CONFIG.whatsappSecondaryDisplay}.`,
      },
      {
        heading: "Hébergement & conception",
        body: "Hébergement applicatif assuré sur Vercel. Conception et réalisation du site : gabf graphika (+229 01 43 50 58 47).",
      },
      {
        heading: "Propriété intellectuelle",
        body: "Les logos officiels (ENSBBA, BSFE ENSBBA, UNSTIM, L'Œil de l'UNSTIM, Club RFI), affiches et contenus éditoriaux de la 1ʳᵉ édition restent la propriété de leurs auteurs et organisations respectives.",
      },
    ],
  },
  confidentialite: {
    title: "Politique de confidentialité",
    subtitle: "Protection de tes données personnelles et traitement 100 % local.",
    sections: [
      {
        heading: "Générateur « J'y serai » : zéro collecte photo",
        body: "La photo que tu sélectionnes dans le générateur d'affiches reste exclusivement sur ton téléphone ou navigateur. Elle n'est jamais téléversée ni stockée sur nos serveurs. Seul un compteur anonyme (gabarit + format choisi) est enregistré.",
      },
      {
        heading: "Billetterie et contact 100 % WhatsApp",
        body: "Les informations saisies dans le panier ou le formulaire de contact (nom complet, numéro WhatsApp, statut, filière, taille ou adresse de livraison) servent uniquement à formuler localement le message pré-rempli que tu envoies directement sur WhatsApp au BSFE, sans paiement en ligne.",
      },
      {
        heading: "Formulaire partenaires & droits",
        body: "Les propositions envoyées via la page Partenaires sont utilisées exclusivement par le comité d'organisation pour te recontacter. Les données liées à l'édition 2027 sont conservées au maximum 12 mois après l'événement ; tu peux en demander la rectification ou la suppression à tout moment via nos numéros WhatsApp officiels.",
      },
    ],
  },
  cgv: {
    title: "Conditions générales de commande (CGV)",
    subtitle: "Règles applicables aux commandes du Pass unique officiel JEB 2027.",
    sections: [
      {
        heading: "Tarif unique et contenu",
        body: "Le Pass unique JEB 2027 est proposé au tarif définitif de 2 500 F CFA. Il donne droit à l'accès aux deux journées (5 & 6 février 2027 à l'ENSBBA Dassa-Zoumè), au tee-shirt officiel JEB (tailles S à XXL) et à la restauration. Le tee-shirt officiel n'est pas vendu séparément.",
      },
      {
        heading: "Modalités de commande et de règlement",
        body: `Aucun paiement automatisé n'est effectué sur le site. Chaque commande formulée dans le panier génère un message récapitulatif envoyé directement sur WhatsApp au BSFE (${SITE_CONFIG.whatsappPrimaryDisplay}), avec règlement convenu par Mobile Money (MTN / Moov / Celtiis) ou en espèces à la remise.`,
      },
      {
        heading: "Retrait, livraison et annulation",
        body: "Après confirmation avec le BSFE sur WhatsApp, le retrait du pass et du tee-shirt s'effectue sur le campus de l'ENSBBA ou par livraison à Dassa-Zoumè selon l'option choisie. Aucun remboursement n'est prévu après validation, sauf annulation officielle de l'événement.",
      },
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug];
  if (!page) return { title: "Page introuvable" };
  return { title: page.title, description: page.subtitle };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = LEGAL_PAGES[slug];
  if (!page) notFound();

  return (
    <section className="container-jeb max-w-3xl space-y-8 py-8 sm:py-12">
      <div className="space-y-2">
        <Breadcrumb items={[{ label: page.title }]} />
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          {page.title}
        </h1>
        <p className="text-[length:var(--text-base)] text-[var(--text-muted)]">{page.subtitle}</p>
      </div>

      <div className="space-y-4">
        {page.sections.map((sec) => (
          <Card key={sec.heading} className="space-y-2">
            <h2 className="text-[length:var(--text-lg)] font-bold text-[var(--primary)]">
              {sec.heading}
            </h2>
            <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--text-muted)]">
              {sec.body}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
