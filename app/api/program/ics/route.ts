import { NextResponse } from "next/server";
import { generateJebIcs } from "@/lib/dates/ics";

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://jeb2027.vercel.app";
  const ics = generateJebIcs(siteUrl);

  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="JEB-2027-Programme.ics"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
