import { createClient } from "@supabase/supabase-js";
import seedData from "@/technical/seed.json";

export interface EventDayView {
  slug: string;
  label: string;
  date: string | null;
  kind: "pre" | "science" | "cohesion";
  sort: number;
}

export interface ProgramItemView {
  id: string;
  daySlug: string;
  title: string;
  type: string;
  description: string;
  timeLabel: string;
  location: string | null;
  isTimeConfirmed: boolean;
}

export interface FiliereView {
  code: string;
  name: string;
  shortDesc: string;
  accent: string;
  useDarkText: boolean;
}

export interface ProductView {
  sku: string;
  kind: "pack" | "pass" | "tshirt";
  name: string;
  priceFcfa: number;
  tbc: boolean;
  variants: string[];
  description: string;
}

export interface FaqItemView {
  id: number;
  question: string;
  answer: string;
  category: string;
}

export interface PartnerView {
  id: string;
  name: string;
  tier: string | null;
  logoUrl: string | null;
  website: string | null;
}

export interface HomeContentData {
  settings: {
    startsAt: string;
    endsAt: string;
    venue: string;
    expectedParticipants: number;
    whatsappPrimary: string;
    whatsappSecondary: string;
  };
  days: EventDayView[];
  programItems: ProgramItemView[];
  filieres: FiliereView[];
  products: ProductView[];
  faqItems: FaqItemView[];
  partners: PartnerView[];
  source: "supabase" | "seed";
}

const FILIERE_DESCRIPTIONS: Record<string, string> = {
  BM: "Du laboratoire au lit du patient : diagnostic, santé, innovation médicale.",
  BP: "Médicaments, vaccins, qualité : la science des soins de demain.",
  GBA: "Gènes, cellules, applications : décoder le vivant pour agir.",
  GBB: "Transformer le vivant à l'échelle industrielle.",
  DN: "Bien manger, bien vivre : la nutrition au service de la santé.",
};

const PRODUCT_PUBLIC_DESCRIPTIONS: Record<string, string> = {
  "PACK-JEB": "Accès aux deux jours, restauration et tee-shirt officiel JEB.",
  "PASS-JEB": "Accès aux deux jours et restauration, sans tee-shirt.",
  "TSHIRT-JEB": "Tee-shirt officiel JEB seul, disponible de S à XXL.",
};

const FALLBACK_FAQ: FaqItemView[] = [
  {
    id: 1,
    question: "C'est quoi la JEB ?",
    answer:
      "La Journée des Étudiants Biotechnologues, organisée par le BSFE de l'ENSBBA : deux jours de science, d'excellence, de culture et de cohésion.",
    category: "Général",
  },
  {
    id: 2,
    question: "Quand et où se déroule l'événement ?",
    answer:
      "Les 5 et 6 février 2027, à l'ENSBBA, Centre universitaire de Dassa-Zoumè, à partir de 09h00.",
    category: "Général",
  },
  {
    id: 3,
    question: "Comment prendre mon pass ou commander un tee-shirt ?",
    answer:
      "Choisis ton pack ou ton tee-shirt puis envoie ta commande pré-remplie par message WhatsApp vers les numéros officiels affichés sur le site.",
    category: "Billetterie",
  },
  {
    id: 4,
    question: "Ma photo « J'y serai » est-elle envoyée sur internet ?",
    answer:
      "Non. Le générateur fonctionne entièrement sur ton téléphone ou navigateur : ta photo n'est jamais envoyée vers un serveur.",
    category: "Confidentialité",
  },
];

