import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  FlaskConical,
  HeartHandshake,
  HelpCircle,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Ticket,
  Trophy,
  Users,
  Utensils,
} from "lucide-react";
import { InstitutionalLogoPlaceholder } from "@/components/brand/Logos";
import { AnnouncementBar } from "@/components/sections/AnnouncementBar";
import { Countdown } from "@/components/sections/Countdown";
import { EventLiveBanner } from "@/components/sections/EventLiveBanner";
import {
  FiliereImpactBars,
  HeroBiotechStage,
  JySeraiModelAccordion,
} from "@/components/sections/VonicsShowcaseSections";
import { TshirtPreviewCard } from "@/components/tickets/TshirtPreviewCard";
import { Accordion } from "@/components/ui/Accordion";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollParallax } from "@/components/ui/ScrollParallax";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ClotureTypewriter } from "@/components/ui/TypewriterText";
import { getHomeContent } from "@/lib/data/public-content";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";
import { SITE_CONFIG } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "JEB 2027 — Journée des Étudiants Biotechnologues | ENSBBA Dassa-Zoumè",
  description:
    "1ʳᵉ édition les 5 & 6 février 2027. Pass (2 500 F CFA), tee-shirt officiel, programme, championnat inter-filières, partenaires et filières ENSBBA.",
  openGraph: {
    title: "JEB 2027 — Journée des Étudiants Biotechnologues",
    description:
      "5 & 6 février 2027 · ENSBBA Dassa-Zoumè. Programme, championnat inter-filières, partenaires et billetterie.",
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

const DAY_CARD_META: Record<
  string,
  { badge: string; summary: string; badgeVariant: "neutral" | "amber" | "green" }
> = {
  "pre-jeb": {
    badge: "En amont · Janvier (reprise)",
    summary:
      "Grand Championnat Inter-Filières de Football sur la pelouse de Vèdji (5 filières, 1 trophée). Que la meilleure filière gagne !",
    badgeVariant: "amber",
  },
  vendredi: {
    badge: "Vendredi 5 février",
    summary:
      "Panel, présentations des filières, concours scientifiques, distinction des meilleurs étudiants, jeux et restauration offerte.",
    badgeVariant: "green",
  },
  samedi: {
    badge: "Samedi 6 février",
    summary:
      "Pique-nique, jeux (Jeu de Dame, jeux de cartes, Ludo, Baby-foot), compétitions inter-filières et prestations culturelles.",
    badgeVariant: "neutral",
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

      {/* 1. Hero éditorial épuré style Vonics */}
      <section className="relative isolate z-0 overflow-x-clip bg-[var(--bg)] pt-8 pb-12 sm:pt-14 sm:pb-20">
        {/* Visuel ENSBBA + dégradé doux uniquement en affichage mobile (avec parallaxe au défilement) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden md:hidden"
        >
          <ScrollParallax offsetY={42} scaleEnd={1.07} className="absolute inset-0">
            <Image
              src="/images/hero-ensbba-mobile.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-[50%_22%] opacity-40"
            />
          </ScrollParallax>
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(246,247,244,0.88) 0%, rgba(246,247,244,0.66) 36%, rgba(246,247,244,0.92) 78%, #F6F7F4 100%)",
            }}
          />
        </div>

        {/* Halo menthe doux animé à l'arrière de la scène laboratoire */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <ScrollParallax offsetY={28} scaleEnd={1.05} className="mx-auto max-w-[1100px]">
            <div
              className="animate-jeb-float-slow h-[420px] w-full rounded-full opacity-55 blur-3xl"
              style={{
                background:
                  "radial-gradient(circle at 75% 35%, rgba(166,236,193,0.55) 0%, rgba(228,252,86,0.2) 45%, transparent 72%)",
              }}
            />
          </ScrollParallax>
        </div>

        <div className="container-jeb grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-jeb-rise min-w-0 space-y-6 lg:col-span-7">
            <div className="animate-jeb-rise inline-flex flex-wrap items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border)] bg-[var(--bg-elevated)] py-1.5 pr-3.5 pl-2 shadow-[var(--shadow-sm)]">
              <span className="rounded-[var(--radius-pill)] bg-[#E4FC56] px-2.5 py-0.5 text-[11px] font-extrabold text-[#121512]">
                1ʳᵉ ÉDITION
              </span>
              <span className="text-[11px] font-bold tracking-[0.04em] text-[var(--text)] uppercase sm:text-xs">
                5 &amp; 6 février 2027 · Dassa-Zoumè
              </span>
            </div>

            <h1
              className="animate-jeb-rise jeb-delay-1 text-[clamp(2.15rem,5.4vw,4.65rem)] leading-[1.03] font-extrabold tracking-[-0.035em] text-[var(--text)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Journée des Étudiants{" "}
              <span className="relative mt-2 inline-block max-w-full px-3.5 py-0.5 text-[clamp(1.6rem,5.1vw,3.85rem)] text-[#121512] sm:px-4">
                <span
                  aria-hidden="true"
                  className="animate-jeb-ac-wave pointer-events-none absolute inset-0 rounded-[var(--radius-lg)] bg-[#E4FC56] shadow-[var(--shadow-sm)]"
                />
                <span className="relative z-10">Biotechnologues</span>
              </span>
            </h1>

            <p
              className="animate-jeb-rise jeb-delay-2 text-[length:var(--text-2xl)] font-semibold text-[var(--secondary)] sm:text-[length:var(--text-3xl)]"
              style={{ fontFamily: "var(--font-script)" }}
            >
              Ensemble pour la science et l&apos;excellence
            </p>

            <p className="animate-jeb-rise jeb-delay-2 max-w-xl text-[length:var(--text-base)] leading-relaxed text-[var(--text-muted)] sm:text-[length:var(--text-lg)]">
              Deux jours pour apprendre, partager, célébrer l&apos;excellence et faire corps :
              conférence, concours scientifiques, distinctions, pique-nique et culture à
              l&apos;ENSBBA.
            </p>

            <div className="animate-jeb-rise jeb-delay-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[length:var(--text-sm)] font-semibold text-[var(--text)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[var(--secondary)]" aria-hidden="true" />
                ENSBBA · Centre universitaire de Dassa-Zoumè
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <Calendar className="h-4 w-4 text-[var(--text)]" aria-hidden="true" />
                Dès 09h00
              </span>
            </div>

            <div className="animate-jeb-rise jeb-delay-3">
              <Countdown startsAtIso={data.settings.startsAt} endsAtIso={data.settings.endsAt} />
            </div>

            <div className="animate-jeb-rise jeb-delay-4 flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/billetterie" variant="primary" size="lg">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Prendre mon pass
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/j-y-serai" variant="secondary" size="lg">
                <Camera className="h-4 w-4" aria-hidden="true" />
                J&apos;y serai · Bientôt
              </ButtonLink>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <ScrollParallax offsetY={-12} scaleEnd={0.99}>
              <div className="animate-jeb-stage-rtl">
                <HeroBiotechStage filieres={data.filieres} />
              </div>
            </ScrollParallax>
          </div>
        </div>
      </section>

      {/* 2. Bandeau identité institutionnelle (glisse en douceur sur le Hero) */}
      <section
        aria-label="Organisateurs et devise"
        className="relative z-10 -mt-3 rounded-t-[20px] border-y border-[var(--border)] bg-[var(--bg-elevated)] py-6 shadow-[0_-10px_28px_-18px_rgba(18,21,18,0.1)] sm:-mt-4 sm:rounded-t-[28px]"
      >
        <div className="container-jeb flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2.5">
            <InstitutionalLogoPlaceholder org="ENSBBA" tone="light" />
            <InstitutionalLogoPlaceholder org="BSFE" tone="light" />
            <InstitutionalLogoPlaceholder org="UNSTIM" tone="light" />
          </div>
          <p
            className="text-[length:var(--text-xl)] font-semibold text-[var(--secondary)]"
            style={{ fontFamily: "var(--font-script)" }}
          >
            « Ensemble pour la science et l&apos;excellence »
          </p>
        </div>
      </section>

      {/* 3. 01 À propos + Jauges interactives Vonics */}
      <section
        id="a-propos"
        className="relative z-[12] overflow-x-clip bg-[var(--bg)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.1)] sm:py-24"
      >
        <div className="container-jeb">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <Reveal variant="left" className="min-w-0 space-y-6 lg:col-span-6">
              <SectionHeader
                number={secAbout}
                eyebrow="Vision JEB"
                title="Une première, faite pour devenir une tradition"
                subtitle="La JEB est la première grande journée qui réunit toutes les filières de l'ENSBBA autour de la science, de l'excellence et de la fraternité. Étudiants, enseignants, professionnels et habitants de Dassa-Zoumè : tout le monde est invité."
              />

              <div className="grid gap-3.5 sm:grid-cols-2">
                {[
                  {
                    icon: FlaskConical,
                    title: "Valoriser nos filières",
                    desc: "Mettre en lumière le savoir-faire des cinq filières biotechnologiques et bioscientifiques.",
                  },
                  {
                    icon: BookOpen,
                    title: "Partager le savoir",
                    desc: "Conférence, panel et présentations accessibles aux étudiants comme au grand public.",
                  },
                  {
                    icon: Award,
                    title: "Récompenser l'excellence",
                    desc: "Cérémonie de distinction des meilleurs étudiants et concours scientifiques.",
                  },
                  {
                    icon: Trophy,
                    title: "Faire corps",
                    desc: "Grand Championnat Inter-Filières de Football (Pelouse de Vèdji), pique-nique, jeux (Dame, cartes, Ludo, Baby-foot) et prestations culturelles.",
                  },
                ].map((goal) => {
                  const Icon = goal.icon;
                  return (
                    <Card key={goal.title} interactive className="space-y-2.5 p-5">
                      <div
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--jeb-mint-100)] text-[#121512]"
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4 text-[#157A42]" />
                      </div>
                      <h3 className="text-[length:var(--text-base)] font-bold text-[var(--text)]">
                        {goal.title}
                      </h3>
                      <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text-muted)]">
                        {goal.desc}
                      </p>
                    </Card>
                  );
                })}
              </div>

              <Card className="bg-[var(--bg-subtle)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                    Mot du comité d&apos;organisation
                  </span>
                  <Badge variant="green">BSFE ENSBBA</Badge>
                </div>
                <blockquote className="mt-2.5 text-[length:var(--text-sm)] leading-relaxed font-medium text-[var(--text)] italic">
                  « La JEB est le rendez-vous où nos cinq filières s&apos;unissent pour faire
                  briller la science, l&apos;innovation et la fraternité à l&apos;ENSBBA. »
                </blockquote>
              </Card>
            </Reveal>

            <Reveal variant="right" delayMs={100} className="min-w-0 lg:col-span-6">
              <FiliereImpactBars expectedParticipants={data.settings.expectedParticipants} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. 02 Programme */}
      <section
        id="programme"
        className="relative z-[14] overflow-x-clip rounded-t-[24px] border-y border-[var(--border)] bg-[var(--bg-elevated)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb space-y-10">
          <Reveal variant="curtain">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                number={secProgram}
                eyebrow="Calendrier"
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
            {data.days.map((day, dayIdx) => {
              const meta = DAY_CARD_META[day.slug] ?? {
                badge: day.label,
                summary: "",
                badgeVariant: "neutral" as const,
              };
              const dayItems = data.programItems.filter((item) => item.daySlug === day.slug);

              return (
                <Reveal key={day.slug} delayMs={dayIdx * 130} variant="deck">
                  <Card
                    interactive
                    className={`flex h-full flex-col gap-3.5 ${
                      day.slug === "vendredi" ? "bg-vonics-mint-soft border-[var(--secondary)]" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={meta.badgeVariant}>{meta.badge}</Badge>
                    </div>
                    <h3
                      className="text-[length:var(--text-xl)] font-bold text-[#121512]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {day.label}
                    </h3>
                    <p className="text-[length:var(--text-sm)] leading-relaxed text-[#121512]/80">
                      {meta.summary}
                    </p>
                    {dayItems.length > 0 && (
                      <ul className="mt-auto space-y-2 border-t border-[rgba(18,21,18,0.1)] pt-3.5 text-[length:var(--text-xs)] font-semibold text-[#121512]">
                        {dayItems.slice(0, 4).map((item) => (
                          <li key={item.id} className="flex items-start justify-between gap-2">
                            <span>• {item.title}</span>
                            <span className="shrink-0 rounded-[var(--radius-pill)] bg-[rgba(255,255,255,0.8)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-muted)]">
                              {item.isTimeConfirmed
                                ? item.timeLabel
                                : day.slug === "pre-jeb"
                                  ? "Janvier · Vèdji"
                                  : "À venir"}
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

      {/* 5. 03 J'y serai — Accordéon vert menthe interactif + aperçu affiche */}
      <section
        id="j-y-serai"
        className="relative z-[16] overflow-x-clip rounded-t-[24px] bg-[var(--bg)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <Reveal variant="left" className="min-w-0 space-y-6 lg:col-span-7">
              <SectionHeader
                number={secJys}
                eyebrow="Notre parcours"
                title="Montre que tu y seras"
                subtitle="Trois étapes simples : découvre l'espace J'y serai (bientôt disponible), commande ton pass sur WhatsApp et retire ton tee-shirt au campus."
              />

              <JySeraiModelAccordion />
            </Reveal>

            <Reveal variant="right" delayMs={110} className="min-w-0 lg:col-span-5">
              <Card className="space-y-4 border-dashed p-6 sm:p-8">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--jeb-amber-100,rgba(245,184,61,0.18))] text-[var(--jeb-amber-700,#9A6700)]">
                  <Clock className="h-6 w-6" aria-hidden="true" />
                </div>
                <Badge variant="amber">À venir · Prochainement</Badge>
                <h3
                  className="text-[length:var(--text-2xl)] font-extrabold tracking-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  J&apos;y serai — Bientôt disponible
                </h3>
                <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--text-muted)]">
                  Cette section arrive très bientôt. Reste connecté !
                </p>
                <div className="pt-1">
                  <ButtonLink href="/billetterie" variant="primary" size="md">
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    Prendre mon pass (2 500 F)
                  </ButtonLink>
                </div>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. 04 Billetterie — Comparatif épuré clair + Pack JEB menthe émeraude */}
      <section
        id="billetterie"
        className="relative z-[18] overflow-x-clip rounded-t-[24px] border-y border-[var(--border)] bg-[var(--bg-elevated)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb space-y-10">
          <Reveal variant="curtain">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                number={secTickets}
                eyebrow="Pass & Tee-shirt"
                title="Prends ton pass, enfile le tee-shirt"
                subtitle="Tarif unique définitif : 2 500 F CFA (tee-shirt officiel JEB + restauration sur les deux jours). Commande directe sur WhatsApp, sans paiement en ligne."
              />
              <ButtonLink href="/billetterie" variant="primary" size="md">
                Configurer ma commande
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </Reveal>

          <div
            className={`grid gap-5 ${
              data.products.length === 1 ? "mx-auto max-w-md" : "md:grid-cols-3"
            }`}
          >
            {data.products.map((product, prodIdx) => {
              const isPack = product.kind === "pack";
              const waMessage = `Bonjour l'équipe JEB 2027, je souhaite réserver : ${product.name} (${formatFcfa(product.priceFcfa)}).`;

              return (
                <Reveal key={product.sku} delayMs={prodIdx * 130} variant="deck">
                  <Card
                    interactive
                    className={`flex h-full flex-col justify-between gap-5 ${
                      isPack
                        ? "bg-vonics-mint border-[var(--secondary)] shadow-[var(--shadow-md)]"
                        : ""
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge variant={isPack ? "amber" : "neutral"}>
                          {isPack
                            ? "Tarif unique définitif"
                            : product.kind === "tshirt"
                              ? "Tee-shirt"
                              : "Pass"}
                        </Badge>
                        {product.tbc && <Badge variant="neutral">À confirmer</Badge>}
                      </div>

                      <h3
                        className="text-[length:var(--text-xl)] font-bold text-[#121512]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {product.name}
                      </h3>
                      <p className="text-[length:var(--text-sm)] leading-relaxed text-[#121512]/80">
                        {product.description}
                      </p>

                      {product.variants.length > 0 && (
                        <p className="text-xs font-semibold text-[#121512]/75">
                          Tailles disponibles : {product.variants.join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3.5 border-t border-[rgba(18,21,18,0.12)] pt-4">
                      <p
                        className="text-[length:var(--text-3xl)] font-extrabold tracking-tight text-[#121512] tabular-nums"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {formatFcfa(product.priceFcfa)}
                      </p>
                      <ButtonLink
                        href={buildWhatsAppUrl(data.settings.whatsappPrimary, waMessage)}
                        variant={isPack ? "primary" : "whatsapp"}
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

          <TshirtPreviewCard variant="showcase" />

          {/* Règle d'étape Vonics en pied de billetterie */}
          <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                className="text-[length:var(--text-lg)] font-bold text-[var(--text)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Du clic au billet
              </h3>
              <Badge variant="amber">100 % WhatsApp · 0 F de frais en ligne</Badge>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                { n: "1", text: "Choisis ta taille et la quantité (2 500 F CFA)" },
                { n: "2", text: "Confirme ta commande sur WhatsApp auprès du BSFE" },
                { n: "3", text: "Valide avec le comité et retire ton pass ou tee-shirt" },
              ].map((step) => (
                <div
                  key={step.n}
                  className="flex items-start gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#121512] text-xs font-extrabold text-[#E4FC56]">
                    {step.n}
                  </span>
                  <p className="text-[length:var(--text-sm)] font-medium text-[var(--text)]">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-[var(--border)] pt-4 text-xs font-semibold text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                Prix affichés en F CFA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                Billet nominatif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--secondary)]" aria-hidden="true" />
                Retrait au campus ENSBBA ou livraison à Dassa-Zoumè
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. 05 Filières */}
      <section
        id="filieres"
        className="relative z-[20] overflow-x-clip rounded-t-[24px] bg-[var(--bg)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb">
          <Reveal variant="right">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <SectionHeader
                number={secFilieres}
                eyebrow="ENSBBA"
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
            {data.filieres.map((filiere, filIdx) => (
              <Reveal
                key={filiere.code}
                delayMs={filIdx * 70}
                variant={filIdx % 2 === 0 ? "left" : "right"}
              >
                <Card
                  interactive
                  className="flex h-full flex-col justify-between gap-4 border-[var(--border)] bg-[var(--bg-elevated)] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center rounded-[var(--radius-pill)] px-3 py-1 text-xs font-extrabold tracking-wide"
                        style={{
                          backgroundColor: filiere.accent,
                          color: filiere.useDarkText ? "#121512" : "#FFFFFF",
                        }}
                      >
                        {filiere.code}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: filiere.accent }}
                        aria-hidden="true"
                      />
                    </div>
                    <h3
                      className="mt-4 text-[length:var(--text-base)] leading-snug font-bold text-[var(--text)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {filiere.name}
                    </h3>
                  </div>
                  <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text-muted)]">
                    {filiere.shortDesc}
                  </p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. 06 Partenaires + Affiche officielle Appel aux Sponsors */}
      <section
        id="partenaires"
        className="relative z-[22] overflow-x-clip rounded-t-[24px] border-y border-[var(--border)] bg-[var(--bg-elevated)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb space-y-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal variant="left" className="min-w-0 space-y-5 lg:col-span-7">
              <SectionHeader
                number={secPartners}
                eyebrow="Sponsoring"
                title="Devenez partenaire de la 1ʳᵉ JEB"
                subtitle="+700 participants attendus : étudiants, enseignants, professionnels et habitants des Collines. Soutenez la science et la jeunesse en vous associant à l'événement."
              />

              <p className="text-[length:var(--text-sm)] text-[var(--text-muted)]">
                Soutenez la jeunesse scientifique de l&apos;ENSBBA Dassa-Zoumè. Le dossier de
                sponsoring PDF est accessible sur demande via nos numéros WhatsApp officiels.
              </p>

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
            </Reveal>

            <Reveal variant="right" delayMs={100} className="min-w-0 lg:col-span-5">
              <Card className="mx-auto max-w-sm overflow-hidden border-[var(--border)] bg-[var(--bg)] p-3 shadow-[var(--shadow-md)]">
                <div className="relative aspect-[9/10] w-full overflow-hidden rounded-[var(--radius-md)] bg-[#FFFFFF]">
                  <Image
                    src="/images/flyer-sponsors-jeb.jpg"
                    alt="Affiche officielle Appel aux Sponsors & Partenaires — Journée des Étudiants Biotechnologues (1ʳᵉ édition, ENSBBA Dassa-Zoumè, 5–6 février 2027)"
                    fill
                    sizes="(max-width: 1024px) 92vw, 380px"
                    className="object-contain transition-transform duration-500 ease-[var(--ease-out)] hover:scale-[1.02]"
                  />
                </div>
                <p className="mt-2.5 text-center text-xs font-bold text-[var(--text-muted)]">
                  Affiche officielle · Appel aux Sponsors &amp; Partenaires
                </p>
              </Card>
            </Reveal>
          </div>

          <Reveal variant="up">
            <Card className="bg-[var(--bg)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[length:var(--text-base)] font-bold text-[var(--text)]">
                  Partenaires de la 1ʳᵉ édition
                </h3>
                <span className="text-xs font-semibold text-[var(--secondary)]">
                  Dossier sponsoring PDF via nos numéros WhatsApp
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {[
                  {
                    src: "/brand/oeil-unstim.jpg",
                    alt: "Logo L'Œil de l'UNSTIM",
                    name: "L'Œil de l'UNSTIM",
                    role: "Partenaire médiatique",
                  },
                  {
                    src: "/brand/club-rfi.jpg",
                    alt: "Logo Club RFI Dassa-Zoumè / FEUNSTIM",
                    name: "Club RFI D-Z / FEUNSTIM",
                    role: "Partenaire médiatique",
                  },
                  {
                    src: "/images/partenaire-dr-adje-bienvenue.jpg",
                    alt: "Affiche Dr ADJE Bienvenue · ABC Grower",
                    name: "Dr ADJE Bienvenue · ABC Grower",
                    role: "Partenaire d'organisation",
                  },
                  {
                    src: "/images/partenaire-eternel-encre.jpg",
                    alt: "Affiche Éternel Encre",
                    name: "Éternel Encre",
                    role: "Partenaire de prestation · Slam",
                  },
                  {
                    src: "/images/partenaire-shakespeares-corner.jpg",
                    alt: "Affiche Shakespeare's Corner",
                    name: "Shakespeare's Corner",
                    role: "Partenaire · Talk Your Style",
                  },
                  {
                    src: "/images/partenaire-rotaract-hills.jpg",
                    alt: "Affiche Club Rotaract Hills fraternity",
                    name: "Club Rotaract Hills fraternity",
                    role: "Partenaire",
                  },
                ].map((partner) => (
                  <div
                    key={partner.name}
                    className="flex min-h-[72px] items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[#FFFFFF] px-3.5 py-2.5"
                  >
                    <Image
                      src={partner.src}
                      alt={partner.alt}
                      width={44}
                      height={44}
                      className="h-11 w-11 shrink-0 rounded object-contain"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#121512]">{partner.name}</p>
                      <p className="text-[11px] font-medium text-[#526056]">{partner.role}</p>
                    </div>
                  </div>
                ))}
                {data.partners.map((partner) => (
                  <div
                    key={partner.id}
                    className="flex min-h-[72px] items-center justify-center rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-2 text-center text-sm font-bold text-[var(--text)]"
                  >
                    {partner.name}
                  </div>
                ))}
              </div>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* 9. 07 Infos pratiques & FAQ */}
      <section
        id="infos-faq"
        className="relative z-[24] overflow-x-clip rounded-t-[24px] bg-[var(--bg)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-24"
      >
        <div className="container-jeb">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal variant="left" className="min-w-0 space-y-6 lg:col-span-5">
              <SectionHeader
                number={secInfosFaq}
                eyebrow="FAQ & Accès"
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
                    icon: Utensils,
                    label: "Restauration",
                    value: "Restauration vendredi offerte ; pique-nique samedi par filière/promotion",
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
                      className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg-elevated)] p-4 shadow-[var(--shadow-sm)]"
                    >
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--jeb-mint-100)] text-[var(--secondary)]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold tracking-wide text-[var(--text-muted)] uppercase">
                          {info.label}
                        </p>
                        <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text)]">
                          {info.value}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ButtonLink href="/infos-pratiques" variant="secondary" size="md">
                Toutes les infos pratiques
              </ButtonLink>
            </Reveal>

            <Reveal variant="right" delayMs={100} className="min-w-0 space-y-4 lg:col-span-7">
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* 10. 08 Contact */}
      <section
        id="contact"
        className="relative z-[26] overflow-x-clip rounded-t-[24px] border-y border-[var(--border)] bg-[var(--bg-elevated)] py-16 shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.12)] sm:rounded-t-[32px] sm:py-20"
      >
        <div className="container-jeb">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal variant="left" className="min-w-0 space-y-3 lg:col-span-6">
              <SectionHeader
                number={secContact}
                eyebrow="Assistance"
                title="Une question ? On te répond vite sur WhatsApp."
                subtitle="Contacte directement l'équipe d'organisation ou laisse un message via la page Contact."
              />
            </Reveal>
            <Reveal
              variant="right"
              delayMs={90}
              className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-6 lg:justify-end"
            >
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
            </Reveal>
          </div>
        </div>
      </section>

      {/* 11. Clôture */}
      <section className="relative z-[28] rounded-t-[24px] bg-[var(--bg)] py-16 text-center shadow-[0_-18px_44px_-24px_rgba(18,21,18,0.1)] sm:rounded-t-[32px] sm:py-20">
        <div className="container-jeb">
          <Reveal>
            <div className="bg-vonics-mint-soft mx-auto max-w-2xl space-y-6 rounded-[var(--radius-xl)] border border-[var(--secondary)] p-8 shadow-[var(--shadow-md)] sm:p-12">
              <ClotureTypewriter />
              <p className="text-[length:var(--text-base)] font-medium text-[#121512]/80">
                Rendez-vous les 5 &amp; 6 février 2027 à l&apos;ENSBBA de Dassa-Zoumè.
              </p>
              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink href="/billetterie" variant="primary" size="lg">
                  Prendre mon pass
                </ButtonLink>
                <ButtonLink href="/j-y-serai" variant="secondary" size="lg">
                  J&apos;y serai · Bientôt
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
