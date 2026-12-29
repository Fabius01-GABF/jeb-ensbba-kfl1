import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.slice(0, 70) || "Journée des Étudiants Biotechnologues";
  const subtitle =
    searchParams.get("subtitle")?.slice(0, 90) ||
    "Science et technologie au service de l'Homme · 5 & 6 février 2027 · ENSBBA Dassa-Zoumè";

  return new ImageResponse(
    <div
      style={{
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 64px",
        background: "linear-gradient(135deg, #0B1B5C 0%, #1B3FB8 60%, #2450D6 100%)",
        color: "#FFFFFF",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            backgroundColor: "#D42B2B",
            padding: "10px 22px",
            borderRadius: "999px",
            fontSize: "22px",
            fontWeight: 800,
            letterSpacing: "0.06em",
          }}
        >
          1ʳᵉ ÉDITION · JEB 2027
        </div>
        <div
          style={{
            fontSize: "24px",
            fontWeight: 700,
            color: "#F5B83D",
          }}
        >
          BSFE ENSBBA · UNSTIM
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
        <div
          style={{
            fontSize: "64px",
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontSize: "30px",
            fontWeight: 500,
            color: "#E3EAFB",
            lineHeight: 1.3,
          }}
        >
          {subtitle}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "2px solid rgba(255,255,255,0.22)",
          paddingTop: "24px",
          fontSize: "24px",
          color: "#DDF3E4",
        }}
      >
        <span>Ensemble pour la science et l&apos;excellence</span>
        <span style={{ color: "#F5B83D", fontWeight: 700 }}>#JEB2027 · #JeSeraiALaJEB</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    },
  );
}
