import type { Metadata } from "next";
import React from "react";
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
        <p className="max-w-2xl text-[var(--text-base)] text-[var(--text-muted)]">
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
              <h2 className="font-bold text-[var(--text-lg)]">{item.title}</h2>
              <Badge variant="neutral">À confirmer</Badge>
            </div>
            <p className="text-[var(--text-muted)] text-[var(--text-sm)]">{item.desc}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="font-extrabold text-[var(--text-2xl)]">Formulaire partenaire</h2>
          <PartnerForm />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-extrabold text-[var(--text-2xl)]">Partenaires confirmés</h2>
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
              <p className="text-[var(--text-muted)] text-[var(--text-sm)]">
                Les partenaires officiels confirmés seront publiés ici prochainement.
              </p>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}
