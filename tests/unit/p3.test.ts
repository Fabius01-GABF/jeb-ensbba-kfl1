import { beforeEach, describe, expect, it } from "vitest";
import {
  createTransactionalOrder,
  expireStaleOrders,
  getMemoryAuditAlertsForTest,
  getOrderByReference,
  markMemoryOrderPaidAndRecordPayment,
  OrderServiceError,
  resetMemoryOrderStoreForTest,
  setMemoryVariantStockForTest,
} from "@/lib/orders/order-service";
import { getPaymentProvider, signWebhookPayload } from "@/lib/payments/provider";
import {
  addCartItem,
  computeCartTotalFcfa,
  removeCartItem,
  totalCartUnits,
  updateCartItemQty,
} from "@/lib/tickets/cart";

describe("panier P3", () => {
  it("calcule les totaux et plafonne à 10 articles", () => {
    let cart = addCartItem([], {
      sku: "PACK-JEB",
      name: "Pack JEB",
      unitPriceFcfa: 2500,
      size: "M",
      qty: 2,
    });
    cart = addCartItem(cart, {
      sku: "PASS-JEB",
      name: "Pass JEB",
      unitPriceFcfa: 1000,
      size: "Standard",
      qty: 12, // plafonné à 8 restants
    });

    expect(totalCartUnits(cart)).toBe(10);
    expect(computeCartTotalFcfa(cart)).toBe(2 * 2500 + 8 * 1000);

    cart = updateCartItemQty(cart, "PACK-JEB", "M", 1);
    expect(computeCartTotalFcfa(cart)).toBe(2500 + 8 * 1000);

    cart = removeCartItem(cart, "PASS-JEB", "Standard");
    expect(cart.length).toBe(1);
    expect(computeCartTotalFcfa(cart)).toBe(2500);
  });
});

