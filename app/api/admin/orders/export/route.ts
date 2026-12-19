import { NextResponse } from "next/server";
import { listAllPaidTicketsForExport } from "@/lib/admin/admin-service";
import {
  buildAttendanceCsv,
  buildOrdersCsv,
  buildTshirtsBySizeCsv,
  listOrdersForAdmin,
} from "@/lib/orders/manual-store";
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
  const exportType = searchParams.get("type") ?? "orders";
  const dateStamp = new Date().toISOString().slice(0, 10);

  try {
    let csv: string;
    let filename: string;

    if (exportType === "tshirts") {
      const orders = await listOrdersForAdmin("all");
      csv = buildTshirtsBySizeCsv(orders);
      filename = `jeb2027-teeshirts-tailles-${dateStamp}.csv`;
    } else if (exportType === "attendance") {
      const tickets = await listAllPaidTicketsForExport();
      csv = buildAttendanceCsv(tickets);
      filename = `jeb2027-emargement-${dateStamp}.csv`;
    } else {
      const orders = await listOrdersForAdmin(status);
      csv = buildOrdersCsv(orders);
      filename = `jeb2027-commandes-${dateStamp}.csv`;
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Export CSV impossible." } },
      { status: 500 },
    );
  }
}
