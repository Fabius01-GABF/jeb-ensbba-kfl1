import crypto from "node:crypto";
import { buildTokenVerifierHash } from "@/lib/scan/offline-verifier";
import { buildTicketQrUrl, generateTicketCode, signTicketPayload } from "@/lib/tickets/signing";

interface RehearsalTicket {
  index: number;
  holderName: string;
  product: string;
  size: string | null;
  code: string;
  sig: string;
  qrUrl: string;
  verifierHash: string;
}

const SAMPLE_HOLDERS = [
  "Aïcha Kossi",
  "Kévin Dossou",
  "Espérance Houngbédji",
  "Gildas Agossou",
  "Mireille Zinsou",
  "Romaric Soglo",
  "Nadine Tokpanou",
  "Éric Ahounou",
  "Chantal Gbédji",
  "Junior Hounkpatin",
  "Fabienne Adandé",
  "Brice Kougblénou",
  "Prisca Yèhouénou",
  "Sébastien Akpo",
  "Sandrine Fassinou",
  "Lionel Azonhiho",
  "Victoire Tognon",
  "Arnaud Lokossou",
  "Céline Amoussou",
  "Donald Gnansounou",
];

function main() {
  const secret = process.env.TICKET_HMAC_SECRET || "jeb2027-dev-fallback-secret-do-not-use-in-prod";
  const count = 20;
  const rows: RehearsalTicket[] = [];

  for (let i = 0; i < count; i++) {
    const orderId = crypto.randomUUID();
    const isPack = i % 3 !== 2;
    const sizes = ["S", "M", "L", "XL", "XXL"];
    const size = isPack ? sizes[i % sizes.length]! : null;
    const code = generateTicketCode();
    const sig = signTicketPayload(code, orderId, 3, secret);
    rows.push({
      index: i + 1,
      holderName: SAMPLE_HOLDERS[i] ?? `Participant Test ${i + 1}`,
      product: isPack ? "Pack JEB — Pass + Tee-shirt" : "Pass JEB seul",
      size,
      code,
      sig,
      qrUrl: buildTicketQrUrl(code, sig),
      verifierHash: buildTokenVerifierHash(code, sig),
    });
  }

  console.log(`Lot de répétition P6 (${rows.length} billets signés HMAC) :`);
  console.log(JSON.stringify(rows, null, 2));
}

main();
