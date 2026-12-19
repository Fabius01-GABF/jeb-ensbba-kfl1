import crypto from "node:crypto";

// Base32 sans I, O, 0, 1 pour éviter toute confusion à la lecture orale/WhatsApp
const SAFE_BASE32_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * Génère une référence lisible de type `JEB-27-XXXXX`.
 */
export function generateOrderReference(randomBytesFn = crypto.randomBytes): string {
  const bytes = randomBytesFn(5);
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    const byte = bytes[i] ?? 0;
    suffix += SAFE_BASE32_ALPHABET[byte % SAFE_BASE32_ALPHABET.length]!;
  }
  return `JEB-27-${suffix}`;
}

export function isValidOrderReference(ref: string): boolean {
  return /^JEB-27-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(ref.trim().toUpperCase());
}
