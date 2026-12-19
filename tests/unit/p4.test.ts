import { beforeEach, describe, expect, it } from "vitest";
import { getAdminDashboardStats } from "@/lib/admin/admin-service";
import { buildAttendanceCsv, buildTshirtsBySizeCsv } from "@/lib/orders/manual-store";
import {
  cancelOrderAndReleaseStock,
  createTransactionalOrder,
  getOrderByReference,
  lookupOrderAndTicketsForBuyer,
  markOrderPaidWithTickets,
  resetMemoryOrderStoreForTest,
  setMemoryVariantStockForTest,
} from "@/lib/orders/order-service";
import {
  generateTicketCode,
  parseTicketToken,
  signTicketPayload,
  verifyTicketSignature,
} from "@/lib/tickets/signing";

describe("signatures HMAC billets", () => {
  it("génère, signe et vérifie un token billet en rejetant toute altération", () => {
    const secret = "unit-test-hmac-secret-32-bytes-ok";
    const code = generateTicketCode();
    expect(code).toMatch(/^JEB-[A-Z2-9]{8}$/);

    const sig = signTicketPayload(code, "ord-123", 3, secret);
    expect(verifyTicketSignature(code, sig, "ord-123", 3, secret)).toBe(true);
    expect(verifyTicketSignature(code, sig, "ord-999", 3, secret)).toBe(false);
    expect(
      verifyTicketSignature(code, "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA", "ord-123", 3, secret),
    ).toBe(false);

    const parsed = parseTicketToken(`${code}.${sig}`);
    expect(parsed).toEqual({ code, sig });
    expect(parseTicketToken("invalid-token")).toBeNull();
  });
});

describe("émission billets, lookup, annulation & exports P4", () => {
  beforeEach(() => {
    resetMemoryOrderStoreForTest();
  });

  it("émet 3 billets nominatifs à pending→paid et supporte lookup téléphone+réf", async () => {
    const { order } = await createTransactionalOrder({
      items: [
        {
          productSku: "PACK-JEB",
          size: "M",
          qty: 3,
          holderNames: ["Aïcha Bello", "Kossi Dossou", "Fifamè Houngbo"],
        },
      ],
      buyer: { fullName: "Aïcha Bello", phone: "+2290192853450" },
      acceptTerms: true,
    });

    // Tant que pending, lookup doit renvoyer null
    expect(await lookupOrderAndTicketsForBuyer("0192853450", order.reference)).toBeNull();

    const paidRes = await markOrderPaidWithTickets(order.reference, "admin-1");
    expect(paidRes.ok).toBe(true);
    expect(paidRes.tickets.length).toBe(3);
    expect(paidRes.tickets.map((t) => t.holderName)).toEqual([
      "Aïcha Bello",
      "Kossi Dossou",
      "Fifamè Houngbo",
    ]);

    // Lookup mauvais téléphone échoue
    expect(await lookupOrderAndTicketsForBuyer("0144763727", order.reference)).toBeNull();

    // Lookup bon téléphone + référence réussit
    const found = await lookupOrderAndTicketsForBuyer("0192853450", order.reference);
    expect(found?.tickets.length).toBe(3);

    // Exports CSV & Dashboard stats
    const stats = await getAdminDashboardStats();
    expect(stats.totalRevenueFcfa).toBe(7500);
    expect(stats.paidOrdersCount).toBe(1);
    expect(stats.tshirtsBySize.M?.paid).toBe(3);

    const tshirtsCsv = buildTshirtsBySizeCsv([found!.order]);
    expect(tshirtsCsv).toContain('"M";"3";"0";"3"');

    const attendanceCsv = buildAttendanceCsv(found!.tickets);
    expect(attendanceCsv).toContain("Aïcha Bello");
    expect(attendanceCsv).toContain("Fifamè Houngbo");
  });

  it("annule une commande pending et libère le stock réservé", async () => {
    setMemoryVariantStockForTest("PACK-JEB", "XL", 1, 0);
    const { order } = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "XL", qty: 1 }],
      buyer: { fullName: "Test Cancel", phone: "+2290192853450" },
      acceptTerms: true,
    });

    const cancelled = await cancelOrderAndReleaseStock(order.reference, "admin-1");
    expect(cancelled).toBe(true);
    expect((await getOrderByReference(order.reference))?.status).toBe("cancelled");

    // Le stock XL est libéré
    const second = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "XL", qty: 1 }],
      buyer: { fullName: "Nouveau", phone: "+2290192853450" },
      acceptTerms: true,
    });
    expect(second.order.status).toBe("pending");
  });
});
