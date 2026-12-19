import type { Metadata } from "next";
import React from "react";
import { Award, HeartHandshake, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { InstitutionalLogoPlaceholder } from "@/components/brand/Logos";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getHomeContent } from "@/lib/data/public-content";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Mur de remerciements — JEB 2027",
  description:
    "Merci aux partenaires, sponsors, enseignants, institutions (ENSBBA, BSFE, UNSTIM) et bénévoles de la JEB 2027.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Mur de remerciements — JEB 2027",
    description: "Institutions, sponsors et forces vives de la 1ʳᵉ JEB à l'ENSBBA Dassa-Zoumè.",
    images: [
      {
        url: "/og?title=Mur+de+remerciements+JEB+2027&subtitle=Partenaires%2C+institutions+%26+%C3%A9quipes",
        width: 1200,
        height: 630,
        alt: "Mur de remerciements JEB 2027",
      },
    ],
  },
};

export default async function RemerciementsPage() {
  const data = await getHomeContent();

  return (
    <section className="container-jeb space-y-10 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb
          items={[{ label: "Partenaires", href: "/partenaires" }, { label: "Remerciements" }]}
        />
        <Badge variant="red">Ensemble pour la science et l&apos;excellence</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Mur de remerciements
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          La 1ʳᵉ édition de la Journée des Étudiants Biotechnologues (5 &amp; 6 février 2027) est
          portée par l&apos;énergie collective des étudiants, des enseignants-chercheurs, de
          l&apos;administration et des partenaires.
        </p>
      </div>

      {/* Institutions & porteurs */}
      <div className="space-y-4">
        <h2
          className="text-[length:var(--text-xl)] font-extrabold"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Cadre institutionnel &amp; organisation
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              code: "ENSBBA" as const,
              title: "École Nationale Supérieure des Biosciences et Biotechnologies Appliquées",
              role: "Institution hôte · Centre universitaire de Dassa-Zoumè",
            },
            {
              code: "BSFE" as const,
              title: "Bureau des Étudiants (BSFE ENSBBA)",
              role: "Comité d'organisation général · 1ʳᵉ édition",
            },
            {
              code: "UNSTIM" as const,
              title: "UNSTIM Abomey",
              role: "Université nationale de tutelle · Sciences, Technologies, Ingénierie et Mathématiques",
            },
          ].map((inst) => (
            <Card key={inst.code} className="space-y-3">
              <InstitutionalLogoPlaceholder org={inst.code} tone="light" />
              <div className="space-y-1">
                <p className="text-[length:var(--text-base)] font-bold">{inst.title}</p>
                <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">{inst.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Sponsors & partenaires confirmés */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            className="text-[length:var(--text-xl)] font-extrabold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Sponsors &amp; partenaires officiels
          </h2>
          <ButtonLink href="/partenaires" variant="secondary" size="md">
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Devenir partenaire
          </ButtonLink>
        </div>

        {data.partners.length === 0 ? (
          <Card className="space-y-2 border-dashed bg-[var(--bg-elevated)]">
            <p className="text-[length:var(--text-base)] font-bold">
              Sponsors officiels : annoncés prochainement
            </p>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
              Aucun partenaire n&apos;est affiché sans validation écrite du BSFE. Dès qu&apos;un
              partenariat financier, matériel ou médiatique est confirmé, son nom et son logo
              apparaissent automatiquement sur ce mur.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.partners.map((p) => (
              <Card key={p.id} accentColor="var(--jeb-blue-700)" className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[length:var(--text-lg)] font-bold">{p.name}</p>
                  {p.tier && <Badge variant="blue">{p.tier}</Badge>}
                </div>
                {p.website && (
                  <a
                    href={p.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex text-xs font-bold text-[var(--primary)] hover:underline"
                  >
                    Visiter le site officiel
                  </a>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Piliers humains */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card accentColor="var(--jeb-green-700)" className="space-y-2">
          <Users className="h-5 w-5 text-[var(--jeb-green-700)]" aria-hidden="true" />
          <h3 className="font-bold">Commissions &amp; bénévoles</h3>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Accueil, logistique, scientifique, culture, communication et sport pré-JEB.
          </p>
        </Card>
        <Card accentColor="var(--jeb-amber-400)" className="space-y-2">
          <Award className="h-5 w-5 text-[#B45309]" aria-hidden="true" />
          <h3 className="font-bold">Jury &amp; encadrement</h3>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Enseignants-chercheurs et professionnels mobilisés pour évaluer les concours et travaux.
          </p>
        </Card>
        <Card accentColor="var(--jeb-blue-700)" className="space-y-2">
          <ShieldCheck className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h3 className="font-bold">Support direct</h3>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Besoin d&apos;ajouter ou corriger une mention officielle avant le 5 février ?
          </p>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour BSFE, message concernant le mur de remerciements JEB 2027.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Contacter le BSFE
          </ButtonLink>
        </Card>
      </div>
    </section>
  );
}
