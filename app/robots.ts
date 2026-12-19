import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app").replace(
    /\/+$/,
    "",
  );

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api",
          "/_styleguide",
          "/commande/",
          "/t/",
          "/billetterie/panier",
          "/billetterie/paiement/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
