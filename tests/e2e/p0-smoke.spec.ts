import { expect, test } from "@playwright/test";

test("page d'accueil et styleguide sans débordement horizontal à 360px", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Journée des Étudiants Biotechnologues",
  );

  const homeOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(homeOverflow).toBe(false);

  // Barre fixe inférieure retirée & motifs biotechnologiques montés sur tout le site
  await expect(page.getByRole("region", { name: "Actions rapides" })).toHaveCount(0);
  await expect(page.locator("#jeb-biotech-bg-pattern")).toHaveCount(1);

  // Zéro élément débordant sur écrans étroits (320px, 360px, 390px, 768px)
  for (const width of [320, 360, 390, 768]) {
    await page.setViewportSize({ width, height: 800 });
    const offenders = await page.evaluate((vw) => {
      const bad: string[] = [];
      for (const el of document.querySelectorAll(
        "header *, #main-content section:first-of-type *, #j-y-serai *",
      )) {
        const s = getComputedStyle(el);
        if (s.position === "fixed" || s.display === "none") continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && (r.right > vw + 1 || r.left < -1)) {
          bad.push(`${el.tagName} right=${Math.round(r.right)}/${vw}`);
        }
      }
      return { scroll: document.documentElement.scrollWidth > vw, bad };
    }, width);
    expect(offenders.scroll, `scrollWidth > ${width}`).toBe(false);
    expect(offenders.bad, `Overflow à ${width}px`).toEqual([]);
  }

  await page.goto("/_styleguide");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Styleguide JEB 2027");
  const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
  expect(robotsMeta).toContain("noindex");

  const styleguideOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(styleguideOverflow).toBe(false);
});