describe("concurrence stock, webhook double & montant altéré", () => {
  beforeEach(() => {
    resetMemoryOrderStoreForTest();
  });

  it("B4 : un seul acheteur remporte le dernier tee-shirt taille L en concurrence", async () => {
    setMemoryVariantStockForTest("PACK-JEB", "L", 1, 0);

    const makeOrder = (name: string) =>
      createTransactionalOrder({
        items: [{ productSku: "PACK-JEB", size: "L", qty: 1 }],
        buyer: { fullName: name, phone: "+2290192853450" },
        acceptTerms: true,
      });

    const results = await Promise.allSettled([makeOrder("Acheteur 1"), makeOrder("Acheteur 2")]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled.length).toBe(1);
    expect(rejected.length).toBe(1);
    expect((rejected[0] as PromiseRejectedResult).reason).toBeInstanceOf(OrderServiceError);
    expect(((rejected[0] as PromiseRejectedResult).reason as OrderServiceError).code).toBe(
      "OUT_OF_STOCK",
    );
  });

  it("libère les réservations précédentes si une ligne échoue (rollback)", async () => {
    setMemoryVariantStockForTest("PACK-JEB", "M", 2, 0);
    setMemoryVariantStockForTest("TSHIRT-JEB", "XL", 0, 0);

    await expect(
      createTransactionalOrder({
        items: [
          { productSku: "PACK-JEB", size: "M", qty: 2 },
          { productSku: "TSHIRT-JEB", size: "XL", qty: 1 },
        ],
        buyer: { fullName: "Kossi", phone: "+2290192853450" },
        acceptTerms: true,
      }),
    ).rejects.toThrow(/Stock insuffisant/i);

    // Les 2 PACK-JEB M doivent encore être disponibles
    const ok = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "M", qty: 2 }],
      buyer: { fullName: "Kossi", phone: "+2290192853450" },
      acceptTerms: true,
    });
    expect(ok.order.totalFcfa).toBe(5000);
  });

  it("B5 : double webhook idempotent et B6 : montant altéré ou mauvaise signature rejetés", async () => {
    const secret = "test-webhook-secret-32-bytes-minimum";
    process.env.TICKET_HMAC_SECRET = secret;

    const { order } = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "M", qty: 1 }],
      buyer: { fullName: "Aïcha", phone: "+2290192853450" },
      acceptTerms: true,
    });

    const provider = getPaymentProvider();

    // Mauvaise signature rejetée
    const tamperedBody = JSON.stringify({
      txId: "tx-bad",
      reference: order.reference,
      amount: 2500,
      currency: "XOF",
      status: "paid",
    });
    const invalidEvent = await provider.verifyWebhook(
      new Headers({ "x-jeb-signature": "deadbeef" }),
      tamperedBody,
    );
    expect(invalidEvent).toBeNull();

    // Montant altéré rejeté + alerte audit
    const alteredBody = JSON.stringify({
      txId: "tx-altered",
      reference: order.reference,
      amount: 100,
      currency: "XOF",
      status: "paid",
    });
    const alteredSig = signWebhookPayload(alteredBody, secret);
    const alteredEvent = await provider.verifyWebhook(
      new Headers({ "x-jeb-signature": alteredSig }),
      alteredBody,
    );
    expect(alteredEvent).not.toBeNull();

    const alteredRes = await markMemoryOrderPaidAndRecordPayment({
      reference: alteredEvent!.orderReference,
      provider: alteredEvent!.provider,
      providerTxId: alteredEvent!.providerTxId,
      amountFcfa: alteredEvent!.amountFcfa,
      currency: alteredEvent!.currency,
    });
    expect(alteredRes.ok).toBe(false);
    expect(alteredRes.reason).toBe("AMOUNT_MISMATCH");
    expect(getMemoryAuditAlertsForTest().length).toBe(1);
    expect((await getOrderByReference(order.reference))?.status).toBe("pending");

    // Double webhook valide : idempotent
    const validBody = JSON.stringify({
      txId: "tx-ok-1",
      reference: order.reference,
      amount: 2500,
      currency: "XOF",
      status: "paid",
    });
    const validSig = signWebhookPayload(validBody, secret);
    const validEvent = await provider.verifyWebhook(
      new Headers({ "x-jeb-signature": validSig }),
      validBody,
    );
    expect(validEvent).not.toBeNull();

    const firstCall = await markMemoryOrderPaidAndRecordPayment({
      reference: validEvent!.orderReference,
      provider: validEvent!.provider,
      providerTxId: validEvent!.providerTxId,
      amountFcfa: validEvent!.amountFcfa,
      currency: validEvent!.currency,
    });
    const secondCall = await markMemoryOrderPaidAndRecordPayment({
      reference: validEvent!.orderReference,
      provider: validEvent!.provider,
      providerTxId: validEvent!.providerTxId,
      amountFcfa: validEvent!.amountFcfa,
      currency: validEvent!.currency,
    });

    expect(firstCall.ok).toBe(true);
    expect(firstCall.alreadyProcessed).toBe(false);
    expect(secondCall.ok).toBe(true);
    expect(secondCall.alreadyProcessed).toBe(true);
    expect((await getOrderByReference(order.reference))?.status).toBe("paid");
  });

  it("B7 : expire les commandes pending après 24h et libère le stock", async () => {
    setMemoryVariantStockForTest("PACK-JEB", "S", 1, 0);
    const { order } = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "S", qty: 1 }],
      buyer: { fullName: "Test Exp", phone: "+2290192853450" },
      acceptTerms: true,
    });

    const futureMs = Date.parse(order.expiresAt) + 60_000;
    const expiredCount = await expireStaleOrders(futureMs);
    expect(expiredCount).toBe(1);
    expect((await getOrderByReference(order.reference))?.status).toBe("expired");

    // Le stock S est à nouveau disponible
    const nextOrder = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "S", qty: 1 }],
      buyer: { fullName: "Nouveau", phone: "+2290192853450" },
      acceptTerms: true,
    });
    expect(nextOrder.order.status).toBe("pending");
  });
});
