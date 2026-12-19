import { expect, test } from "@playwright/test";

test("P6 : mode événement EN DIRECT, mur /remerciements et protection /api/scan + SW PWA", async ({
  page,
  request,
}) => {
  // 1. Mur de remerciements (/remerciements) sans débordement horizontal
  await page.goto("/remerciements");
  await expect(page.getByRole("heading", { name: /Mur de remerciements/i })).toBeVisible();
  await expect(page.getByText(/Sponsors officiels : annoncés prochainement/i)).toBeVisible();
  const remerciementsOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(remerciementsOverflow).toBe(false);

  // 1b. Hors période JJ (aujourd'hui), aucun badge EN DIRECT n'est affiché publiquement
  await page.goto("/");
  await expect(page.getByText("EN DIRECT", { exact: true })).toHaveCount(0);
  await page.goto("/partenaires");
  await expect(page.getByRole("link", { name: /Mur de remerciements/i })).toHaveCount(0);

  // 2. Mode événement EN DIRECT simulé le 5 fév. 2027 (Jour 1)
  await page.goto("/?previewDate=2027-02-05T10:30:00%2B01:00");
  await expect(page.getByText("EN DIRECT").first()).toBeVisible();
  await expect(page.getByText(/Jour 1/i).first()).toBeVisible();
  await expect(page.getByText(/La JEB a commencé !/i)).toBeVisible();
  const liveOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(liveOverflow).toBe(false);

  // 3. Programme en direct Jour 2 (6 fév. 2027)
  await page.goto("/programme?previewDate=2027-02-06T11:00:00%2B01:00");
  await expect(page.getByText("EN DIRECT").first()).toBeVisible();
  await expect(page.getByText(/Jour 2/i).first()).toBeVisible();

  // 4. Mode après-événement (8 fév. 2027)
  await page.goto("/?previewDate=2027-02-08T10:00:00%2B01:00");
  await expect(page.getByText(/Merci d'avoir fait la JEB 2027/i).first()).toBeVisible();

  // 5. Sécurité scan (S7) : /api/scan requiert auth scanner/staff/owner et /admin/scan redirige vers login
  const getScan = await request.get("/api/scan?day=1");
  expect(getScan.status()).toBe(401);

  const postScan = await request.post("/api/scan", {
    data: { qr: "JEB-23456789.BADSIG1234567890123456", day: 1 },
  });
  expect(postScan.status()).toBe(401);

  await page.goto("/admin/scan");
  await expect(page).toHaveURL(/\/admin\/login/);

  // 6. Service Worker PWA v2 inclut /admin/scan et /j-y-serai
  const swRes = await request.get("/sw.js");
  expect(swRes.status()).toBe(200);
  const swText = await swRes.text();
  expect(swText).toContain("/admin/scan");
  expect(swText).toContain("/j-y-serai");
});
