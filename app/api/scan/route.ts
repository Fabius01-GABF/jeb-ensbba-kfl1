import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getScanDashboardSnapshot,
  markTicketTshirtCollected,
  verifyAndRecordTicketScan,
} from "@/lib/scan/scan-service";
import type { ScanDay } from "@/lib/scan/offline-verifier";
import { requireAdminSession } from "@/lib/security/admin-auth";

const ScanPostSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("scan"),
    qr: z.string().trim().min(5).max(300),
    day: z.union([z.literal(1), z.literal(2)]),
    scannedAt: z.string().datetime().optional(),
  }),
  z.object({
    action: z.literal("tshirt"),
    code: z
      .string()
      .trim()
      .regex(/^JEB-[A-Z2-9]{8}$/i),
    collected: z.boolean(),
  }),
]);

export async function GET(request: Request) {
  const admin = await requireAdminSession(["owner", "staff", "scanner"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès scan requis." } },
      { status: 401 },
    );
  }

  const url = new URL(request.url);
  const rawDay = Number(url.searchParams.get("day"));
  const day: ScanDay = rawDay === 2 ? 2 : 1;

  try {
    const snapshot = await getScanDashboardSnapshot(day);
    return NextResponse.json({ ok: true, data: snapshot });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Chargement du scan impossible." } },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const admin = await requireAdminSession(["owner", "staff", "scanner"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès scan requis." } },
      { status: 401 },
    );
  }

  try {
    const raw = (await request.json()) as Record<string, unknown>;
    const normalized = raw.action ? raw : { ...raw, action: "scan" };
    const parsed = ScanPostSchema.safeParse(normalized);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "VALIDATION", message: "Données de scan invalides." },
        },
        { status: 400 },
      );
    }

    if (parsed.data.action === "tshirt") {
      const updated = await markTicketTshirtCollected({
        code: parsed.data.code,
        collected: parsed.data.collected,
        actor: admin.userId,
      });

      if (!updated.ok) {
        return NextResponse.json(
          { ok: false, error: { code: "NOT_FOUND", message: "Billet introuvable." } },
          { status: 404 },
        );
      }

      return NextResponse.json({ ok: true, data: updated });
    }

    const result = await verifyAndRecordTicketScan({
      qrInput: parsed.data.qr,
      day: parsed.data.day,
      scannedBy: admin.userId,
      scannedAtIso: parsed.data.scannedAt,
    });

    return NextResponse.json({ ok: true, data: result });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Validation du scan impossible." } },
      { status: 500 },
    );
  }
}
