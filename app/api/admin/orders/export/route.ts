import { NextResponse } from "next/server";
import { buildOrdersCsv, listOrdersForAdmin } from "@/lib/orders/manual-store";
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
    const csv = buildOrdersCsv(orders);
    const dateStamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="jeb2027-commandes-${dateStamp}.csv"`,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Export CSV impossible." } },
      { status: 500 },
    );
  }
}
