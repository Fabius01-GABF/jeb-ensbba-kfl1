import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { Calendar, MessageCircle, ShieldCheck, Trophy } from "lucide-react";
import { Breadcrumb } from "@/components/sections/Breadcrumb";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pré-JEB — Tournoi de football inter-filières",
  description:
    "Grand championnat de football inter-filières organisé en amont de la JEB 2027 sur la pelouse de Vèdji.",
};

export default function PreJebFootballPage() {
  return (
    <section className="container-jeb space-y-8 py-8 sm:py-12">
      <div className="space-y-3">
        <Breadcrumb
          items={[{ label: "Programme", href: "/programme" }, { label: "Pré-JEB Football" }]}
        />
        <Badge variant="amber">Pré-JEB · Juste à la reprise (janvier)</Badge>
        <h1
          className="font-extrabold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-3xl)" }}
        >
          Grand Championnat Inter-Filières de Football
        </h1>
        <p className="max-w-2xl text-[length:var(--text-base)] text-[var(--text-muted)]">
          5 filières, 1 trophée : avant les deux grands jours de la JEB, les filières de
          l&apos;ENSBBA s&apos;affrontent sur la pelouse de Vèdji. Que la meilleure filière gagne !
        </p>
      </div>

      <Card className="grid items-center gap-6 overflow-hidden p-5 md:grid-cols-12 md:p-7">
        <div className="md:col-span-5">
          <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-lg)] bg-[#FFFFFF] shadow-[var(--shadow-sm)]">
            <Image
              src="/images/affiche-championnat-football-jeb.jpg"
              alt="Affiche officielle du Grand Championnat Inter-Filières de Football — Pelouse de Vèdji, juste à la reprise (janvier)"
              fill
              sizes="(max-width: 768px) 92vw, 420px"
              className="object-contain"
            />
          </div>
        </div>
        <div className="space-y-4 md:col-span-7">
          <Badge variant="amber">5 Filières · 1 Trophée</Badge>
          <h2
            className="text-[length:var(--text-2xl)] font-extrabold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Infos officielles du championnat
          </h2>
          <ul className="grid gap-3 text-[length:var(--text-sm)] text-[var(--text)] sm:grid-cols-2">
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3.5 font-semibold">
              Date : juste à la reprise (janvier)
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3.5 font-semibold">
              Lieu : sur la pelouse de Vèdji
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3.5 font-semibold">
              Format : 5 filières · 1 trophée
            </li>
            <li className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg)] p-3.5 font-semibold">
              Esprit : fair-play et cohésion
            </li>
          </ul>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Que la meilleure filière gagne !
          </p>
        </div>
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card accentColor="var(--jeb-amber-400)" className="space-y-2.5">
          <Calendar className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Calendrier &amp; matchs</h2>
          <Badge variant="neutral">Juste à la reprise (janvier)</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Les dates précises des rencontres et les poules seront publiées dès validation par la
            commission Sport.
          </p>
        </Card>

        <Card accentColor="var(--jeb-green-700)" className="space-y-2.5">
          <ShieldCheck className="h-5 w-5 text-[var(--secondary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Règlement &amp; fair-play</h2>
          <Badge variant="neutral">À venir</Badge>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Fair-play obligatoire et respect strict des consignes de sécurité et de la commission
            Sport.
          </p>
        </Card>

        <Card accentColor="var(--jeb-blue-700)" className="space-y-2.5">
          <Trophy className="h-5 w-5 text-[var(--primary)]" aria-hidden="true" />
          <h2 className="text-[length:var(--text-lg)] font-bold">Inscrire une filière</h2>
          <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
            Tu représentes une filière et veux obtenir les modalités ? Contacte la commission
            Sport sur WhatsApp.
          </p>
          <ButtonLink
            href={buildWhatsAppUrl(
              SITE_CONFIG.whatsappPrimary,
              "Bonjour, je souhaite des informations sur le tournoi de football Pré-JEB.",
            )}
            variant="whatsapp"
            size="md"
            external
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Écrire sur WhatsApp
          </ButtonLink>
        </Card>
      </div>
    </section>
  );
}
