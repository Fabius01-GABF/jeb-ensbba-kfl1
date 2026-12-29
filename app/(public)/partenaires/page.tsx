import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { FileText, MessageCircle } from "lucide-react";
import { PartnerForm } from "@/components/forms/PartnerForm";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getHomeContent } from "@/lib/data/public-content";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Devenir partenaire de la JEB 2027",
  description:
    "+700 participants attendus à l'ENSBBA Dassa-Zoumè. Soutenez la 1ʳᵉ Journée des Étudiants Biotechnologues.",
  openGraph: {
    title: "Devenir partenaire de la JEB 2027",
    description: "+700 participants attendus · Soutenez la 1ʳᵉ JEB à l'ENSBBA Dassa-Zoumè.",
    images: [
      {
        url: "/og?title=Devenir+partenaire+JEB+2027&subtitle=%2B700+participants+attendus+%C2%B7+ENSBBA+Dassa-Zoum%C3%A8",
        width: 1200,
        height: 630,
        alt: "Partenaires JEB 2027",
      },
    ],
  },
};

export default async function PartenairesPage() {
  const data = await getHomeContent();

  return (
    <section className="container-jeb space-y-10 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Partenaires" }]} />
        <Badge variant="red">+700 participants attendus · Dassa-Zoumè</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Devenez partenaire de la 1ʳᵉ JEB
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          Étudiants, enseignants, chercheurs, professionnels de la santé/agroalimentaire et
          habitants des Collines : associez votre image à la jeunesse scientifique béninoise.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour, nous souhaitons devenir partenaire de la JEB 2027.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp ({SITE_CONFIG.whatsappPrimaryDisplay})
          </ButtonLink>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappSecondary,
              "Bonjour, nous souhaitons devenir partenaire de la JEB 2027.",
            )}
            variant="secondary"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {SITE_CONFIG.whatsappSecondaryDisplay}
          </ButtonLink>
          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-xs font-bold text-[var(--text)]">
            <FileText className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
            Dossier sponsoring PDF accessible via nos numéros WhatsApp
          </span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="text-[length:var(--text-2xl)] font-extrabold">Formulaire partenaire</h2>
          <PartnerForm />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <h2 className="text-[length:var(--text-2xl)] font-extrabold">
              Affichette officielle Sponsors
            </h2>
            <Card className="overflow-hidden p-3">
              <div className="relative aspect-[9/10] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#FFFFFF]">
                <Image
                  src="/images/flyer-sponsors-jeb.jpg"
                  alt="Affiche officielle Appel aux Sponsors & Partenaires JEB 2027"
                  fill
                  sizes="(max-width: 1024px) 92vw, 420px"
                  className="object-contain"
                />
              </div>
            </Card>
          </div>

          <h2 className="text-[length:var(--text-2xl)] font-extrabold">Partenaires</h2>
          <Card className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[#FFFFFF] p-3">
                <Image
                  src="/brand/oeil-unstim.jpg"
                  alt="Logo L'Œil de l'UNSTIM"
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded object-contain"
                />
                <span className="text-sm font-bold text-[#121512]">
                  L&apos;Œil de l&apos;UNSTIM
                </span>
              </div>
              <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[#FFFFFF] p-3">
                <Image
                  src="/brand/club-rfi.jpg"
                  alt="Logo Club RFI Dassa-Zoumè / FEUNSTIM"
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded object-contain"
                />
                <span className="text-sm font-bold text-[#121512]">
                  Club RFI Dassa-Zoumè / FEUNSTIM
                </span>
              </div>
            </div>
            {data.partners.length > 0 && (
              <ul className="space-y-2 border-t border-[var(--border)] pt-3">
                {data.partners.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] px-3.5 py-2.5 text-sm font-bold"
                  >
                    <span>{p.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-[length:var(--text-2xl)] font-extrabold">Affiches des partenaires</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              src: "/images/partenaire-oeil-unstim.jpg",
              alt: "Affiche officielle L'Œil de l'UNSTIM — Partenaire médiatique",
              title: "L'Œil de l'UNSTIM",
              role: "Partenaire médiatique",
            },
            {
              src: "/images/partenaire-dr-adje-bienvenue.jpg",
              alt: "Affiche officielle Dr ADJE Bienvenue (ABC Grower) — Partenaire d'organisation",
              title: "Dr ADJE Bienvenue · ABC Grower",
              role: "Partenaire d'organisation",
            },
            {
              src: "/images/partenaire-club-rfi.jpg",
              alt: "Affiche officielle Club RFI D-Z / FEUNSTIM — Partenaire médiatique",
              title: "Club RFI D-Z / FEUNSTIM",
              role: "Partenaire médiatique",
            },
            {
              src: "/images/partenaire-eternel-encre.jpg",
              alt: "Affiche officielle Éternel Encre (Poème / Slam) — Partenaire de prestation",
              title: "Éternel Encre",
              role: "Partenaire de prestation · Poème / Slam",
            },
            {
              src: "/images/partenaire-shakespeares-corner.jpg",
              alt: "Affiche officielle Shakespeare's Corner — Partenaire",
              title: "Shakespeare's Corner",
              role: "Partenaire · Talk Your Style",
            },
            {
              src: "/images/partenaire-rotaract-hills.jpg",
              alt: "Affiche officielle Club Rotaract Hills fraternity — Partenaire",
              title: "Club Rotaract Hills fraternity",
              role: "Partenaire",
            },
          ].map((poster) => (
            <Card key={poster.src} interactive className="flex flex-col gap-3 p-3.5">
              <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] bg-[#FFFFFF]">
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 380px"
                  className="object-contain p-1 transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.03]"
                />
              </div>
              <div className="space-y-0.5 px-1">
                <h3 className="text-[length:var(--text-base)] font-bold text-[var(--text)]">
                  {poster.title}
                </h3>
                <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
                  {poster.role}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
