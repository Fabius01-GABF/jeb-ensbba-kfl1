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
          <span className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-pill)] border border-dashed border-[var(--border)] bg-[var(--bg-elevated)] px-4 text-xs font-bold text-[var(--text-muted)]">
            <FileText className="h-4 w-4" aria-hidden="true" />
            Dossier de sponsoring PDF : annoncé prochainement
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Partenariat financier",
            desc: "Contribution financière aux activités scientifiques, prix d'excellence et logistique.",
          },
          {
            title: "Partenariat technique / matériel",
            desc: "Équipements, supports d'impression, dotations ou appui logistique.",
          },
          {
            title: "Partenariat médiatique",
            desc: "Couverture, diffusion et valorisation de l'événement avant, pendant et après.",
          },
        ].map((item) => (
          <Card key={item.title} accentColor="var(--jeb-blue-700)" className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[length:var(--text-lg)] font-bold">{item.title}</h2>
              <Badge variant="neutral">À confirmer</Badge>
            </div>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">{item.desc}</p>
          </Card>
        ))}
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

          <h2 className="text-[length:var(--text-2xl)] font-extrabold">Partenaires confirmés</h2>
          <Card className="border-dashed">
            {data.partners.length > 0 ? (
              <ul className="space-y-2">
                {data.partners.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] px-3.5 py-2.5 text-sm font-bold"
                  >
                    <span>{p.name}</span>
                    {p.tier && <Badge variant="neutral">{p.tier}</Badge>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                Les partenaires officiels confirmés seront publiés ici prochainement.
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
