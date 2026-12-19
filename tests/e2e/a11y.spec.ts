import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const A11Y_PAGES = [
  "/",
  "/j-y-serai",
  "/billetterie",
  "/programme",
  "/faq",
  "/contact",
  "/remerciements",
];

test("audit accessibilité WCAG 2.1 AA (axe-core) sans violation critique/sérieuse", async ({
  page,
}) => {
  for (const route of A11Y_PAGES) {
    await page.goto(route);
    // Attendre la stabilisation d'hydratation
    await page.waitForLoadState("networkidle");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious",
    );

    expect(
      seriousOrCritical,
      `Violations axe sur ${route}: ${JSON.stringify(seriousOrCritical.map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.length })))}`,
    ).toEqual([]);
  }
});

test("parcours clavier : lien d'évitement et navigation Tab", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Aller au contenu" });
  await expect(skipLink).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});
