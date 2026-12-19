import { NextResponse } from "next/server";
import { expireStaleOrders } from "@/lib/orders/order-service";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { ok: false, error: { code: "FORBIDDEN", message: "Non autorisé." } },
        { status: 401 },
      );
    }
  }

  try {
    const expiredCount = await expireStaleOrders();
    return NextResponse.json({ ok: true, data: { expiredCount } });
  } catch {
    return NextResponse.json(
      { ok: false, error: { code: "SERVER_ERROR", message: "Réconciliation échouée." } },
      { status: 500 },
    );
  }
}
