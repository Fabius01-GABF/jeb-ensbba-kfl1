import { expect, test } from "@playwright/test";

test("P5 SEO & sécurité : sitemap.xml, robots.txt, headers CSP et absence de secrets", async ({
  page,
  request,
}) => {
  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.status()).toBe(200);
  const sitemapXml = await sitemapRes.text();
  expect(sitemapXml).toContain("/j-y-serai");
  expect(sitemapXml).toContain("/billetterie");
  expect(sitemapXml).toContain("/programme");

  const robotsRes = await request.get("/robots.txt");
  expect(robotsRes.status()).toBe(200);
  const robotsTxt = await robotsRes.text();
  expect(robotsTxt).toContain("Disallow: /admin");
  expect(robotsTxt).toContain("Disallow: /api");
  expect(robotsTxt).toContain("Disallow: /_styleguide");
  expect(robotsTxt).toContain("Disallow: /t/");

  const homeRes = await page.goto("/");
  expect(homeRes?.status()).toBe(200);
  const headers = homeRes?.headers() ?? {};
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");

  // Vérifier qu'aucune clé secrète ni erreur console ne fuit dans le DOM
  const html = await page.content();
  expect(html).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
  expect(html).not.toContain("TICKET_HMAC_SECRET");
});

test("B3 : double clic / double soumission checkout produit une seule commande (idempotence)", async ({
  page,
}) => {
  const orderPosts: Array<{ body: string | null }> = [];
  page.on("request", (req) => {
    if (req.url().includes("/api/orders") && req.method() === "POST") {
      orderPosts.push({ body: req.postData() });
    }
  });

  await page.goto("/billetterie");
  await page
    .getByRole("button", { name: /Ajouter au panier/i })
    .first()
    .click();
  await page.getByRole("link", { name: /Voir mon panier/i }).click();
  await expect(page).toHaveURL(/\/billetterie\/panier/);

  await page.getByLabel(/Nom complet/i).fill("Double Clic Test");
  await page.getByLabel(/Téléphone WhatsApp/i).fill("+2290192853450");
  await page.getByRole("checkbox").check();

  const submitBtn = page.getByRole("button", { name: /Valider la commande/i });
  await submitBtn.dblclick();

  await expect(page).toHaveURL(/\/billetterie\/paiement\/JEB-27-/);
  expect(orderPosts.length).toBe(1);
});
