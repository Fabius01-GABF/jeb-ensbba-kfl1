import type { MetadataRoute } from "next";

const INDEXABLE_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/j-y-serai", changeFrequency: "weekly", priority: 0.9 },
  { path: "/billetterie", changeFrequency: "daily", priority: 0.9 },
  { path: "/programme", changeFrequency: "weekly", priority: 0.8 },
  { path: "/filieres", changeFrequency: "monthly", priority: 0.7 },
  { path: "/partenaires", changeFrequency: "weekly", priority: 0.8 },
  { path: "/infos-pratiques", changeFrequency: "weekly", priority: 0.7 },
  { path: "/faq", changeFrequency: "weekly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.6 },
  { path: "/pre-jeb-football", changeFrequency: "weekly", priority: 0.6 },
  { path: "/comite", changeFrequency: "monthly", priority: 0.5 },
  { path: "/intervenants", changeFrequency: "weekly", priority: 0.6 },
  { path: "/culture", changeFrequency: "weekly", priority: 0.6 },
  { path: "/galerie", changeFrequency: "monthly", priority: 0.4 },
  { path: "/actualites", changeFrequency: "weekly", priority: 0.6 },
  { path: "/telechargements", changeFrequency: "weekly", priority: 0.6 },
  { path: "/mes-billets", changeFrequency: "monthly", priority: 0.5 },
  { path: "/legal/mentions", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/confidentialite", changeFrequency: "yearly", priority: 0.3 },
  { path: "/legal/cgv", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app").replace(
    /\/+$/,
    "",
  );
  const lastModified = new Date();

  return INDEXABLE_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
