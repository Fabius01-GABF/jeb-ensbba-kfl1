export type PosterTemplate = "royal" | "science" | "nuit" | "filiere";
export type PosterFormat = "square" | "story";
export type PosterStatus = "etudiant" | "enseignant" | "ancien" | "invite" | "partenaire";
export type FiliereCode = "BM" | "BP" | "GBA" | "GBB" | "DN" | "Autre";
export type PromoCode = "L1" | "L2" | "L3" | "M1" | "M2" | "Ing1" | "Ing2" | "Ing3" | "Autre";

export interface CropState {
  zoom: number;
  offsetX: number;
  offsetY: number;
  mirror: boolean;
}

export interface PosterConfig {
  firstName: string;
  lastName: string;
  filiere: FiliereCode;
  promo: PromoCode;
  status: PosterStatus;
  template: PosterTemplate;
  format: PosterFormat;
}

export const DEFAULT_CROP: CropState = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  mirror: false,
};

export const DEFAULT_POSTER_CONFIG: PosterConfig = {
  firstName: "",
  lastName: "",
  filiere: "BM",
  promo: "L2",
  status: "etudiant",
  template: "royal",
  format: "square",
};

export const FORMAT_DIMENSIONS: Record<
  PosterFormat,
  { width: number; height: number; label: string }
> = {
  square: { width: 1080, height: 1080, label: "Carré (1080×1080)" },
  story: { width: 1080, height: 1920, label: "Story (1080×1920)" },
};

export const TEMPLATE_OPTIONS: Array<{ id: PosterTemplate; label: string }> = [
  { id: "royal", label: "Royal" },
  { id: "science", label: "Science" },
  { id: "nuit", label: "Nuit" },
  { id: "filiere", label: "Filière" },
];

export const FILIERE_META: Record<
  FiliereCode,
  { label: string; accent: string; darkText: boolean }
> = {
  BM: { label: "BM — Biotechnologie Médicale", accent: "#D42B2B", darkText: false },
  BP: { label: "BP — Biotechnologie Pharmaceutique", accent: "#7B3FE4", darkText: false },
  GBA: { label: "GBA — Génétique, Biotech & Applications", accent: "#1B3FB8", darkText: false },
  GBB: { label: "GBB — Génie Biologique & Bioprocédés", accent: "#E07B12", darkText: true },
  DN: { label: "DN — Diététique et Nutrition", accent: "#1F7A3A", darkText: false },
  Autre: { label: "Autre filière / invité", accent: "#1B3FB8", darkText: false },
};

export const PROMO_OPTIONS: Array<{ value: PromoCode; label: string }> = [
  { value: "L1", label: "Licence 1 (L1)" },
  { value: "L2", label: "Licence 2 (L2)" },
  { value: "L3", label: "Licence 3 (L3)" },
  { value: "M1", label: "Master 1 (M1)" },
  { value: "M2", label: "Master 2 (M2)" },
  { value: "Ing1", label: "Ingénieur 1" },
  { value: "Ing2", label: "Ingénieur 2" },
  { value: "Ing3", label: "Ingénieur 3" },
  { value: "Autre", label: "Autre" },
];

export const STATUS_META: Record<PosterStatus, { label: string; headline: string }> = {
  etudiant: { label: "Étudiant·e", headline: "J'y serai !" },
  enseignant: { label: "Enseignant·e", headline: "Je serai parmi vous" },
  ancien: { label: "Ancien·ne", headline: "Je reviens à l'ENSBBA" },
  invite: { label: "Invité·e", headline: "Je suis invité·e" },
  partenaire: { label: "Partenaire", headline: "Je soutiens la JEB" },
};
