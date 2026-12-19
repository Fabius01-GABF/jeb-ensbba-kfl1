import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

interface SeedFile {
  settings: Record<string, unknown>;
  event_days: Array<{
    slug: string;
    label: string;
    date: string | null;
    kind: "pre" | "science" | "cohesion";
    sort: number;
  }>;
  program_items: Array<{
    day: string;
    title: string;
    type:
      | "conference"
      | "presentation"
      | "concours"
      | "distinction"
      | "repas"
      | "jeux"
      | "culture"
      | "sport"
      | "autre";
    description: string;
  }>;
  filieres: Array<{
    code: string;
    name: string;
    accent: string;
  }>;
  products: Array<{
    sku: string;
    kind: "pass" | "tshirt" | "pack";
    name: string;
    price_fcfa: number;
    tbc?: boolean;
    variants?: string[];
    description: string;
  }>;
}

const FILIERE_DESCRIPTIONS: Record<string, string> = {
  BM: "Du laboratoire au lit du patient : diagnostic, santé, innovation médicale.",
  BP: "Médicaments, vaccins, qualité : la science des soins de demain.",
  GBA: "Gènes, cellules, applications : décoder le vivant pour agir.",
  GBB: "Transformer le vivant à l'échelle industrielle.",
  DN: "Bien manger, bien vivre : la nutrition au service de la santé.",
};

