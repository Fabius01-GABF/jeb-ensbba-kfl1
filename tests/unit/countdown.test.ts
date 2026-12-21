import { describe, expect, it } from "vitest";
import { getCountdownState, padTwoDigits } from "@/lib/dates/countdown";
import { getHomeContent } from "@/lib/data/public-content";

describe("getCountdownState", () => {
  const startsAt = Date.parse("2027-02-05T09:00:00+01:00");
  const endsAt = Date.parse("2027-02-06T18:00:00+01:00");

  it("retourne phase 'before' avec jours/heures/minutes/secondes exacts", () => {
    const oneDayTwoHours = (26 * 3600 + 5 * 60 + 9) * 1000;
    const res = getCountdownState(startsAt - oneDayTwoHours, startsAt, endsAt);
    expect(res).toEqual({
      phase: "before",
      days: 1,
      hours: 2,
      minutes: 5,
      seconds: 9,
    });
  });

  it("retourne phase 'during' pendant l'événement", () => {
    const res = getCountdownState(startsAt + 60_000, startsAt, endsAt);
    expect(res.phase).toBe("during");
  });

  it("retourne phase 'after' après la fin de l'événement", () => {
    const res = getCountdownState(endsAt + 1_000, startsAt, endsAt);
    expect(res.phase).toBe("after");
  });

  it("formate sur 2 chiffres", () => {
    expect(padTwoDigits(4)).toBe("04");
    expect(padTwoDigits(48)).toBe("48");
  });
});

describe("getHomeContent fallback", () => {
  it("charge les données seed sans exposer de mention interne PLACEHOLDER ni 100 pièces", async () => {
    const data = await getHomeContent();
    expect(data.days.length).toBe(3);
    expect(data.filieres.length).toBe(5);
    expect(data.products.length).toBe(1);
    expect(data.products[0]?.priceFcfa).toBe(2500);
    expect(data.products[0]?.tbc).toBe(false);
    expect(data.faqItems.length).toBe(4);
    for (const product of data.products) {
      expect(product.description).not.toContain("PLACEHOLDER");
      expect(product.description).not.toContain("100");
    }
  });
});
