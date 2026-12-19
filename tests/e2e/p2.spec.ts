import { expect, test } from "@playwright/test";

const P2_ROUTES = [
  "/programme",
  "/filieres",
  "/pre-jeb-football",
  "/infos-pratiques",
  "/partenaires",
  "/faq",
  "/contact",
  "/comite",
  "/intervenants",
  "/culture",
  "/legal/mentions",
  "/legal/confidentialite",
  "/legal/cgv",
  "/billetterie",
  "/mes-billets",
  "/galerie",
];

test("toutes les routes P2 répondent 200 sans débordement horizontal", async ({ page }) => {
  for (const route of P2_ROUTES) {
    const res = await page.goto(route);
    expect(res?.status(), `Route ${route}`).toBe(200);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow, `Débordement sur ${route}`).toBe(false);
  }
});

test("parcours Programme (.ics + onglets + filtre), FAQ recherche et Contact", async ({
  page,
  request,
}) => {
  await page.goto("/programme");
  await page.getByRole("tab", { name: /Samedi 6/i }).click();
  await expect(page.getByText(/Pique-nique par filière/i)).toBeVisible();

  const icsRes = await request.get("/api/program/ics");
  expect(icsRes.status()).toBe(200);
  expect(icsRes.headers()["content-type"]).toContain("text/calendar");

  await page.goto("/faq");
  await page.getByLabel("Rechercher dans la FAQ").fill("WhatsApp");
  const faqBtn = page.getByRole("button", {
    name: /Comment prendre mon pass ou commander un tee-shirt/i,
  });
  await expect(faqBtn).toBeVisible();
  await faqBtn.click();
  await expect(page.getByText(/numéros officiels/i).first()).toBeVisible();

  await page.goto("/contact");
  await page.getByLabel(/Nom complet/i).fill("Kossi Dossou");
  await page.getByLabel(/Téléphone WhatsApp ou e-mail/i).fill("+2290192853450");
  await page.getByLabel(/Message/i).fill("Bonjour, à quelle heure ouvre l'accueil le vendredi ?");
  await page.getByRole("button", { name: /Envoyer le message/i }).click();
  await expect(page.getByText(/Message envoyé !/i)).toBeVisible();
});

test("précommande Billetterie WhatsApp + protection /admin", async ({ page, request }) => {
  // Protection admin sans session
  const adminApiRes = await request.get("/api/admin/orders");
  expect(adminApiRes.status()).toBe(401);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);

  // Parcours catalogue -> panier -> confirmation WhatsApp (P3)
  await page.goto("/billetterie");
  await page
    .getByRole("button", { name: /Ajouter au panier/i })
    .first()
    .click();
  await expect(page.getByTestId("floating-cart-count")).toContainText("1 article");

  await page.getByRole("link", { name: /Voir mon panier/i }).click();
  await expect(page).toHaveURL(/\/billetterie\/panier/);

  await page.getByLabel(/Nom complet/i).fill("Aïcha Bello");
  await page.getByLabel(/Téléphone WhatsApp/i).fill("+2290192853450");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /Valider la commande/i }).click();

  await expect(page).toHaveURL(/\/billetterie\/paiement\/JEB-27-/);
  const waLink = page.getByRole("link", { name: /Envoyer sur WhatsApp/i });
  const href = await waLink.getAttribute("href");
  expect(href).toContain("https://wa.me/2290192853450");
  expect(href).toContain("JEB-27-");
});
