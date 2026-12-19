import type { Metadata } from "next";
import React from "react";
import { Users } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getConsentedTeamMembers } from "@/lib/data/public-content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Comité d'organisation",
  description: "Les commissions et équipes mobilisées autour du BSFE ENSBBA pour la JEB 2027.",
};

const COMMISSIONS = [
  { name: "Coordination générale", detail: "Bureau des Étudiants (BSFE ENSBBA)" },
  {
    name: "Commission Scientifique",
    detail: "Panel, présentations des filières, concours & distinctions",
  },
  { name: "Commission Logistique", detail: "Campus, accueil, son, matériel et espaces" },
  { name: "Communication & Médias", detail: "Avec L'Œil de l'UNSTIM et le Club RFI" },
  { name: "Finances & Sponsoring", detail: "Partenariats, billetterie et budget" },
  { name: "Restauration", detail: "Collation du vendredi et logistique pique-nique" },
  { name: "Sport", detail: "Tournoi de football Pré-JEB et épreuves inter-filières" },
  { name: "Jeux", detail: "Avec Club RFI et Cellule Jeux FEUA" },
  { name: "Culture & Animation", detail: "Prestations des associations culturelles" },
  { name: "Protocole & Accueil", detail: "Accueil des invités, intervenants et participants" },
  { name: "Sécurité & Premiers secours", detail: "Avec CoGeDE et AEP" },
];

export default async function ComitePage() {
  const members = await getConsentedTeamMembers();

  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Comité" }]} />
        <Badge variant="neutral">Liste nominative publiée uniquement avec accord</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Comité d&apos;organisation
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          La 1ʳᵉ édition de la JEB est portée par le BSFE de l&apos;ENSBBA et dix commissions
          thématiques mobilisées avec nos clubs partenaires.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COMMISSIONS.map((c) => (
          <Card key={c.name} className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
              <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h2>{c.name}</h2>
            </div>
            <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">{c.detail}</p>
          </Card>
        ))}
      </div>

      <Card className="border-dashed">
        <h2 className="text-[length:var(--text-lg)] font-bold">Responsables de commissions</h2>
        {members.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-3.5"
              >
                <p className="font-bold">{m.fullName}</p>
                {m.role && <p className="text-xs text-[var(--text-muted)]">{m.role}</p>}
                {m.commission && (
                  <p className="mt-1 text-xs font-semibold text-[var(--primary)]">{m.commission}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Les noms des responsables seront affichés ici après validation et accord de chacun
            (annoncé prochainement).
          </p>
        )}
      </Card>
    </section>
  );
}
