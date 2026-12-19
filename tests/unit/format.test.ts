import { describe, expect, it } from "vitest";
import { formatFcfa } from "@/lib/format/fcfa";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

describe("formatFcfa", () => {
  it("formate les montants entiers avec espace insécable fine et F CFA", () => {
    expect(formatFcfa(2500)).toBe("2\u202F500 F CFA");
    expect(formatFcfa(1000)).toBe("1\u202F000 F CFA");
    expect(formatFcfa(500)).toBe("500 F CFA");
    expect(formatFcfa(0)).toBe("0 F CFA");
  });

  it("arrondit à l'entier le plus proche", () => {
    expect(formatFcfa(2500.4)).toBe("2\u202F500 F CFA");
  });
});

describe("buildWhatsAppUrl", () => {
  it("nettoie le numéro et encode le message", () => {
    const url = buildWhatsAppUrl("+229 01 92 85 34 50", "Bonjour JEB 2027 !");
    expect(url).toBe("https://wa.me/2290192853450?text=Bonjour%20JEB%202027%20!");
  });

  it("retourne le lien nu sans message", () => {
    expect(buildWhatsAppUrl("+229 01 44 76 37 27")).toBe("https://wa.me/2290144763727");
  });
});
