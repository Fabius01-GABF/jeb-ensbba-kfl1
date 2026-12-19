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

  await page.goto("/_styleguide");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Styleguide JEB 2027");
  const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
  expect(robotsMeta).toContain("noindex");

  const styleguideOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(styleguideOverflow).toBe(false);
});
