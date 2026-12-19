import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { getTicketByCode } from "@/lib/tickets/ticket-service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const cleanCode = code.trim().toUpperCase();
  const found = await getTicketByCode(cleanCode);

  if (!found || found.orderStatus !== "paid") {
    return NextResponse.json(
      { ok: false, error: { code: "NOT_FOUND", message: "Billet introuvable." } },
      { status: 404 },
    );
  }

  const { ticket } = found;
  const qrDataUrl = await QRCode.toDataURL(ticket.qrUrl, {
    width: 440,
    margin: 1,
    color: { dark: "#0E1330", light: "#FFFFFF" },
  });

  return new ImageResponse(
    <div
      style={{
        width: "1080px",
        height: "1500px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#F3F6FC",
        padding: "56px",
        fontFamily: "sans-serif",
        color: "#0E1330",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          backgroundColor: "#FFFFFF",
          borderRadius: "36px",
          border: "4px solid #D9DFF0",
          overflow: "hidden",
        }}
      >
        {/* Bandeau supérieur */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#1B3FB8",
            color: "#FFFFFF",
            padding: "40px 48px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontSize: "24px", fontWeight: 700, color: "#F5B83D" }}>
              1ʳᵉ ÉDITION · ENSBBA DASSA-ZOUMÈ
            </span>
            <span style={{ fontSize: "48px", fontWeight: 800 }}>JEB 2027</span>
          </div>
          <div
            style={{
              backgroundColor: "#D42B2B",
              color: "#FFFFFF",
              padding: "12px 24px",
              borderRadius: "999px",
              fontSize: "24px",
              fontWeight: 800,
            }}
          >
            BILLET OFFICIEL
          </div>
        </div>

        {/* Corps du billet */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            flex: 1,
            padding: "48px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "22px", fontWeight: 700, color: "#475072" }}>TITULAIRE</span>
            <span style={{ fontSize: "54px", fontWeight: 800, color: "#0B1B5C" }}>
              {ticket.holderName}
            </span>
            <span style={{ fontSize: "30px", fontWeight: 700, color: "#1B3FB8" }}>
              {ticket.productName}
              {ticket.size ? ` · Taille ${ticket.size}` : ""}
            </span>
            <span style={{ fontSize: "24px", fontWeight: 600, color: "#1F7A3A" }}>
              Ven 5 &amp; Sam 6 février 2027 · À partir de 09h00
            </span>
          </div>

          {/* QR code */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "16px",
              padding: "28px",
              borderRadius: "28px",
              border: "3px dashed #1B3FB8",
              backgroundColor: "#F3F6FC",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrDataUrl} width={380} height={380} alt="QR Billet" />
            <span style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "0.08em" }}>
              {ticket.code}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              width: "100%",
              justifyContent: "space-between",
              borderTop: "2px solid #D9DFF0",
              paddingTop: "24px",
              fontSize: "22px",
              color: "#475072",
            }}
          >
            <span>Réf : {ticket.orderReference}</span>
            <span style={{ fontWeight: 700, color: "#0E1330" }}>
              Présente ce QR à l&apos;accueil
            </span>
          </div>
        </div>
      </div>
    </div>,
    {
      width: 1080,
      height: 1500,
      headers: {
        "Content-Disposition": `attachment; filename="Billet-JEB2027-${ticket.code}.png"`,
      },
    },
  );
}