const FULL_FALLBACK_FAQ: FaqItemView[] = [
  ...FALLBACK_FAQ,
  {
    id: 5,
    question: "Combien ça coûte ?",
    answer:
      "Les tarifs indicatifs sont affichés sur la page Billetterie avec la mention « À confirmer » tant que la grille finale n'est pas arrêtée.",
    category: "Billetterie",
  },
  {
    id: 6,
    question: "Que comprend le pass ?",
    answer:
      "L'accès aux deux jours et la restauration (à confirmer) ; le Pack inclut aussi le tee-shirt officiel.",
    category: "Billetterie",
  },
  {
    id: 7,
    question: "Comment payer ?",
    answer:
      "Toutes les commandes sont confirmées et réglées par message WhatsApp auprès des numéros officiels affichés sur le site.",
    category: "Billetterie",
  },
  {
    id: 8,
    question: "J'ai payé mais je n'ai pas encore mon billet.",
    answer:
      "Écris-nous directement sur WhatsApp avec ta référence de commande (JEB-27-XXXXX) pour vérification rapide.",
    category: "Billetterie",
  },
  {
    id: 9,
    question: "Comment retirer mon tee-shirt ?",
    answer: "À l'accueil le jour J, en présentant ton QR ou ta référence validée.",
    category: "Billetterie",
  },
  {
    id: 10,
    question: "Puis-je commander pour un groupe ou une filière ?",
    answer:
      "Oui : tu peux passer une commande multiple (jusqu'à 10 par formulaire) ou nous contacter sur WhatsApp pour un groupe.",
    category: "Billetterie",
  },
  {
    id: 11,
    question: "Je veux être partenaire ou sponsor.",
    answer:
      "Rends-toi sur la page Partenaires pour envoyer une proposition via le formulaire ou écrire sur WhatsApp.",
    category: "Partenariat",
  },
  {
    id: 12,
    question: "Quel est le programme ?",
    answer:
      "Consulte la page Programme : les activités connues y figurent et les horaires précis seront publiés dès validation.",
    category: "Programme",
  },
  {
    id: 13,
    question: "Je veux participer au tournoi de football ou aux concours.",
    answer:
      "Les modalités seront annoncées prochainement ; contacte la commission concernée via WhatsApp ou la page Contact.",
    category: "Programme",
  },
  {
    id: 14,
    question: "Y a-t-il un remboursement ?",
    answer: "Non, sauf annulation de l'événement (conditions à confirmer).",
    category: "Billetterie",
  },
  {
    id: 15,
    question: "Quels sont les horaires et l'adresse exacte ?",
    answer:
      "Vendredi 5 et samedi 6 février 2027 à partir de 09h00, à l'ENSBBA (Centre universitaire de Dassa-Zoumè).",
    category: "Général",
  },
];

export interface TeamMemberView {
  id: string;
  fullName: string;
  role: string | null;
  commission: string | null;
}

export async function getAllFaqItems(): Promise<FaqItemView[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return FULL_FALLBACK_FAQ;

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase
      .from("faq_items")
      .select("id, question, answer, category, sort")
      .eq("published", true)
      .order("sort");

    if (data && data.length > 0) {
      return data.map((q) => ({
        id: q.id,
        question: q.question,
        answer: q.answer,
        category: q.category ?? "Général",
      }));
    }
  } catch {
    // Repli seed
  }
  return FULL_FALLBACK_FAQ;
}

export async function getConsentedTeamMembers(): Promise<TeamMemberView[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) return [];

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase
      .from("team_members")
      .select("id, full_name, role, commission, sort")
      .eq("consent", true)
      .order("sort");

    return (data ?? []).map((m) => ({
      id: m.id,
      fullName: m.full_name,
      role: m.role,
      commission: m.commission,
    }));
  } catch {
    return [];
  }
}

function getSeedFallback(): HomeContentData {
  const days: EventDayView[] = seedData.event_days.map((d) => ({
    slug: d.slug,
    label: d.label,
    date: d.date,
    kind: d.kind as EventDayView["kind"],
    sort: d.sort,
  }));

  const programItems: ProgramItemView[] = seedData.program_items.map((item, index) => ({
    id: `seed-prog-${index}`,
    daySlug: item.day,
    title: item.title,
    type: item.type,
    description: item.description,
    timeLabel: "Horaire à confirmer",
    location: null,
    isTimeConfirmed: false,
  }));

  const filieres: FiliereView[] = seedData.filieres.map((f) => ({
    code: f.code,
    name: f.name,
    shortDesc: FILIERE_DESCRIPTIONS[f.code] ?? "",
    accent: f.accent,
    useDarkText: f.code === "GBB",
  }));

  const products: ProductView[] = seedData.products.map((p) => ({
    sku: p.sku,
    kind: p.kind as ProductView["kind"],
    name: p.name,
    priceFcfa: p.price_fcfa,
    tbc: Boolean(p.tbc),
    variants: "variants" in p && Array.isArray(p.variants) ? p.variants : [],
    description: PRODUCT_PUBLIC_DESCRIPTIONS[p.sku] ?? p.description,
  }));

  return {
    settings: {
      startsAt: seedData.settings.starts_at,
      endsAt: seedData.settings.ends_at,
      venue: seedData.settings.venue,
      expectedParticipants: seedData.settings.expected_participants,
      whatsappPrimary: seedData.settings.whatsapp_primary,
      whatsappSecondary: seedData.settings.whatsapp_secondary,
    },
    days,
    programItems,
    filieres,
    products,
    faqItems: FALLBACK_FAQ,
    partners: [],
    source: "seed",
  };
}