const FAQ_SEED: Array<{ question: string; answer: string; category: string; sort: number }> = [
  {
    question: "C'est quoi la JEB ?",
    answer:
      "La Journée des Étudiants Biotechnologues, organisée par le BSFE de l'ENSBBA : deux jours de science, d'excellence, de culture et de cohésion.",
    category: "Général",
    sort: 1,
  },
  {
    question: "Quand et où se déroule l'événement ?",
    answer:
      "Les 5 et 6 février 2027, à l'ENSBBA, Centre universitaire de Dassa-Zoumè, à partir de 09h00.",
    category: "Général",
    sort: 2,
  },
  {
    question: "Qui peut venir ?",
    answer:
      "Étudiants, enseignants, anciens, professionnels, artisans et toute personne intéressée par la science, la culture et la convivialité.",
    category: "Général",
    sort: 3,
  },
  {
    question: "Comment obtenir mon pass ?",
    answer:
      "Sur la page Billetterie : choisis ton pack ou pass, valide ta commande et confirme le règlement directement sur WhatsApp avec l'équipe BSFE.",
    category: "Billetterie",
    sort: 4,
  },
  {
    question: "Combien ça coûte ?",
    answer:
      "Les tarifs indicatifs sont affichés sur la page Billetterie avec la mention « À confirmer » tant que la grille finale n'est pas arrêtée.",
    category: "Billetterie",
    sort: 5,
  },
  {
    question: "Que comprend le pass ?",
    answer:
      "L'accès aux deux jours et la restauration (à confirmer) ; le Pack inclut aussi le tee-shirt officiel.",
    category: "Billetterie",
    sort: 6,
  },
  {
    question: "Comment payer ?",
    answer:
      "Toutes les commandes sont confirmées et réglées par message WhatsApp auprès des numéros officiels affichés sur le site.",
    category: "Billetterie",
    sort: 7,
  },
  {
    question: "J'ai payé mais je n'ai pas encore mon billet.",
    answer:
      "Rends-toi sur « Mes billets » avec ton téléphone et ta référence ; sinon écris-nous sur WhatsApp avec ta référence de commande.",
    category: "Billetterie",
    sort: 8,
  },
  {
    question: "Comment retirer mon tee-shirt ?",
    answer: "À l'accueil le jour J, en présentant ton billet QR ou ta référence validée.",
    category: "Billetterie",
    sort: 9,
  },
  {
    question: "Puis-je commander pour un groupe ou une filière ?",
    answer:
      "Oui : tu peux passer une commande multiple ou nous écrire directement sur WhatsApp pour coordonner un groupe.",
    category: "Billetterie",
    sort: 10,
  },
  {
    question: "Mes données et ma photo « J'y serai » sont-elles protégées ?",
    answer:
      "La photo de « J'y serai » reste uniquement sur ton appareil et n'est jamais envoyée au serveur. Pour les commandes, nous gardons seulement le strict nécessaire.",
    category: "Confidentialité",
    sort: 11,
  },
  {
    question: "Je veux être partenaire ou sponsor.",
    answer:
      "Rends-toi sur la page Partenaires pour envoyer une demande ou contacter directement le BSFE sur WhatsApp.",
    category: "Partenariat",
    sort: 12,
  },
  {
    question: "Quel est le programme détaillé ?",
    answer:
      "Consulte la page Programme : les activités connues y figurent et les horaires précis seront publiés dès validation.",
    category: "Programme",
    sort: 13,
  },
  {
    question: "Comment participer au tournoi de football ou aux concours ?",
    answer:
      "Les modalités seront annoncées prochainement ; tu peux déjà contacter l'équipe via WhatsApp ou la page Contact.",
    category: "Programme",
    sort: 14,
  },
  {
    question: "Y a-t-il un remboursement ?",
    answer: "Non, sauf annulation de l'événement (conditions à confirmer).",
    category: "Billetterie",
    sort: 15,
  },
];

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error(
      "Variables manquantes : NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définies dans .env.local.",
    );
    process.exit(1);
  }

  const seedPath = path.resolve(process.cwd(), "technical/seed.json");
  const raw = fs.readFileSync(seedPath, "utf8");
  const seed = JSON.parse(raw) as SeedFile;

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log("1/5 Injection des settings…");
  const settingsEntries = Object.entries(seed.settings).map(([key, value]) => ({
    key,
    value,
  }));
  const { error: settingsError } = await supabase
    .from("settings")
    .upsert(settingsEntries, { onConflict: "key" });
  if (settingsError) throw settingsError;

  console.log("2/5 Injection des journées (event_days) & programme…");
  const { error: daysError } = await supabase
    .from("event_days")
    .upsert(seed.event_days, { onConflict: "slug" });
  if (daysError) throw daysError;

  const { data: daysData, error: daysFetchError } = await supabase
    .from("event_days")
    .select("id, slug");
  if (daysFetchError) throw daysFetchError;

  const dayIdBySlug = new Map<string, number>();
  for (const row of daysData ?? []) {
    dayIdBySlug.set(row.slug, row.id);
  }

  const { count: existingProgramCount } = await supabase
    .from("program_items")
    .select("id", { count: "exact", head: true });

  if (!existingProgramCount) {
    const itemsToInsert = seed.program_items.map((item, idx) => ({
      day_id: dayIdBySlug.get(item.day) ?? null,
      title: item.title,
      description: item.description,
      type: item.type,
      is_time_confirmed: false,
      published: true,
      sort: idx + 1,
    }));
    const { error: progError } = await supabase.from("program_items").insert(itemsToInsert);
    if (progError) throw progError;
  }

  console.log("3/5 Injection des filières…");
  const filieresRows = seed.filieres.map((f, idx) => ({
    code: f.code,
    name: f.name,
    short_desc: FILIERE_DESCRIPTIONS[f.code] ?? null,
    accent: f.accent,
    sort: idx + 1,
  }));
  const { error: filieresError } = await supabase
    .from("filieres")
    .upsert(filieresRows, { onConflict: "code" });
  if (filieresError) throw filieresError;

  console.log("4/5 Injection des produits & variantes…");
  for (let i = 0; i < seed.products.length; i++) {
    const p = seed.products[i]!;
    const { data: upsertedProduct, error: prodError } = await supabase
      .from("products")
      .upsert(
        {
          sku: p.sku,
          kind: p.kind,
          name: p.name,
          description: p.description,
          price_fcfa: p.price_fcfa,
          days_mask: 3,
          active: true,
          sort: i + 1,
        },
        { onConflict: "sku" },
      )
      .select("id")
      .single();
    if (prodError) throw prodError;

    const variantLabels = p.variants && p.variants.length > 0 ? p.variants : ["Standard"];
    const { data: existingVariants } = await supabase
      .from("product_variants")
      .select("label")
      .eq("product_id", upsertedProduct.id);

    const existingLabels = new Set((existingVariants ?? []).map((v) => v.label));
    const missingVariants = variantLabels
      .filter((label) => !existingLabels.has(label))
      .map((label) => ({
        product_id: upsertedProduct.id,
        label,
        stock: null,
        reserved: 0,
      }));

    if (missingVariants.length > 0) {
      const { error: varError } = await supabase.from("product_variants").insert(missingVariants);
      if (varError) throw varError;
    }
  }

  console.log("5/5 Injection de la FAQ…");
  const { count: existingFaqCount } = await supabase
    .from("faq_items")
    .select("id", { count: "exact", head: true });
  if (!existingFaqCount) {
    const { error: faqError } = await supabase.from("faq_items").insert(
      FAQ_SEED.map((item) => ({
        ...item,
        published: true,
      })),
    );
    if (faqError) throw faqError;
  }

  console.log("Seed terminé avec succès.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
