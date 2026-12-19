import { describe, expect, it } from "vitest";
import { generateJebIcs } from "@/lib/dates/ics";
import { generateOrderReference, isValidOrderReference } from "@/lib/format/reference";
import { buildOrdersCsv, createManualPreorder, escapeCsvCell } from "@/lib/orders/manual-store";
import {
  ContactFormSchema,
  normalizeBeninPhone,
  PartnerFormSchema,
  PreorderSchema,
} from "@/lib/validators/forms";

describe("generateOrderReference", () => {
  it("génère une référence JEB-27-XXXXX valide sans caractères ambigus", () => {
    for (let i = 0; i < 20; i++) {
      const ref = generateOrderReference();
      expect(isValidOrderReference(ref)).toBe(true);
      expect(ref).not.toMatch(/[IO01]/);
    }
  });
});

describe("generateJebIcs", () => {
  it("produit un calendrier RFC 5545 contenant les 5 et 6 février 2027", () => {
    const ics = generateJebIcs("https://jeb2027.vercel.app");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("DTSTART:20270205T080000Z");
    expect(ics).toContain("DTSTART:20270206T080000Z");
    expect(ics).toContain("END:VCALENDAR");
  });
});

describe("validators", () => {
  it("normalise les numéros béninois", () => {
    expect(normalizeBeninPhone("01 92 85 34 50")).toBe("+2290192853450");
    expect(normalizeBeninPhone("+229 01 44 76 37 27")).toBe("+2290144763727");
  });

  it("valide les schémas Contact, Partner et Preorder", () => {
    expect(
      ContactFormSchema.safeParse({
        name: "Aïcha",
        contact: "+2290192853450",
        subject: "Billetterie",
        message: "Bonjour, comment retirer mon tee-shirt ?",
      }).success,
    ).toBe(true);

    expect(
      PartnerFormSchema.safeParse({
        org: "BioLab",
        person: "Mme Sènou",
        phone: "0192853450",
        email: "",
        supportType: "Financier",
        message: "Nous voulons soutenir la 1re édition de la JEB.",
      }).success,
    ).toBe(true);

    expect(
      PreorderSchema.safeParse({
        productSku: "PACK-JEB",
        size: "M",
        qty: 2,
        buyerName: "Kossi",
        buyerPhone: "+2290192853450",
        acceptTerms: true,
      }).success,
    ).toBe(true);
  });
});

describe("CSV & précommande idempotente", () => {
  it("neutralise les injections de formules Excel dans escapeCsvCell", () => {
    expect(escapeCsvCell("=cmd|' /C calc'!A0")).toBe("\"'=cmd|' /C calc'!A0\"");
    expect(escapeCsvCell("+2290192853450")).toBe('"\'+2290192853450"');
    expect(escapeCsvCell('Aïcha "JEB"')).toBe('"Aïcha ""JEB"""');
  });

  it("garantit l'idempotence sur createManualPreorder et génère le CSV", async () => {
    const key = `test-idem-${Date.now()}`;
    const first = await createManualPreorder({
      productSku: "PACK-JEB",
      size: "L",
      qty: 2,
      buyerName: "Aïcha Bello",
      buyerPhone: "0192853450",
      idempotencyKey: key,
    });
    const second = await createManualPreorder({
      productSku: "PACK-JEB",
      size: "L",
      qty: 2,
      buyerName: "Aïcha Bello",
      buyerPhone: "0192853450",
      idempotencyKey: key,
    });

    expect(second.order.reference).toBe(first.order.reference);
    expect(first.order.totalFcfa).toBe(5000);
    expect(first.whatsappUrl).toContain("https://wa.me/2290192853450");
    expect(first.whatsappUrl).toContain(first.order.reference);

    const csv = buildOrdersCsv([first.order]);
    expect(csv).toContain(first.order.reference);
    expect(csv).toContain("5000");
  });
});
