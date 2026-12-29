export const SITE_CONFIG = {
  name: "JEB 2027",
  fullName: "Journée des Étudiants Biotechnologues",
  edition: "1ʳᵉ édition",
  theme: "Science et technologie au service de l'Homme",
  tagline: "Ensemble pour la science et l'excellence",
  datesLabel: "5 & 6 février 2027",
  startsAtIso: "2027-02-05T09:00:00+01:00",
  endsAtIso: "2027-02-06T18:00:00+01:00",
  timezone: "Africa/Porto-Novo",
  venue: "ENSBBA · Centre universitaire de Dassa-Zoumè",
  organizer: "BSFE ENSBBA",
  institution: "UNSTIM",
  whatsappPrimary: process.env.NEXT_PUBLIC_WHATSAPP_PRIMARY || "2290192853450",
  whatsappSecondary: process.env.NEXT_PUBLIC_WHATSAPP_SECONDARY || "2290144763727",
  whatsappPrimaryDisplay: "+229 01 92 85 34 50",
  whatsappSecondaryDisplay: "+229 01 44 76 37 27",
} as const;

export const MAIN_NAV_LINKS = [
  { href: "/programme", label: "Programme" },
  { href: "/intervenants", label: "Intervenants & Marraine" },
  { href: "/filieres", label: "Filières" },
  { href: "/infos-pratiques", label: "Infos pratiques" },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/faq", label: "FAQ" },
] as const;

export const FOOTER_NAV_LINKS = [
  { href: "/programme", label: "Programme" },
  { href: "/intervenants", label: "Intervenants & Marraine" },
  { href: "/billetterie", label: "Billetterie" },
  { href: "/j-y-serai", label: "J'y serai" },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/comite", label: "Comité" },
  { href: "/galerie", label: "Galerie" },
] as const;

export const LEGAL_LINKS = [
  { href: "/legal/mentions", label: "Mentions légales" },
  { href: "/legal/confidentialite", label: "Confidentialité" },
  { href: "/legal/cgv", label: "CGV" },
] as const;
