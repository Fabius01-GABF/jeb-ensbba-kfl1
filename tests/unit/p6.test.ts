import { beforeEach, describe, expect, it } from "vitest";
import { getHomeContent } from "@/lib/data/public-content";
import {
  getEventDayNumber,
  getProgramNowAndNext,
  parseTimeStartMinutes,
  resolveEffectiveNowMs,
} from "@/lib/dates/live-program";
import {
  createTransactionalOrder,
  markOrderPaidWithTickets,
  resetMemoryOrderStoreForTest,
} from "@/lib/orders/order-service";
import {
  buildTokenVerifierHash,
  evaluateOfflineScan,
  getDefaultScanDay,
  parseQrTokenInput,
} from "@/lib/scan/offline-verifier";
import {
  getScanDashboardSnapshot,
  markTicketTshirtCollected,
  resetMemoryScanLogsForTest,
  verifyAndRecordTicketScan,
} from "@/lib/scan/scan-service";
import {
  getTicketsByOrderReference,
  resetMemoryTicketsForTest,
} from "@/lib/tickets/ticket-service";

describe("P6 — Scan QR, mode hors-ligne et mode événement", () => {
  beforeEach(() => {
    resetMemoryOrderStoreForTest();
    resetMemoryTicketsForTest();
    resetMemoryScanLogsForTest();
  });

  async function createPaidPackTicket(holderName = "Aïcha Kossi") {
    const { order } = await createTransactionalOrder({
      items: [{ productSku: "PACK-JEB", size: "M", qty: 1, holderNames: [holderName] }],
      buyer: { fullName: holderName, phone: "+2290192853450" },
      acceptTerms: true,
    });
    await markOrderPaidWithTickets(order.reference, "admin-test-1");
    const tickets = await getTicketsByOrderReference(order.reference);
    return { reference: order.reference, ticket: tickets[0]! };
  }

  it("S1–S4 : scan valide Jour 1, déjà utilisé au 2ᵉ scan, revalide Jour 2 et rejette QR altéré", async () => {
    const { ticket } = await createPaidPackTicket("Gildas Agossou");

    // S1 : QR valide Jour 1 (URL complète)
    const s1 = await verifyAndRecordTicketScan({
      qrInput: ticket.qrUrl,
      day: 1,
      scannedBy: "scanner-1",
      scannedAtIso: "2027-02-05T09:15:00+01:00",
    });
    expect(s1.status).toBe("valid");
    expect(s1.ticket?.holderName).toBe("Gildas Agossou");
    expect(s1.ticket?.hasTshirt).toBe(true);
    expect(s1.ticket?.size).toBe("M");

    // S2 : Même QR re-scanné Jour 1 -> already_used avec heure du premier scan
    const s2 = await verifyAndRecordTicketScan({
      qrInput: `${ticket.code}.${ticket.sig}`,
      day: 1,
      scannedBy: "scanner-2",
      scannedAtIso: "2027-02-05T11:00:00+01:00",
    });
    expect(s2.status).toBe("already_used");
    expect(s2.firstScannedAt).toBe("2027-02-05T09:15:00+01:00");

    // S3 : Même QR scanné Jour 2 -> valid
    const s3 = await verifyAndRecordTicketScan({
      qrInput: ticket.qrUrl,
      day: 2,
      scannedBy: "scanner-1",
      scannedAtIso: "2027-02-06T09:30:00+01:00",
    });
    expect(s3.status).toBe("valid");

    // S4 : QR modifié / signature falsifiée -> invalid
    const fakeSig = "A".repeat(ticket.sig.length);
    const s4 = await verifyAndRecordTicketScan({
      qrInput: `https://jeb2027.vercel.app/t/${ticket.code}.${fakeSig}`,
      day: 1,
      scannedBy: "scanner-1",
    });
    expect(s4.status).toBe("invalid");
  });

  it("S5 & Tee-shirt : billet non payé rejeté et case tee-shirt remis mise à jour", async () => {
    const { ticket } = await createPaidPackTicket("Espérance H.");

    // S5 : format valide mais billet inexistant/non payé
    const unpaidScan = await verifyAndRecordTicketScan({
      qrInput: "JEB-ZZZZ2345.ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      day: 1,
      scannedBy: "scanner-1",
    });
    expect(unpaidScan.status).toBe("invalid");

    // Remise tee-shirt
    const updated = await markTicketTshirtCollected({
      code: ticket.code,
      collected: true,
      actor: "scanner-1",
    });
    expect(updated).toEqual({ ok: true, code: ticket.code, tshirtCollected: true });

    const snap = await getScanDashboardSnapshot(1);
    expect(snap.stats.tshirtsCollectedCount).toBe(1);
    expect(snap.roster[0]?.tshirtCollected).toBe(true);
  });

  it("S6 : vérification cryptographique hors-ligne sans secret HMAC + résolution conflit premier scan gagne", async () => {
    const { ticket } = await createPaidPackTicket("Kévin Dossou");
    const snap = await getScanDashboardSnapshot(1);
    const localScans: Record<string, string> = {};

    expect(parseQrTokenInput(ticket.qrUrl)).toEqual({ code: ticket.code, sig: ticket.sig });
    expect(snap.roster[0]?.verifierHash).toBe(buildTokenVerifierHash(ticket.code, ticket.sig));

    // Scan hors-ligne #1 Jour 1 -> valid
    const offline1 = evaluateOfflineScan({
      qrInput: ticket.qrUrl,
      day: 1,
      roster: snap.roster,
      localScansByCodeDay: localScans,
      nowIso: "2027-02-05T09:10:00+01:00",
    });
    expect(offline1.status).toBe("valid");
    localScans[`${ticket.code}:1`] = offline1.scannedAt;

    // Scan hors-ligne #2 Jour 1 -> already_used
    const offline2 = evaluateOfflineScan({
      qrInput: ticket.qrUrl,
      day: 1,
      roster: snap.roster,
      localScansByCodeDay: localScans,
      nowIso: "2027-02-05T09:20:00+01:00",
    });
    expect(offline2.status).toBe("already_used");
    expect(offline2.firstScannedAt).toBe("2027-02-05T09:10:00+01:00");

    // Synchro de 2 appareils hors-ligne vers serveur : le premier gagne, le second reçoit already_used
    const sync1 = await verifyAndRecordTicketScan({
      qrInput: ticket.qrUrl,
      day: 1,
      scannedBy: "scanner-1",
      scannedAtIso: offline1.scannedAt,
    });
    const sync2 = await verifyAndRecordTicketScan({
      qrInput: ticket.qrUrl,
      day: 1,
      scannedBy: "scanner-2",
      scannedAtIso: offline2.scannedAt,
    });
    expect(sync1.status).toBe("valid");
    expect(sync2.status).toBe("already_used");
    expect(sync2.firstScannedAt).toBe(offline1.scannedAt);
  });

  it("Mode événement : détection jour 1/2, previewDate, Maintenant/Ensuite avec et sans horaires confirmés", async () => {
    const content = await getHomeContent();

    expect(getDefaultScanDay(Date.parse("2027-02-05T10:00:00+01:00"))).toBe(1);
    expect(getDefaultScanDay(Date.parse("2027-02-06T10:00:00+01:00"))).toBe(2);
    expect(getEventDayNumber(Date.parse("2027-02-05T12:00:00+01:00"))).toBe(1);
    expect(getEventDayNumber(Date.parse("2027-02-06T12:00:00+01:00"))).toBe(2);
    expect(getEventDayNumber(Date.parse("2027-02-04T12:00:00+01:00"))).toBeNull();
    expect(parseTimeStartMinutes("09h30 - 11h00")).toBe(570);

    const preview = resolveEffectiveNowMs("?previewDate=2027-02-05T10:30:00%2B01:00");
    const liveUnconfirmed = getProgramNowAndNext({
      nowMs: preview,
      startsAtIso: content.settings.startsAt,
      endsAtIso: content.settings.endsAt,
      days: content.days,
      items: content.programItems,
    });
    expect(liveUnconfirmed.phase).toBe("during");
    expect(liveUnconfirmed.dayNumber).toBe(1);
    expect(liveUnconfirmed.nowItem).not.toBeNull();
    expect(liveUnconfirmed.hasConfirmedSchedule).toBe(false);

    // Avec horaires confirmés
    const liveConfirmed = getProgramNowAndNext({
      nowMs: Date.parse("2027-02-05T10:15:00+01:00"),
      startsAtIso: content.settings.startsAt,
      endsAtIso: content.settings.endsAt,
      days: content.days,
      items: [
        {
          id: "c1",
          daySlug: "vendredi",
          title: "Ouverture",
          type: "conference",
          description: "Accueil",
          timeLabel: "09h00",
          location: "Amphi",
          isTimeConfirmed: true,
        },
        {
          id: "c2",
          daySlug: "vendredi",
          title: "Panel biotech",
          type: "conference",
          description: "Table ronde",
          timeLabel: "10h00",
          location: "Amphi",
          isTimeConfirmed: true,
        },
        {
          id: "c3",
          daySlug: "vendredi",
          title: "Concours",
          type: "concours",
          description: "Pitch",
          timeLabel: "11h30",
          location: "Amphi",
          isTimeConfirmed: true,
        },
      ],
    });
    expect(liveConfirmed.hasConfirmedSchedule).toBe(true);
    expect(liveConfirmed.nowItem?.id).toBe("c2");
    expect(liveConfirmed.nextItem?.id).toBe("c3");
  });
});
