"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  AlertTriangle,
  Camera,
  CameraOff,
  CheckCircle2,
  Download,
  RefreshCw,
  Search,
  Shirt,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  evaluateOfflineScan,
  getDefaultScanDay,
  hasTshirtEntitled,
  type OfflineScanQueueItem,
  type OfflineTicketRosterEntry,
  type RecentScanEntry,
  type ScanDay,
  type ScanEvaluationResult,
  type ScanSummaryStats,
} from "@/lib/scan/offline-verifier";

interface AdminScanClientProps {
  initialStats: ScanSummaryStats;
  initialRoster: OfflineTicketRosterEntry[];
  initialRecentScans: RecentScanEntry[];
}

const LS_ROSTER_KEY = "jeb2027_scan_roster_v1";
const LS_QUEUE_KEY = "jeb2027_scan_queue_v1";
const LS_LOCAL_SCANS_KEY = "jeb2027_scan_local_day_v1";

function playBeep(status: "valid" | "already_used" | "invalid", muted: boolean) {
  if (muted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = status === "valid" ? "sine" : status === "already_used" ? "triangle" : "sawtooth";
    osc.frequency.value = status === "valid" ? 880 : status === "already_used" ? 520 : 240;
    gain.gain.value = 0.14;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (status === "valid" ? 0.14 : 0.28));
  } catch {
    // WebAudio indisponible ou bloqué
  }
}

function triggerVibration(status: "valid" | "already_used" | "invalid") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (status === "valid") navigator.vibrate(90);
  else if (status === "already_used") navigator.vibrate([80, 60, 80]);
  else navigator.vibrate([160, 70, 160]);
}

