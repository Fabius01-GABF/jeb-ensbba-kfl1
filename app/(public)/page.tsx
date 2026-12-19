import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Compass,
  FlaskConical,
  HeartHandshake,
  HelpCircle,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Users,
  Utensils,
} from "lucide-react";
import { InstitutionalLogoPlaceholder } from "@/components/brand/Logos";
import {
  DnaHelixDecor,
  HeroBiotechIllustration,
  HexGridDecor,
  WaveDivider,
} from "@/components/brand/Motifs";
import { AnnouncementBar } from "@/components/sections/AnnouncementBar";
import { Countdown } from "@/components/sections/Countdown";
import { EventLiveBanner } from "@/components/sections/EventLiveBanner";
import { JysPreviewTeaser } from "@/components/sections/JysPreviewTeaser";
import { TshirtPreviewCard } from "@/components/tickets/TshirtPreviewCard";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getHomeContent } from "@/lib/data/public-content";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "JEB 2027 — Journée des Étudiants Biotechnologues | ENSBBA Dassa-Zoumè",
  description:
    "1ʳᵉ édition les 5 & 6 février 2027. Pass, tee-shirt officiel, programme, filières. Crée ton affiche J'y serai.",
  openGraph: {
    title: "JEB 2027 — Journée des Étudiants Biotechnologues",
    description:
      "5 & 6 février 2027 · ENSBBA Dassa-Zoumè. Crée ton affiche J'y serai et réserve ton pass.",
    type: "website",
    locale: "fr_BJ",
    images: [
      {
        url: "/og",
        width: 1200,
        height: 630,
        alt: "JEB 2027 — Journée des Étudiants Biotechnologues, ENSBBA Dassa-Zoumè",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "JEB 2027 — Journée des Étudiants Biotechnologues",
    description: "5 & 6 février 2027 · ENSBBA Dassa-Zoumè.",
    images: ["/og"],
  },
};

function formatSectionNumber(index: number): string {
  return index.toString().padStart(2, "0");
}

const DAY_CARD_META: Record<string, { badge: string; summary: string; accent: string }> = {
  "pre-jeb": {
    badge: "En amont · Dates à confirmer",
    summary:
      "Les promotions s'affrontent sur le terrain avant les deux grands jours. Fair-play obligatoire.",
    accent: "var(--jeb-amber-400)",
  },
  vendredi: {
    badge: "Vendredi 5 février",
    summary:
      "Panel, présentations des filières, concours scientifiques, distinction des meilleurs étudiants. Collation offerte.",
    accent: "var(--jeb-blue-700)",
  },
  samedi: {
    badge: "Samedi 6 février",
    summary: "Pique-nique, jeux, compétitions inter-filières et prestations culturelles.",
    accent: "var(--jeb-green-700)",
  },
};

export default async function HomePage() {
  const data = await getHomeContent();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app";

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${SITE_CONFIG.fullName} (${SITE_CONFIG.name}) — ${SITE_CONFIG.edition}`,
    description:
      "Deux jours pour apprendre, partager, célébrer l'excellence et faire corps à l'ENSBBA de Dassa-Zoumè.",
    startDate: data.settings.startsAt,
    endDate: data.settings.endsAt,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: "ENSBBA — Centre universitaire de Dassa-Zoumè",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Dassa-Zoumè",
        addressCountry: "BJ",
      },
    },
    organizer: {
      "@type": "Organization",
      name: "BSFE ENSBBA (UNSTIM)",
      url: siteUrl,
    },
    offers: data.products.map((product) => ({
      "@type": "Offer",
      name: product.name,
      price: product.priceFcfa,
      priceCurrency: "XOF",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/billetterie`,
    })),
  };

  let sectionCounter = 0;
  const nextSection = () => {
    sectionCounter += 1;
    return formatSectionNumber(sectionCounter);
  };

  const secAbout = nextSection(); // 01
  const secProgram = nextSection(); // 02
  const secJys = nextSection(); // 03
  const secTickets = nextSection(); // 04
  const secFilieres = nextSection(); // 05
  const secPartners = nextSection(); // 06
  const secInfosFaq = nextSection(); // 07
  const secContact = nextSection(); // 08

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />

      {/* 0. Bandeau annonce fermable + Mode événement EN DIRECT (5–6 fév. 2027) */}
      <AnnouncementBar />
      <EventLiveBanner
        startsAtIso={data.settings.startsAt}
        endsAtIso={data.settings.endsAt}
        days={data.days}
        items={data.programItems}
      />

      {/* 1. Hero avec fond photo biotechnologie */}
      <section className="relative isolate overflow-hidden bg-[#0F2838] pt-8 pb-10 text-[var(--jeb-white)] sm:pt-14 sm:pb-16">
        <Image
          src="/images/hero-biotech-lab.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          aria-hidden="true"
          className="-z-20 object-cover object-[85%_48%] opacity-95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[rgba(7,15,58,0.88)] via-[rgba(11,27,92,0.52)] to-[rgba(15,40,56,0.12)]"
        />
        <DnaHelixDecor className="pointer-events-none absolute top-6 right-0 hidden h-80 text-[var(--jeb-white)] opacity-25 lg:block" />
        <div className="container-jeb grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <Badge variant="amber">1ʳᵉ ÉDITION · 5 &amp; 6 FÉVRIER 2027</Badge>

            <h1
              className="text-[clamp(1.75rem,4.8vw,4rem)] leading-[1.06] font-extrabold tracking-tight text-[var(--jeb-white)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Journée des Étudiants{" "}
              <span className="font-display-flyer mt-1.5 max-w-full rounded-[var(--radius-md)] bg-[var(--jeb-red-600)] px-2.5 py-1 text-[clamp(1.2rem,5.1vw,3.35rem)] text-[var(--jeb-white)] uppercase shadow-[var(--shadow-sm)] sm:px-3.5">
                Biotechnologues
              </span>
            </h1>

            <p
              className="text-[length:var(--text-2xl)] font-semibold sm:text-[length:var(--text-3xl)]"
              style={{ fontFamily: "var(--font-script)", color: "var(--jeb-amber-400)" }}
            >
              Sciences au service de l&apos;Homme
            </p>

            <p className="max-w-xl text-[length:var(--text-base)] text-[rgba(243,246,252,0.92)] sm:text-[length:var(--text-lg)]">
              Deux jours pour apprendre, partager, célébrer l&apos;excellence et faire corps :
              conférence, concours, distinctions, pique-nique, culture et bonne humeur.
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[length:var(--text-sm)] font-bold text-[var(--jeb-white)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[var(--jeb-amber-400)]" aria-hidden="true" />
                ENSBBA · Centre universitaire de Dassa-Zoumè
              </span>
              <span className="inline-flex items-center gap-1.5 text-[rgba(243,246,252,0.88)]">
                <Calendar className="h-4 w-4 text-[var(--jeb-amber-400)]" aria-hidden="true" />
                Dès 09h00
              </span>
            </div>

            <Countdown
              startsAtIso={data.settings.startsAt}
              endsAtIso={data.settings.endsAt}
              inverse
            />

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
              <ButtonLink
                href="/billetterie"
                variant="primary"
                size="lg"
                className="border border-[rgba(255,255,255,0.28)]"
              >
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Prendre mon pass
              </ButtonLink>
              <ButtonLink href="/j-y-serai" variant="secondary" size="lg">
                <Camera className="h-4 w-4" aria-hidden="true" />
                Créer mon affiche
              </ButtonLink>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HeroBiotechIllustration />
          </div>
        </div>
      </section>

      {/* 2. Bandeau identité */}
      <section
        aria-label="Organisateurs et devise"
        className="border-y border-[var(--border)] bg-[var(--bg-elevated)] py-6"
      >
        <div className="container-jeb flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <InstitutionalLogoPlaceholder org="ENSBBA" tone="light" />
            <InstitutionalLogoPlaceholder org="BSFE" tone="light" />
            <InstitutionalLogoPlaceholder org="UNSTIM" tone="light" />
          </div>
          <p
            className="text-[length:var(--text-xl)] font-semibold text-[var(--primary)]"
            style={{ fontFamily: "var(--font-script)" }}
          >
            « Ensemble pour la science et l&apos;excellence »
          </p>
        </div>
      </section>

      {/* 3. 01 À propos */}
      <section id="a-propos" className="container-jeb py-16 sm:py-24">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <SectionHeader
                number={secAbout}
                title="Une première, faite pour devenir une tradition"
                subtitle="La JEB est la première grande journée qui réunit toutes les filières de l'ENSBBA autour de la science, de l'excellence et de la fraternité. Étudiants, enseignants, anciens, professionnels et habitants de Dassa-Zoumè : tout le monde est invité à découvrir ce que les biosciences et les biotechnologies font pour les gens."
              />

              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { value: "2", label: "jours" },
                  { value: "5", label: "filières" },
                  {
                    value: `+${data.settings.expectedParticipants}`,
                    label: "participants attendus",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-center shadow-[var(--shadow-sm)]"
                  >
                    <div
                      className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-[var(--text-muted)]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>

              <Card className="border-dashed bg-[var(--jeb-ice-50)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    Mot du comité d&apos;organisation
                  </span>
                  <Badge variant="neutral">Annoncé prochainement</Badge>
                </div>
                <p className="mt-2 text-[length:var(--text-sm)] text-[var(--text-muted)]">
                  La citation officielle du BSFE sera publiée ici dès validation.
                </p>
              </Card>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  icon: FlaskConical,
                  title: "Valoriser nos filières",
                  desc: "Mettre en lumière le savoir-faire des cinq filières biotechnologiques et bioscientifiques de l'ENSBBA.",
                  color: "var(--jeb-blue-700)",
                },
                {
                  icon: BookOpen,
                  title: "Partager le savoir",
                  desc: "Conférence, panel et présentations croisées accessibles aux étudiants comme au grand public.",
                  color: "var(--jeb-green-700)",
                },
                {
                  icon: Award,
                  title: "Récompenser l'excellence",
                  desc: "Cérémonie de distinction des meilleurs étudiants et concours scientifiques stimulants.",
                  color: "var(--jeb-amber-400)",
                },
                {
                  icon: Trophy,
                  title: "Faire corps",
                  desc: "Sport (tournoi pré-JEB), pique-nique convivial, jeux collectifs et prestations culturelles.",
                  color: "var(--jeb-red-600)",
                },
              ].map((goal) => {
                const Icon = goal.icon;
                return (
                  <Card
                    key={goal.title}
                    interactive
                    accentColor={goal.color}
                    className="space-y-2.5"
                  >
                    <div
                      className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--jeb-ice-50)] text-[var(--primary)]"
                      aria-hidden="true"
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-[length:var(--text-lg)] font-bold">{goal.title}</h3>
                    <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                      {goal.desc}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 4. 02 Programme */}
      <section id="programme" className="bg-[var(--bg-elevated)] py-16 sm:py-24">
        <div className="container-jeb space-y-8">
          <Reveal>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                number={secProgram}
                title="Un programme entre science, terrain et cohésion"
                subtitle="Les horaires précis seront affinés et publiés ici dès validation."
              />
              <ButtonLink href="/programme" variant="secondary" size="md">
                Voir le programme complet
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {data.days.map((day) => {
              const meta = DAY_CARD_META[day.slug] ?? {
                badge: day.label,
                summary: "",
                accent: "var(--primary)",
              };
              const dayItems = data.programItems.filter((item) => item.daySlug === day.slug);

              return (
                <Reveal key={day.slug}>
                  <Card
                    interactive
                    accentColor={meta.accent}
                    className="flex h-full flex-col gap-3"
                  >
                    <Badge variant="neutral">{meta.badge}</Badge>
                    <h3 className="text-[length:var(--text-xl)] font-bold">{day.label}</h3>
                    <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                      {meta.summary}
                    </p>
                    {dayItems.length > 0 && (
                      <ul className="mt-auto space-y-1.5 border-t border-[var(--border)] pt-3 text-[length:var(--text-xs)] font-semibold text-[var(--text)]">
                        {dayItems.slice(0, 4).map((item) => (
                          <li key={item.id} className="flex items-start justify-between gap-2">
                            <span>• {item.title}</span>
                            <span className="shrink-0 text-[var(--text-muted)]">
                              {item.isTimeConfirmed ? item.timeLabel : "À confirmer"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. 03 J'y serai */}
      <section id="j-y-serai" className="container-jeb py-16 sm:py-24">
        <Reveal>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <SectionHeader
                number={secJys}
                title="Montre que tu y seras"
                subtitle="Ajoute ta photo, ton nom, ta filière : ton affiche personnalisée est prête en moins d'une minute. Ta photo reste sur ton téléphone — elle n'est jamais envoyée."
              />

              <ol className="space-y-3">
                {[
                  {
                    step: "1",
                    label: "Ta photo",
                    desc: "Importe depuis ta galerie ou prends un selfie.",
                  },
                  {
                    step: "2",
                    label: "Ton cadrage",
                    desc: "Zoome, ajuste et recentre directement en direct.",
                  },
                  {
                    step: "3",
                    label: "Ton nom & ton style",
                    desc: "Choisis ton gabarit (Royal, Science, Nuit, Filière), télécharge, partage et tague tes potes.",
                  },
                ].map((s) => (
                  <li
                    key={s.step}
                    className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 shadow-[var(--shadow-sm)]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-extrabold text-[var(--jeb-white)]">
                      {s.step}
                    </span>
                    <div>
                      <p className="text-[length:var(--text-sm)] font-bold">{s.label}</p>
                      <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
                        {s.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="pt-1">
                <ButtonLink href="/j-y-serai" variant="accent" size="lg">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Créer mon affiche
                </ButtonLink>
              </div>
            </div>

            <div className="lg:col-span-6">
              <JysPreviewTeaser />
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. 04 Billetterie */}
      <section
        id="billetterie"
        className="relative overflow-hidden py-16 text-[var(--text-inverse)] sm:py-24"
        style={{ backgroundColor: "var(--bg-inverse)" }}
      >
        <HexGridDecor className="pointer-events-none absolute top-10 left-0 hidden h-48 text-[var(--jeb-amber-400)] md:block" />
        <div className="container-jeb space-y-10">
          <Reveal>
            <SectionHeader
              number={secTickets}
              inverse
              title="Prends ton pass, enfile le tee-shirt"
              subtitle="Un pass = deux jours + restauration. Le Pack inclut le tee-shirt officiel JEB."
            />
          </Reveal>

          <div className="grid gap-5 md:grid-cols-3">
            {data.products.map((product) => {
              const isPack = product.kind === "pack";
              const waMessage = `Bonjour l'équipe JEB 2027, je souhaite réserver : ${product.name} (${formatFcfa(product.priceFcfa)}).`;

              return (
                <Reveal key={product.sku}>
                  <Card
                    interactive
                    accentColor={isPack ? "var(--jeb-amber-400)" : "var(--jeb-blue-500)"}
                    className="flex h-full flex-col justify-between gap-4 text-[var(--text)]"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant={isPack ? "amber" : "neutral"}>
                          {isPack ? "Recommandé" : product.kind === "tshirt" ? "Tee-shirt" : "Pass"}
                        </Badge>
                        {product.tbc && <Badge variant="neutral">À confirmer</Badge>}
                      </div>

                      <h3 className="text-[length:var(--text-xl)] font-bold">{product.name}</h3>
                      <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                        {product.description}
                      </p>

                      {product.variants.length > 0 && (
                        <p className="text-xs font-semibold text-[var(--text-muted)]">
                          Tailles disponibles : {product.variants.join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3 border-t border-[var(--border)] pt-4">
                      <p
                        className="text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {formatFcfa(product.priceFcfa)}
                      </p>
                      <ButtonLink
                        href={buildWhatsAppUrl(data.settings.whatsappPrimary, waMessage)}
                        variant="whatsapp"
                        size="md"
                        external
                        className="w-full"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Commander sur WhatsApp
                      </ButtonLink>
                    </div>
                  </Card>
                </Reveal>
              );
            })}
          </div>

          <TshirtPreviewCard variant="showcase" dark />

          <div className="rounded-[var(--radius-lg)] border border-[rgba(255,255,255,0.16)] bg-[rgba(255,255,255,0.06)] p-6">
            <h3 className="text-[length:var(--text-lg)] font-bold text-[var(--jeb-amber-400)]">
              Du clic au billet
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                { n: "1", text: "Choisis ton pack et ta taille" },
                { n: "2", text: "Confirme ta commande sur WhatsApp auprès du BSFE" },
                { n: "3", text: "Reçois ton billet QR à présenter à l'accueil" },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--jeb-amber-400)] text-xs font-extrabold text-[var(--jeb-ink-900)]">
                    {step.n}
                  </span>
                  <p className="text-[length:var(--text-sm)] opacity-90">{step.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-[rgba(255,255,255,0.14)] pt-4 text-xs opacity-85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[var(--jeb-green-500)]"
                  aria-hidden="true"
                />
                Prix affichés en F CFA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[var(--jeb-green-500)]"
                  aria-hidden="true"
                />
                Billet nominatif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[var(--jeb-green-500)]"
                  aria-hidden="true"
                />
                Retrait du tee-shirt à l&apos;accueil sur présentation du QR
              </span>
            </div>
          </div>
        </div>
      </section>
      <WaveDivider fill="var(--bg)" flip className="-mt-1 bg-[var(--bg-inverse)]" />

      {/* 7. 05 Filières */}
      <section id="filieres" className="container-jeb py-16 sm:py-24">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <SectionHeader
              number={secFilieres}
              title="Cinq filières, une même famille"
              subtitle="Chaque filière présente ses savoir-faire le vendredi et anime la cohésion le samedi."
            />
            <ButtonLink href="/filieres" variant="secondary" size="md">
              Découvrir les filières
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {data.filieres.map((filiere) => (
            <Reveal key={filiere.code}>
              <div
                className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] p-5 shadow-[var(--shadow-sm)] transition duration-[var(--dur)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)] motion-reduce:hover:translate-y-0"
                style={{
                  backgroundColor: filiere.accent,
                  color: filiere.useDarkText ? "#0E1330" : "#FFFFFF",
                }}
              >
                <div>
                  <span
                    className="inline-block text-[length:var(--text-3xl)] leading-none font-extrabold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {filiere.code}
                  </span>
                  <h3 className="mt-2 text-[length:var(--text-base)] leading-snug font-bold">
                    {filiere.name}
                  </h3>
                </div>
                <p className="mt-3 text-[length:var(--text-xs)] font-medium opacity-90">
                  {filiere.shortDesc}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8. 06 Partenaires */}
      <section id="partenaires" className="bg-[var(--bg-elevated)] py-16 sm:py-24">
        <div className="container-jeb space-y-8">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-6">
                <SectionHeader
                  number={secPartners}
                  title="Devenez partenaire de la 1ʳᵉ JEB"
                  subtitle="+700 participants attendus : étudiants, enseignants, professionnels et habitants des Collines. Soutenez la science et la jeunesse en vous associant à l'événement."
                />
                <div className="flex flex-wrap gap-3 pt-1">
                  <ButtonLink href="/partenaires" variant="primary" size="md">
                    <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                    Devenir partenaire
                  </ButtonLink>
                  <ButtonLink
                    href={buildWhatsAppUrl(
                      data.settings.whatsappPrimary,
                      "Bonjour, nous souhaitons devenir partenaire / sponsor de la JEB 2027.",
                    )}
                    variant="whatsapp"
                    size="md"
                    external
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Écrire sur WhatsApp
                  </ButtonLink>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:col-span-6">
                {[
                  {
                    title: "Financier",
                    desc: "Soutien direct à l'organisation, distinctions et logistique.",
                  },
                  {
                    title: "Technique / matériel",
                    desc: "Matériel de laboratoire, impression, équipement ou dotations.",
                  },
                  {
                    title: "Médiatique",
                    desc: "Couverture, diffusion et mise en avant de l'événement.",
                  },
                ].map((tier) => (
                  <Card key={tier.title} className="bg-[var(--jeb-ice-50)]">
                    <h3 className="text-[length:var(--text-base)] font-bold text-[var(--primary)]">
                      {tier.title}
                    </h3>
                    <p className="mt-1.5 text-[length:var(--text-xs)] text-[var(--text-muted)]">
                      {tier.desc}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </Reveal>

          <Card className="border-dashed">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[length:var(--text-base)] font-bold">
                Mur des partenaires confirmés
              </h3>
              <Badge variant="neutral">Dossier sponsoring : à confirmer</Badge>
            </div>
            {data.partners.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {data.partners.map((partner) => (
                  <div
                    key={partner.id}
                    className="flex min-h-[64px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] px-3 py-2 text-center text-sm font-bold"
                  >
                    {partner.name}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-[length:var(--text-sm)] text-[var(--text-muted)]">
                Les partenaires et sponsors confirmés seront affichés ici prochainement.
              </p>
            )}
          </Card>
        </div>
      </section>

      {/* 9. 07 Infos pratiques & FAQ */}
      <section id="infos-faq" className="container-jeb py-16 sm:py-24">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <SectionHeader
                number={secInfosFaq}
                title="Infos pratiques & questions fréquentes"
                subtitle="Tout ce qu'il faut pour préparer ta venue à Dassa-Zoumè."
              />

              <div className="grid gap-3">
                {[
                  {
                    icon: MapPin,
                    label: "Lieu",
                    value: "ENSBBA, Centre universitaire de Dassa-Zoumè",
                  },
                  {
                    icon: Compass,
                    label: "Accès (Cotonou / Abomey / Bohicon / Savè)",
                    value: "Itinéraires détaillés annoncés prochainement",
                  },
                  {
                    icon: Utensils,
                    label: "Restauration",
                    value: "Collation vendredi offerte ; pique-nique samedi par filière/promotion",
                  },
                  {
                    icon: ShieldCheck,
                    label: "Tenue & règles",
                    value:
                      "Tee-shirt officiel conseillé, chaussures de sport le samedi · Fair-play et sécurité sur place",
                  },
                ].map((info) => {
                  const Icon = info.icon;
                  return (
                    <div
                      key={info.label}
                      className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
                    >
                      <Icon
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                          {info.label}
                        </p>
                        <p className="text-[length:var(--text-sm)] font-semibold">{info.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ButtonLink href="/infos-pratiques" variant="secondary" size="md">
                Toutes les infos pratiques
              </ButtonLink>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <Accordion
                items={data.faqItems.map((q) => ({
                  id: q.id,
                  question: q.question,
                  answer: q.answer,
                }))}
              />
              <div>
                <ButtonLink href="/faq" variant="ghost" size="md">
                  <HelpCircle className="h-4 w-4" aria-hidden="true" />
                  Toute la FAQ
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 10. 08 Contact */}
      <section id="contact" className="bg-[var(--bg-elevated)] py-16 sm:py-20">
        <div className="container-jeb">
          <Reveal>
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-6">
                <SectionHeader
                  number={secContact}
                  title="Une question ? On te répond vite sur WhatsApp."
                  subtitle="Contacte directement l'équipe d'organisation ou laisse un message via la page Contact."
                />
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-6 lg:justify-end">
                <ButtonLink
                  href={buildWhatsAppUrl(
                    data.settings.whatsappPrimary,
                    "Bonjour l'équipe JEB 2027, j'ai une question.",
                  )}
                  variant="whatsapp"
                  size="lg"
                  external
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {SITE_CONFIG.whatsappPrimaryDisplay}
                </ButtonLink>
                <ButtonLink
                  href={buildWhatsAppUrl(
                    data.settings.whatsappSecondary,
                    "Bonjour l'équipe JEB 2027, j'ai une question.",
                  )}
                  variant="whatsapp"
                  size="lg"
                  external
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {SITE_CONFIG.whatsappSecondaryDisplay}
                </ButtonLink>
                <ButtonLink href="/contact" variant="secondary" size="lg">
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Formulaire de contact
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 11. Clôture */}
      <section className="container-jeb py-16 text-center sm:py-24">
        <Reveal>
          <div className="mx-auto max-w-2xl space-y-6 rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-8 shadow-[var(--shadow-md)] sm:p-12">
            <p
              className="text-[length:var(--text-3xl)] leading-tight font-extrabold text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              On y va ?{" "}
              <span
                className="font-semibold text-[var(--jeb-red-600)]"
                style={{ fontFamily: "var(--font-script)" }}
              >
                J&apos;y serai.
              </span>
            </p>
            <p className="text-[length:var(--text-base)] text-[var(--text-muted)]">
              Rendez-vous les 5 &amp; 6 février 2027 à l&apos;ENSBBA de Dassa-Zoumè.
            </p>
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/billetterie" variant="primary" size="lg">
                Prendre mon pass
              </ButtonLink>
              <ButtonLink href="/j-y-serai" variant="secondary" size="lg">
                Créer mon affiche
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