function formatSqlTime(time: string | null): string {
  if (!time) return "Horaire à confirmer";
  const parts = time.split(":");
  if (parts.length >= 2) {
    return `${parts[0]}h${parts[1]}`;
  }
  return time;
}

/**
 * Charge les données publiques de l'accueil depuis Supabase (lecture seule anon)
 * avec repli automatique et sûr sur `technical/seed.json` si la base n'est pas encore configurée.
 */
export async function getHomeContent(): Promise<HomeContentData> {
  const fallback = getSeedFallback();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return fallback;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [daysRes, programRes, filieresRes, productsRes, variantsRes, faqRes, partnersRes] =
      await Promise.all([
        supabase.from("event_days").select("id, slug, label, date, kind, sort").order("sort"),
        supabase
          .from("program_items")
          .select(
            "id, day_id, title, type, description, start_time, location, is_time_confirmed, sort",
          )
          .eq("published", true)
          .order("sort"),
        supabase.from("filieres").select("code, name, short_desc, accent, sort").order("sort"),
        supabase
          .from("products")
          .select("id, sku, kind, name, description, price_fcfa, sort")
          .eq("active", true)
          .order("sort"),
        supabase.from("product_variants").select("product_id, label"),
        supabase
          .from("faq_items")
          .select("id, question, answer, category, sort")
          .eq("published", true)
          .order("sort")
          .limit(4),
        supabase
          .from("partners")
          .select("id, name, tier, logo_url, website, sort")
          .eq("published", true)
          .order("sort"),
      ]);

    const dayById = new Map<number, string>();
    const days: EventDayView[] =
      daysRes.data && daysRes.data.length > 0
        ? daysRes.data.map((d) => {
            dayById.set(d.id, d.slug);
            return {
              slug: d.slug,
              label: d.label,
              date: d.date,
              kind: d.kind as EventDayView["kind"],
              sort: d.sort,
            };
          })
        : fallback.days;

    const programItems: ProgramItemView[] =
      programRes.data && programRes.data.length > 0
        ? programRes.data.map((item) => ({
            id: item.id,
            daySlug: (item.day_id ? dayById.get(item.day_id) : undefined) ?? "vendredi",
            title: item.title,
            type: item.type ?? "autre",
            description: item.description ?? "",
            timeLabel: item.is_time_confirmed
              ? formatSqlTime(item.start_time)
              : "Horaire à confirmer",
            location: item.location,
            isTimeConfirmed: Boolean(item.is_time_confirmed),
          }))
        : fallback.programItems;

    const filieres: FiliereView[] =
      filieresRes.data && filieresRes.data.length > 0
        ? filieresRes.data.map((f) => ({
            code: f.code,
            name: f.name,
            shortDesc: f.short_desc ?? FILIERE_DESCRIPTIONS[f.code] ?? "",
            accent: f.accent ?? "#1B3FB8",
            useDarkText: f.code === "GBB",
          }))
        : fallback.filieres;

    const variantsByProduct = new Map<string, string[]>();
    for (const v of variantsRes.data ?? []) {
      const list = variantsByProduct.get(v.product_id) ?? [];
      if (v.label !== "Standard") {
        list.push(v.label);
      }
      variantsByProduct.set(v.product_id, list);
    }

    const products: ProductView[] =
      productsRes.data && productsRes.data.length > 0
        ? productsRes.data.map((p) => ({
            sku: p.sku,
            kind: p.kind as ProductView["kind"],
            name: p.name,
            priceFcfa: p.price_fcfa,
            tbc: true,
            variants: variantsByProduct.get(p.id) ?? [],
            description: PRODUCT_PUBLIC_DESCRIPTIONS[p.sku] ?? p.description ?? "",
          }))
        : fallback.products;

    const faqItems: FaqItemView[] =
      faqRes.data && faqRes.data.length > 0
        ? faqRes.data.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer,
            category: q.category ?? "Général",
          }))
        : fallback.faqItems;

    const partners: PartnerView[] = (partnersRes.data ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      tier: p.tier,
      logoUrl: p.logo_url,
      website: p.website,
    }));

    return {
      settings: fallback.settings,
      days,
      programItems,
      filieres,
      products,
      faqItems,
      partners,
      source: "supabase",
    };
  } catch {
    return fallback;
  }
}
