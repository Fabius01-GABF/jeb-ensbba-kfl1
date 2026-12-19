import crypto from "node:crypto";

const SAFE_BASE32 = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function getTicketSecret(explicitSecret?: string): string {
  const secret = explicitSecret || process.env.TICKET_HMAC_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("TICKET_HMAC_SECRET doit être configuré en production (32+ octets).");
  }
  return "jeb2027-dev-fallback-secret-do-not-use-in-prod";
}

function encodeBytesBase32(bytes: Uint8Array): string {
  let out = "";
  let buffer = 0;
  let bitsLeft = 0;

  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bitsLeft += 8;
    while (bitsLeft >= 5) {
      bitsLeft -= 5;
      out += SAFE_BASE32[(buffer >> bitsLeft) & 31]!;
    }
  }
  if (bitsLeft > 0) {
    out += SAFE_BASE32[(buffer << (5 - bitsLeft)) & 31]!;
  }
  return out;
}

/**
 * Génère un code billet unique lisible : `JEB-XXXXXXXX`.
 */
export function generateTicketCode(randomBytesFn = crypto.randomBytes): string {
  const bytes = randomBytesFn(8);
  let suffix = "";
  for (let i = 0; i < 8; i++) {
    suffix += SAFE_BASE32[(bytes[i] ?? 0) % SAFE_BASE32.length]!;
  }
  return `JEB-${suffix}`;
}

/**
 * Signature HMAC-SHA256(code|order_id|day_mask) tronquée à 16 octets en Base32.
 */
export function signTicketPayload(
  code: string,
  orderId: string,
  daysMask: number,
  explicitSecret?: string,
): string {
  const secret = getTicketSecret(explicitSecret);
  const payload = `${code}|${orderId}|${daysMask}`;
  const digest = crypto.createHmac("sha256", secret).update(payload).digest();
  return encodeBytesBase32(digest.subarray(0, 16));
}

export function verifyTicketSignature(
  code: string,
  sig: string,
  orderId: string,
  daysMask: number,
  explicitSecret?: string,
): boolean {
  const expected = signTicketPayload(code, orderId, daysMask, explicitSecret);
  const a = Buffer.from(sig.trim().toUpperCase(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parseTicketToken(token: string): { code: string; sig: string } | null {
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;
  const code = parts[0]!.toUpperCase();
  const sig = parts[1]!.toUpperCase();

  if (!/^JEB-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(code)) {
    return null;
  }
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{20,32}$/.test(sig)) {
    return null;
  }
  return { code, sig };
}

export function buildTicketQrUrl(
  code: string,
  sig: string,
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app",
): string {
  const cleanBase = siteUrl.replace(/\/+$/, "");
  return `${cleanBase}/t/${code}.${sig}`;
}
