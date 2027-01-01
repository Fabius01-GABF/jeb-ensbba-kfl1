import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Bricolage_Grotesque, Caveat, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { SITE_CONFIG } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  weight: ["600"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app"),
  title: {
    default: `${SITE_CONFIG.name} — ${SITE_CONFIG.fullName} | ENSBBA Dassa-Zoumè`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description:
    "1ʳᵉ édition les 5 & 6 février 2027 à l'ENSBBA Dassa-Zoumè. Pass (2 500 F CFA), tee-shirt officiel, programme, championnat inter-filières et partenaires.",
  openGraph: {
    type: "website",
    locale: "fr_BJ",
    siteName: SITE_CONFIG.name,
    images: [{ url: "/og", width: 1200, height: 630, alt: "JEB 2027 — ENSBBA Dassa-Zoumè" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const umamiId = process.env.NEXT_PUBLIC_UMAMI_ID;

  return (
    <html lang="fr" className={`${bricolage.variable} ${plusJakarta.variable} ${caveat.variable}`}>
      <body>
        {children}
        <Analytics />
        {umamiId && (
          <Script
            src="https://cloud.umami.is/script.js"
            data-website-id={umamiId}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
