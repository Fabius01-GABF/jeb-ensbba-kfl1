import crypto from "node:crypto";
import { buildMultiItemWhatsAppUrl, type OrderRecord } from "@/lib/orders/order-service";

export interface PaymentInitResult {
  mode: "manual";
  checkoutUrl?: string;
  whatsappUrl: string;
}

export interface VerifiedWebhookEvent {
  provider: string;
  providerTxId: string;
  orderReference: string;
  amountFcfa: number;
  currency: string;
  status: "paid" | "failed";
  raw: Record<string, unknown>;
}

export interface PaymentProvider {
  readonly name: string;
  init(order: OrderRecord): Promise<PaymentInitResult>;
  verifyWebhook(headers: Headers, rawBody: string): Promise<VerifiedWebhookEvent | null>;
}

export function signWebhookPayload(rawBody: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
}

function safeHexEqual(a: string, b: string): boolean {
  const cleanA = a.replace(/^sha256=/i, "").trim();
  const cleanB = b.replace(/^sha256=/i, "").trim();
  const bufA = Buffer.from(cleanA, "utf8");
  const bufB = Buffer.from(cleanB, "utf8");
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Fournisseur par défaut conforme à la décision BSFE :
 * tout règlement renvoie un message WhatsApp pré-rempli vers les numéros officiels.
 */
export class ManualWhatsAppPaymentProvider implements PaymentProvider {
  readonly name = "manual";

  async init(order: OrderRecord): Promise<PaymentInitResult> {
    return {
      mode: "manual",
      whatsappUrl: buildMultiItemWhatsAppUrl(order),
    };
  }

  async verifyWebhook(headers: Headers, rawBody: string): Promise<VerifiedWebhookEvent | null> {
    const secret =
      process.env.FEDAPAY_WEBHOOK_SECRET ||
      process.env.KKIAPAY_SECRET ||
      process.env.TICKET_HMAC_SECRET;
    if (!secret) return null;

    const sig =
      headers.get("x-jeb-signature") ||
      headers.get("x-fedapay-signature") ||
      headers.get("x-kkiapay-secret") ||
      "";
    const expected = signWebhookPayload(rawBody, secret);

    if (!safeHexEqual(sig, expected)) {
      return null;
    }

    const parsed = JSON.parse(rawBody) as {
      txId?: string;
      reference?: string;
      amount?: number;
      currency?: string;
      status?: string;
    };

    if (
      !parsed.txId ||
      !parsed.reference ||
      typeof parsed.amount !== "number" ||
      !parsed.currency
    ) {
      return null;
    }

    return {
      provider: this.name,
      providerTxId: parsed.txId,
      orderReference: parsed.reference,
      amountFcfa: Math.round(parsed.amount),
      currency: parsed.currency,
      status: parsed.status === "paid" ? "paid" : "failed",
      raw: parsed as Record<string, unknown>,
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new ManualWhatsAppPaymentProvider();
}
