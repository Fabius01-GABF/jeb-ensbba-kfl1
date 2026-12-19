import { expect, test } from "@playwright/test";

test("lookup /mes-billets (erreur générique), vérification QR invalide et protection admin complet", async ({
  page,
  request,
}) => {
  // B10 : erreur générique sur /mes-billets
  await page.goto("/mes-billets");
  await page.getByLabel(/Téléphone WhatsApp utilisé/i).fill("+2290192853450");
  await page.getByLabel(/Référence commande/i).fill("JEB-27-ZZZZZ");
  await page.getByRole("button", { name: /Retrouver mes billets/i }).click();
  await expect(
    page.getByText(/Aucune commande validée ne correspond à ces informations/i),
  ).toBeVisible();

  // QR invalide sur /t/[token]
  await page.goto("/t/JEB-23456789.BADSIGNATURE");
  await expect(page.getByText(/Billet invalide/i)).toBeVisible();

  // Routes API admin protégées (401 sans session)
  for (const apiPath of [
    "/api/admin/orders",
    "/api/admin/orders/export?type=tshirts",
    "/api/admin/products",
    "/api/admin/content",
    "/api/admin/messages",
  ]) {
    const res = await request.get(apiPath);
    expect(res.status(), `API ${apiPath}`).toBe(401);
  }

  // Pages admin redirigent vers /admin/login
  for (const adminPath of [
    "/admin",
    "/admin/commandes",
    "/admin/produits",
    "/admin/contenus",
    "/admin/messages",
    "/admin/audit",
    "/admin/scan",
  ]) {
    await page.goto(adminPath);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
});