function formatHour(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Africa/Porto-Novo",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminScanClient({
  initialStats,
  initialRoster,
  initialRecentScans,
}: AdminScanClientProps) {
  const [day, setDay] = useState<ScanDay>(() => getDefaultScanDay());
  const [stats, setStats] = useState<ScanSummaryStats>(initialStats);
  const [roster, setRoster] = useState<OfflineTicketRosterEntry[]>(initialRoster);
  const [recentScans, setRecentScans] = useState<RecentScanEntry[]>(initialRecentScans);
  const [offlineQueue, setOfflineQueue] = useState<OfflineScanQueueItem[]>([]);
  const [localScansByCodeDay, setLocalScansByCodeDay] = useState<Record<string, string>>({});

  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [pausedAfterScan, setPausedAfterScan] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [manualQr, setManualQr] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [lastResult, setLastResult] = useState<ScanEvaluationResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScannedQrRef = useRef<{ value: string; at: number }>({ value: "", at: 0 });

  // Enregistrement Service Worker PWA + état réseau + restauration cache local
  useEffect(() => {
    setIsOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    try {
      const savedRoster = localStorage.getItem(LS_ROSTER_KEY);
      if (savedRoster) {
        const parsed = JSON.parse(savedRoster) as OfflineTicketRosterEntry[];
        if (Array.isArray(parsed) && parsed.length > 0 && initialRoster.length === 0) {
          setRoster(parsed);
        }
      }
      const savedQueue = localStorage.getItem(LS_QUEUE_KEY);
      if (savedQueue) {
        setOfflineQueue(JSON.parse(savedQueue) as OfflineScanQueueItem[]);
      }
      const savedLocal = localStorage.getItem(LS_LOCAL_SCANS_KEY);
      if (savedLocal) {
        setLocalScansByCodeDay(JSON.parse(savedLocal) as Record<string, string>);
      }
    } catch {
      // Stockage local corrompu ignoré
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [initialRoster.length]);

  useEffect(() => {
    try {
      if (roster.length > 0) {
        localStorage.setItem(LS_ROSTER_KEY, JSON.stringify(roster));
      }
    } catch {
      // Quota localStorage plein
    }
  }, [roster]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_QUEUE_KEY, JSON.stringify(offlineQueue));
    } catch {
      // Quota localStorage plein
    }
  }, [offlineQueue]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LOCAL_SCANS_KEY, JSON.stringify(localScansByCodeDay));
    } catch {
      // Quota localStorage plein
    }
  }, [localScansByCodeDay]);

  const refreshSnapshot = useCallback(async (targetDay: ScanDay) => {
    try {
      const res = await fetch(`/api/scan?day=${targetDay}`, { cache: "no-store" });
      if (!res.ok) return;
      const body = (await res.json()) as {
        ok?: boolean;
        data?: {
          stats: ScanSummaryStats;
          roster: OfflineTicketRosterEntry[];
          recentScans: RecentScanEntry[];
        };
      };
      if (body.ok && body.data) {
        setStats(body.data.stats);
        setRoster(body.data.roster);
        setRecentScans(body.data.recentScans);
        setStatusMessage(`Liste hors-ligne actualisée (${body.data.roster.length} billets payés).`);
      }
    } catch {
      setStatusMessage("Hors-ligne : utilisation du cache local.");
    }
  }, []);

  useEffect(() => {
    if (isOnline) {
      void refreshSnapshot(day);
    } else {
      const expected = roster.filter((r) => ((day === 1 ? 1 : 2) & r.daysMask) !== 0).length;
      const scanned = roster.filter((r) =>
        Boolean(
          localScansByCodeDay[`${r.code}:${day}`] ??
          (day === 1 ? r.scannedDay1At : r.scannedDay2At),
        ),
      ).length;
      setStats((prev) => ({
        ...prev,
        day,
        expectedCount: expected,
        scannedCount: scanned,
      }));
    }
  }, [day, isOnline, localScansByCodeDay, refreshSnapshot, roster]);

  const syncQueue = useCallback(async () => {
    const pending = offlineQueue.filter((q) => !q.synced);
    if (pending.length === 0 || !navigator.onLine) return;

    setSyncing(true);
    let syncedCount = 0;

    try {
      const updated = [...offlineQueue];
      for (let i = 0; i < updated.length; i++) {
        const item = updated[i]!;
        if (item.synced) continue;
        try {
          const res = await fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "scan",
              qr: item.qr,
              day: item.day,
              scannedAt: item.scannedAt,
            }),
          });
          if (res.ok) {
            updated[i] = { ...item, synced: true, syncError: null };
            syncedCount += 1;
          }
        } catch {
          // Conserver dans la file
        }
      }
      setOfflineQueue(updated);
      if (syncedCount > 0) {
        setStatusMessage(`${syncedCount} scan(s) hors-ligne synchronisé(s) avec le serveur.`);
        await refreshSnapshot(day);
      }
    } finally {
      setSyncing(false);
    }
  }, [day, offlineQueue, refreshSnapshot]);

  useEffect(() => {
    if (isOnline && offlineQueue.some((q) => !q.synced)) {
      void syncQueue();
    }
  }, [isOnline, offlineQueue, syncQueue]);

  const processQrSubmission = useCallback(
    async (qrValue: string) => {
      const trimmed = qrValue.trim();
      if (!trimmed) return;

      const now = Date.now();
      if (lastScannedQrRef.current.value === trimmed && now - lastScannedQrRef.current.at < 2200) {
        return;
      }
      lastScannedQrRef.current = { value: trimmed, at: now };

      setPausedAfterScan(true);
      window.setTimeout(() => setPausedAfterScan(false), 1800);

      if (navigator.onLine) {
        try {
          const res = await fetch("/api/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "scan", qr: trimmed, day }),
          });
          const body = (await res.json()) as {
            ok?: boolean;
            data?: ScanEvaluationResult;
            error?: { message?: string };
          };

          if (body.ok && body.data) {
            setLastResult(body.data);
            playBeep(body.data.status, muted);
            triggerVibration(body.data.status);

            if (body.data.status === "valid" && body.data.ticket) {
              const code = body.data.ticket.code;
              setLocalScansByCodeDay((prev) => ({
                ...prev,
                [`${code}:${day}`]: body.data!.scannedAt,
              }));
            }
            void refreshSnapshot(day);
            return;
          }
        } catch {
          // Basculer en évaluation hors-ligne si requête échoue
        }
      }

      const offlineResult = evaluateOfflineScan({
        qrInput: trimmed,
        day,
        roster,
        localScansByCodeDay,
      });

      setLastResult(offlineResult);
      playBeep(offlineResult.status, muted);
      triggerVibration(offlineResult.status);

      if (offlineResult.status === "valid" && offlineResult.ticket) {
        const key = `${offlineResult.ticket.code}:${day}`;
        setLocalScansByCodeDay((prev) => ({ ...prev, [key]: offlineResult.scannedAt }));
        setOfflineQueue((prev) => [
          {
            id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            qr: trimmed,
            day,
            scannedAt: offlineResult.scannedAt,
            localStatus: offlineResult.status,
            holderName: offlineResult.ticket?.holderName ?? null,
            synced: false,
          },
          ...prev,
        ]);
      }
    },
    [day, localScansByCodeDay, muted, refreshSnapshot, roster],
  );

  // Boucle caméra + jsQR
  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Caméra non supportée sur ce navigateur. Utilise la saisie manuelle.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setCameraError(
        "Accès caméra refusé ou indisponible. Vérifie les permissions ou saisis le code.",
      );
      stopCamera();
    }
  }, [stopCamera]);

  useEffect(() => {
    if (!cameraActive) return;

    const tick = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (
        video &&
        canvas &&
        video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
        !pausedAfterScan
      ) {
        const w = video.videoWidth;
        const h = video.videoHeight;
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const imageData = ctx.getImageData(0, 0, w, h);
            const detected = jsQR(imageData.data, w, h, { inversionAttempts: "dontInvert" });
            if (detected?.data) {
              void processQrSubmission(detected.data);
            }
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [cameraActive, pausedAfterScan, processQrSubmission]);

  async function toggleTshirtCollected(code: string, nextValue: boolean) {
    setRoster((prev) =>
      prev.map((r) => (r.code === code ? { ...r, tshirtCollected: nextValue } : r)),
    );
    if (lastResult?.ticket?.code === code) {
      setLastResult((prev) =>
        prev?.ticket ? { ...prev, ticket: { ...prev.ticket, tshirtCollected: nextValue } } : prev,
      );
    }

    if (!navigator.onLine) {
      setStatusMessage("Remise tee-shirt enregistrée localement (synchronisation requise).");
      return;
    }

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "tshirt", code, collected: nextValue }),
      });
      if (res.ok) {
        void refreshSnapshot(day);
      }
    } catch {
      setStatusMessage("Erreur réseau lors de l'enregistrement tee-shirt.");
    }
  }

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return roster
      .filter(
        (r) =>
          r.holderName.toLowerCase().includes(q) ||
          r.code.toLowerCase().includes(q) ||
          r.orderReference.toLowerCase().includes(q),
      )
      .slice(0, 8);
  }, [roster, searchQuery]);

  const pendingSyncCount = offlineQueue.filter((q) => !q.synced).length;

  return (
    <div className="space-y-5">
      {/* En-tête & contrôles réseau / jour */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1
              className="text-[length:var(--text-xl)] font-extrabold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Scan entrée JEB 2027 (PWA)
            </h1>
            <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
              Vérification cryptographique · 1 entrée valide par jour · mode hors-ligne embarqué
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={isOnline ? "green" : "amber"}>
              {isOnline ? (
                <span className="inline-flex items-center gap-1">
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  En ligne
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Hors-ligne ({roster.length} billets)
                </span>
              )}
            </Badge>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setMuted((m) => !m)}
              className="!min-h-[40px] !px-3"
              aria-label={muted ? "Activer le bip sonore" : "Couper le bip sonore"}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="text-xs">{muted ? "Muet" : "Son actif"}</span>
            </Button>
          </div>
        </div>

        {/* Sélecteur Jour 1 / Jour 2 + actions hors-ligne */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
          <div className="flex gap-2" role="group" aria-label="Sélection du jour de scan">
            <Button
              type="button"
              variant={day === 1 ? "primary" : "secondary"}
              onClick={() => setDay(1)}
              className="!min-h-[44px]"
            >
              Jour 1 · Ven. 5 fév.
            </Button>
            <Button
              type="button"
              variant={day === 2 ? "primary" : "secondary"}
              onClick={() => setDay(2)}
              className="!min-h-[44px]"
            >
              Jour 2 · Sam. 6 fév.
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => void refreshSnapshot(day)}
              className="!min-h-[44px]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Pré-charger ({roster.length})
            </Button>
            {pendingSyncCount > 0 && (
              <Button
                type="button"
                variant="accent"
                onClick={() => void syncQueue()}
                disabled={!isOnline || syncing}
                className="!min-h-[44px]"
              >
                <RefreshCw
                  className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                Synchroniser ({pendingSyncCount})
              </Button>
            )}
          </div>
        </div>

        {statusMessage && (
          <p className="text-[length:var(--text-xs)] font-semibold text-[var(--primary)]">
            {statusMessage}
          </p>
        )}
      </Card>

      {/* Compteurs du jour */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-3.5">
          <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Entrées Jour {day}</p>
          <p className="mt-1 text-[length:var(--text-2xl)] font-extrabold text-[var(--primary)] tabular-nums">
            {stats.scannedCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Attendus</p>
          <p className="mt-1 text-[length:var(--text-2xl)] font-extrabold tabular-nums">
            {stats.expectedCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs font-bold text-[var(--text-muted)] uppercase">Tee-shirts remis</p>
          <p className="mt-1 text-[length:var(--text-2xl)] font-extrabold text-[var(--secondary)] tabular-nums">
            {stats.tshirtsCollectedCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-xs font-bold text-[var(--text-muted)] uppercase">File synchro</p>
          <p className="mt-1 text-[length:var(--text-2xl)] font-extrabold tabular-nums">
            {pendingSyncCount}
          </p>
        </Card>
      </div>

      {/* Résultat plein écran / bannière d'état (couleur + icône + texte) */}
      {lastResult && (
        <div
          role="status"
          aria-live="assertive"
          className={`rounded-[var(--radius-lg)] border-2 p-5 shadow-[var(--shadow-md)] ${
            lastResult.status === "valid"
              ? "border-[var(--jeb-green-700)] bg-[var(--jeb-green-100)] text-[var(--jeb-ink-900)]"
              : lastResult.status === "already_used"
                ? "border-[var(--jeb-amber-400)] bg-[#FEF3C7] text-[var(--jeb-ink-900)]"
                : "border-[var(--jeb-red-600)] bg-[var(--jeb-red-100)] text-[var(--jeb-ink-900)]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {lastResult.status === "valid" ? (
                <CheckCircle2
                  className="mt-0.5 h-8 w-8 shrink-0 text-[var(--jeb-green-700)]"
                  aria-hidden="true"
                />
              ) : lastResult.status === "already_used" ? (
                <AlertTriangle
                  className="mt-0.5 h-8 w-8 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 h-8 w-8 shrink-0 text-[var(--jeb-red-600)]"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-1">
                <p
                  className="text-[length:var(--text-xl)] font-extrabold uppercase"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {lastResult.status === "valid"
                    ? "VALIDE — Accès autorisé"
                    : lastResult.status === "already_used"
                      ? "DÉJÀ UTILISÉ"
                      : "INVALIDE — Refuser"}
                </p>
                <p className="text-[length:var(--text-sm)] font-semibold">{lastResult.reason}</p>
                {lastResult.firstScannedAt && (
                  <p className="text-xs font-bold">
                    Premier scan enregistré à : {formatHour(lastResult.firstScannedAt)}
                  </p>
                )}
              </div>
            </div>

            {lastResult.ticket && (
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-elevated)] px-4 py-3 text-[length:var(--text-sm)] shadow-[var(--shadow-sm)]">
                <p className="font-extrabold">{lastResult.ticket.holderName}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {lastResult.ticket.productName}
                  {lastResult.ticket.size ? ` · Taille ${lastResult.ticket.size}` : ""}
                </p>
                <p className="mt-0.5 font-mono text-xs">{lastResult.ticket.code}</p>

                {lastResult.ticket.hasTshirt && (
                  <div className="mt-2.5 border-t border-[var(--border)] pt-2">
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={lastResult.ticket.tshirtCollected}
                        onChange={(e) =>
                          void toggleTshirtCollected(lastResult.ticket!.code, e.target.checked)
                        }
                        className="h-5 w-5 accent-[var(--primary)]"
                      />
                      <Shirt className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                      Tee-shirt remis {lastResult.ticket.size ? `(${lastResult.ticket.size})` : ""}
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Caméra + saisie manuelle */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold">Caméra QR arrière</h2>
            {!cameraActive ? (
              <Button type="button" variant="primary" onClick={() => void startCamera()}>
                <Camera className="h-4 w-4" aria-hidden="true" />
                Activer la caméra
              </Button>
            ) : (
              <Button type="button" variant="secondary" onClick={stopCamera}>
                <CameraOff className="h-4 w-4" aria-hidden="true" />
                Arrêter
              </Button>
            )}
          </div>

          {cameraError && (
            <p className="rounded-[var(--radius-md)] bg-[var(--jeb-red-100)] p-3 text-xs font-semibold text-[var(--danger)]">
              {cameraError}
            </p>
          )}

          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-md)] bg-[var(--jeb-navy-950)]">
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full object-cover"
              aria-label="Flux caméra pour lecture des billets QR"
            />
            <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-[var(--jeb-white)]">
                <Camera className="h-10 w-10 opacity-70" aria-hidden="true" />
                <p className="text-[length:var(--text-sm)] font-semibold">
                  Appuie sur « Activer la caméra » pour scanner les QR codes des participants.
                </p>
              </div>
            )}
            {cameraActive && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-8 rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--jeb-amber-400)]"
              />
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void processQrSubmission(manualQr);
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="manual-qr" className="sr-only">
              Saisir ou coller un lien/code billet QR
            </label>
            <input
              id="manual-qr"
              type="text"
              value={manualQr}
              onChange={(e) => setManualQr(e.target.value)}
              placeholder="Coller URL QR ou code JEB-XXXXXXXX.SIGNATURE"
              className="min-h-[44px] flex-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 text-[length:var(--text-sm)]"
            />
            <Button type="submit" variant="primary" className="shrink-0">
              Vérifier ce QR
            </Button>
          </form>
        </Card>

        {/* Recherche manuelle participant / liste préchargée */}
        <Card className="space-y-4 lg:col-span-5">
          <div className="space-y-1">
            <h2 className="font-bold">Recherche manuelle (plan B)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Si l&apos;écran du participant est fissuré : cherche par nom, code billet ou
              référence.
            </p>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute top-3.5 left-3 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nom, JEB-XXXX ou JEB-27-..."
              aria-label="Rechercher un participant dans la liste préchargée"
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--bg-elevated)] pr-3.5 pl-9 text-[length:var(--text-sm)]"
            />
          </div>

          {filteredRoster.length > 0 ? (
            <ul className="space-y-2">
              {filteredRoster.map((r) => {
                const already = Boolean(
                  localScansByCodeDay[`${r.code}:${day}`] ??
                  (day === 1 ? r.scannedDay1At : r.scannedDay2At),
                );
                return (
                  <li
                    key={r.code}
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border)] p-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold">{r.holderName}</p>
                      <p className="text-[var(--text-muted)]">
                        {r.code} · {r.productName}
                        {r.size ? ` (${r.size})` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={already ? "amber" : "green"}>
                        {already ? "Scanné" : "Prêt"}
                      </Badge>
                      {hasTshirtEntitled(r.productName, r.size) && (
                        <button
                          type="button"
                          onClick={() => void toggleTshirtCollected(r.code, !r.tshirtCollected)}
                          className={`min-h-[36px] rounded-[var(--radius-sm)] border px-2 font-bold ${
                            r.tshirtCollected
                              ? "border-[var(--jeb-green-700)] bg-[var(--jeb-green-100)] text-[var(--jeb-green-700)]"
                              : "border-[var(--border)] text-[var(--text-muted)]"
                          }`}
                        >
                          {r.tshirtCollected ? "T-shirt OK" : "Remettre"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              {searchQuery
                ? "Aucun participant trouvé dans la liste pré-chargée."
                : "Derniers passages enregistrés ce jour :"}
            </p>
          )}

          {!searchQuery && recentScans.length > 0 && (
            <ul className="space-y-1.5 border-t border-[var(--border)] pt-3">
              {recentScans.slice(0, 6).map((s) => (
                <li key={s.id} className="flex items-center justify-between text-xs">
                  <span className="truncate font-semibold">
                    {s.holderName} ({s.code})
                  </span>
                  <span className="text-[var(--text-muted)] tabular-nums">
                    {formatHour(s.scannedAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
