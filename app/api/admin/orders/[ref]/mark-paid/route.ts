import { NextResponse } from "next/server";
import { isValidOrderReference } from "@/lib/format/reference";
import { markOrderPaidByReference } from "@/lib/orders/manual-store";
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

  try {
    const updated = await markOrderPaidByReference(normalizedRef, admin.userId);
    if (!updated) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "NOT_FOUND",
            message: "Commande introuvable ou déjà validée.",
          },
        },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, data: { reference: normalizedRef, status: "paid" } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Mise à jour impossible." } },
      { status: 500 },
    );
  }
}
