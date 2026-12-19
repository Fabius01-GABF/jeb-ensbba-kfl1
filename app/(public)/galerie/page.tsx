import type { Metadata } from "next";
import React from "react";
import { Camera } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Galerie JEB 2027",
  description:
    "Photos, vidéos et palmarès de la 1ʳᵉ Journée des Étudiants Biotechnologues — publiés après les 5 et 6 février 2027.",
};

export default function GaleriePage() {
  return (
    <section className="container-jeb max-w-3xl space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb items={[{ label: "Galerie" }]} />
        <Badge variant="neutral">Après l&apos;événement · Février 2027</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Galerie &amp; souvenirs
        </h1>
      </div>

      <Card className="space-y-4 border-dashed">
        <div className="flex items-center gap-2 font-bold text-[var(--primary)]">
          <Camera className="h-5 w-5" aria-hidden="true" />
          <h2>Bientôt disponible</h2>
        </div>
        <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
          Les albums photo des deux journées, les moments forts culturels et le palmarès des
          distinctions seront publiés ici dans la semaine suivant l&apos;événement (5–6 février
          2027).
        </p>
        <ButtonLink href="/j-y-serai" variant="primary" size="md">
          En attendant, crée ton affiche « J&apos;y serai »
        </ButtonLink>
      </Card>
    </section>
  );
}
