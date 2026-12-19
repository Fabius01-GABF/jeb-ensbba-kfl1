import { z } from "zod";

/**
 * Normalise un numéro béninois vers +229XXXXXXXXXX (ou +229XXXXXXXX selon saisie).
 */
export function normalizeBeninPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("229")) {
    return `+${digits}`;
  }
  if (digits.length === 8 || digits.length === 10) {
    return `+229${digits}`;
  }
  return `+${digits}`;
}

export const ContactFormSchema = z.object({
  name: z.string().trim().min(2, "Indique ton nom (min. 2 caractères).").max(80),
  contact: z.string().trim().min(6, "Indique un téléphone WhatsApp ou un e-mail valide.").max(120),
  subject: z.enum(["Billetterie", "Partenariat", "Programme", "Autre"]),
  message: z.string().trim().min(10, "Ton message doit contenir au moins 10 caractères.").max(2000),
  turnstileToken: z.string().optional(),
});

export const PartnerFormSchema = z.object({
  org: z.string().trim().min(2, "Indique le nom de ton organisation.").max(120),
  person: z.string().trim().min(2, "Indique le nom du contact.").max(80),
  phone: z.string().trim().min(8, "Indique un numéro de téléphone valide.").max(24),
  email: z.string().trim().email("Adresse e-mail invalide.").optional().or(z.literal("")),
  supportType: z.enum(["Financier", "Technique / matériel", "Médiatique", "Autre"]),
  message: z.string().trim().min(10, "Précise ta proposition (min. 10 caractères).").max(2000),
  turnstileToken: z.string().optional(),
});

export const PreorderSchema = z.object({
  productSku: z.enum(["PACK-JEB", "PASS-JEB", "TSHIRT-JEB"]),
  size: z.enum(["S", "M", "L", "XL", "XXL", "Standard"]).optional(),
  qty: z.number().int().min(1, "Quantité minimale : 1").max(10, "Maximum 10 par commande"),
  buyerName: z.string().trim().min(2, "Indique ton nom complet.").max(80),
  buyerPhone: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = val.replace(/[^\d]/g, "");
        return digits.length >= 8 && digits.length <= 15;
      },
      { message: "Indique un numéro WhatsApp valide (ex. +229 01 92 85 34 50)." },
    ),
  buyerFiliere: z.string().trim().max(24).optional(),
  buyerStatus: z.string().trim().max(32).optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Merci d'accepter les conditions pour continuer." }),
  }),
  idempotencyKey: z.string().trim().min(8).max(80).optional(),
  turnstileToken: z.string().optional(),
});
