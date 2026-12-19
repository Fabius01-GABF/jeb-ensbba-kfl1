import { z } from "zod";
import { normalizeBeninPhone } from "@/lib/validators/forms";

export const OrderLineInputSchema = z.object({
  productSku: z.enum(["PACK-JEB", "PASS-JEB", "TSHIRT-JEB"]),
  variantId: z.string().uuid().optional(),
  size: z.enum(["S", "M", "L", "XL", "XXL", "Standard"]).optional(),
  qty: z.number().int().min(1).max(10),
  holderNames: z.array(z.string().trim().max(80)).optional(),
});

export const CreateCartOrderSchema = z.object({
  items: z.array(OrderLineInputSchema).min(1, "Ton panier est vide.").max(10),
  buyer: z.object({
    fullName: z.string().trim().min(2, "Indique ton nom complet.").max(80),
    phone: z
      .string()
      .trim()
      .refine(
        (val) => {
          const digits = val.replace(/[^\d]/g, "");
          return digits.length >= 8 && digits.length <= 15;
        },
        { message: "Indique un numéro WhatsApp valide (ex. +229 01 92 85 34 50)." },
      ),
    filiere: z.string().trim().max(24).optional(),
    status: z.string().trim().max(32).optional(),
  }),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: "Merci d'accepter les conditions pour continuer." }),
  }),
  idempotencyKey: z.string().trim().min(8).max(80).optional(),
  turnstileToken: z.string().optional(),
});

export type CreateCartOrderInput = z.infer<typeof CreateCartOrderSchema>;

export function extractPhoneLastDigits(phone: string): string {
  return normalizeBeninPhone(phone).replace(/[^\d]/g, "");
}
