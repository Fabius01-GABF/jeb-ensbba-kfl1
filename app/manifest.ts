import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "JEB 2027 — Journée des Étudiants Biotechnologues",
    short_name: "JEB 2027",
    description:
      "Générateur d'affiches J'y serai et informations officielles — 5 & 6 février 2027 à l'ENSBBA Dassa-Zoumè.",
    start_url: "/j-y-serai",
    display: "standalone",
    background_color: "#F3F6FC",
    theme_color: "#1B3FB8",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
