import { NextResponse } from "next/server";
import { isValidOrderReference } from "@/lib/format/reference";
import { cancelOrderByReference } from "@/lib/orders/manual-store";
import { requireAdminSession } from "@/lib/security/admin-auth";

export async function POST(_request: Request, context: { params: Promise<{ ref: string }> }) {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  const { ref } = await context.params;
  const normalizedRef = ref.trim().toUpperCase();
  if (!isValidOrderReference(normalizedRef)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION", message: "Référence invalide." } },
      { status: 400 },
    );
  }

  const ok = await cancelOrderByReference(normalizedRef, admin.userId);
  if (!ok) {
    return NextResponse.json(
      {
        ok: false,
        error: { code: "NOT_FOUND", message: "Commande introuvable ou non annulable." },
      },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, data: { reference: normalizedRef, status: "cancelled" } });
}
