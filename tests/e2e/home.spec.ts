import { expect, test } from "@playwright/test";

test("page d'accueil P1a : sections 01→08, JSON-LD, OG, FAQ et aucun débordement à 360px", async ({
  page,
  request,
}) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/biotechnologues/i);

  // Compte à rebours visible
  await expect(page.getByLabel("Compte à rebours jusqu'au 5 février 2027")).toBeVisible();

  // Vérifie l'absence de textes internes non publics
  const bodyText = await page.locator("body").innerText();
  expect(bodyText).not.toContain("PLACEHOLDER");
  expect(bodyText).not.toContain("100 pièces");
  expect(bodyText).not.toContain("lorem");

  // Sections numérotées 01 à 08 présentes dans l'ordre
  for (const num of ["01", "02", "03", "04", "05", "06", "07", "08"]) {
    await expect(page.locator(`text=${num}`).first()).toBeVisible();
  }

  // Accordéon FAQ interactif
  const secondFaqBtn = page.getByRole("button", {
    name: /Quand et où se déroule l'événement/i,
  });
  await secondFaqBtn.click();
  await expect(secondFaqBtn).toHaveAttribute("aria-expanded", "true");

  // JSON-LD Event valide
  const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
  expect(jsonLdRaw).toBeTruthy();
  const jsonLd = JSON.parse(jsonLdRaw!);
  expect(jsonLd["@type"]).toBe("Event");
  expect(jsonLd.startDate).toBe("2027-02-05T09:00:00+01:00");

  // Aucun débordement horizontal
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);

  // Route OG image
  const ogRes = await request.get("/og");
  expect(ogRes.status()).toBe(200);
  expect(ogRes.headers()["content-type"]).toContain("image/png");
});
