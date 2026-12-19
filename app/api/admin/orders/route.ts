import { NextResponse } from "next/server";
import { listOrdersForAdmin } from "@/lib/orders/manual-store";
import { requireAdminSession } from "@/lib/security/admin-auth";

export async function GET(request: Request) {
  const admin = await requireAdminSession(["owner", "staff"]);
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: { code: "FORBIDDEN", message: "Accès admin requis." } },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "all";

  try {
    const orders = await listOrdersForAdmin(status);
    return NextResponse.json({ ok: true, data: { orders } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Lecture des commandes impossible." } },
      { status: 500 },
    );
  }
}
