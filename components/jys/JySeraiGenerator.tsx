"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  Check,
  Copy,
  Download,
  FlipHorizontal2,
  ImagePlus,
  Lock,
  MessageCircle,
  RotateCcw,
  Share2,
  Ticket,
  ZoomIn,
} from "lucide-react";
import { OfflineRegistrar } from "@/components/jys/OfflineRegistrar";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextInput } from "@/components/ui/FormFields";
import {
  ensurePosterFontsLoaded,
  exportCanvasToPngBlob,
  preloadBrandAssets,
  renderPosterToCanvas,
} from "@/lib/jys/canvas-renderer";
import { buildPosterFilename, buildShareCaption, computeImageDrawRect } from "@/lib/jys/geometry";
import { loadLocalPhoto, type LoadedUserPhoto } from "@/lib/jys/image-loader";
import {
  type CropState,
  DEFAULT_CROP,
  DEFAULT_POSTER_CONFIG,
  FILIERE_META,
  type FiliereCode,
  FORMAT_DIMENSIONS,
  type PosterConfig,
  type PosterFormat,
  type PosterStatus,
  type PosterTemplate,
  PROMO_OPTIONS,
  type PromoCode,
  STATUS_META,
  TEMPLATE_OPTIONS,
} from "@/lib/jys/types";
import { buildWhatsAppUrl } from "@/lib/format/whatsapp";

const STORAGE_KEY = "jeb2027_jys_prefs_v1";

interface JySeraiGeneratorProps {
  initialCount: number;
  siteUrl: string;
}

export function JySeraiGenerator({ initialCount, siteUrl }: JySeraiGeneratorProps) {
  const [config, setConfig] = useState<PosterConfig>(DEFAULT_POSTER_CONFIG);
  const [crop, setCrop] = useState<CropState>(DEFAULT_CROP);
  const [photo, setPhoto] = useState<LoadedUserPhoto | null>(null);
  const [loadingPhoto, setLoadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ firstName?: string; lastName?: string }>({});
  const [dragOver, setDragOver] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [shareFallbackNotice, setShareFallbackNotice] = useState<string | null>(null);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [createdCount, setCreatedCount] = useState<number>(initialCount);
  const [fontsReady, setFontsReady] = useState(false);
  const [logosReady, setLogosReady] = useState<{
    ensbba: HTMLImageElement | null;
    bsfe: HTMLImageElement | null;
  }>({ ensbba: null, bsfe: null });

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  // Suivi pointeurs (glisser + pincer à 2 doigts)
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);

  const shareCaption = useMemo(() => buildShareCaption(siteUrl), [siteUrl]);

  // Restaurer les préférences textuelles (JAMAIS la photo) depuis localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PosterConfig>;
        setConfig((prev) => ({
          ...prev,
          firstName:
            typeof parsed.firstName === "string" ? parsed.firstName.slice(0, 18) : prev.firstName,
          lastName:
            typeof parsed.lastName === "string" ? parsed.lastName.slice(0, 18) : prev.lastName,
          filiere: parsed.filiere && parsed.filiere in FILIERE_META ? parsed.filiere : prev.filiere,
          promo:
            parsed.promo && PROMO_OPTIONS.some((p) => p.value === parsed.promo)
              ? parsed.promo
              : prev.promo,
          status: parsed.status && parsed.status in STATUS_META ? parsed.status : prev.status,
          template:
            parsed.template && TEMPLATE_OPTIONS.some((t) => t.id === parsed.template)
              ? parsed.template
              : prev.template,
          format:
            parsed.format === "square" || parsed.format === "story" ? parsed.format : prev.format,
        }));
      }
    } catch {
      // localStorage indisponible (navigation privée stricte)
    }
  }, []);

  // Sauvegarder les préférences textuelles (JAMAIS la photo)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignorer
    }
  }, [config]);

  // Précharger polices + logos SVG
  useEffect(() => {
    let active = true;
    Promise.all([ensurePosterFontsLoaded(), preloadBrandAssets()]).then(([, logos]) => {
      if (!active) return;
      setLogosReady(logos);
      setFontsReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Rafraîchir le compteur depuis l'API
  useEffect(() => {
    fetch("/api/jys/count")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { ok?: boolean; data?: { count?: number } } | null) => {
        if (json?.ok && typeof json.data?.count === "number") {
          setCreatedCount(json.data.count);
        }
      })
      .catch(() => undefined);
  }, []);

  // Rendu temps réel dans le canvas d'aperçu
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    const frameId = window.requestAnimationFrame(() => {
      renderPosterToCanvas({
        canvas,
        config,
        photo: photo?.canvas ?? null,
        crop,
        logos: logosReady,
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [config, photo, crop, logosReady, fontsReady]);

  const handleFileSelected = useCallback(async (file: File | undefined | null) => {
    if (!file) return;
    setLoadingPhoto(true);
    setPhotoError(null);
    setShareFallbackNotice(null);

    try {
      const loaded = await loadLocalPhoto(file);
      setPhoto(loaded);
      setCrop(DEFAULT_CROP);
      setStatusMessage("Photo chargée localement sur ton appareil.");
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Impossible de charger cette photo.");
    } finally {
      setLoadingPhoto(false);
    }
  }, []);

  const clampCrop = useCallback(
    (nextCrop: CropState): CropState => {
      if (!photo) return nextCrop;
      const frameW = config.format === "story" ? 620 : 420;
      const frameH = config.format === "story" ? 620 : 440;
      const rect = computeImageDrawRect(photo.canvas.width, photo.canvas.height, frameW, frameH, {
        ...nextCrop,
        offsetX: 0,
        offsetY: 0,
      });
      return {
        ...nextCrop,
        zoom: Math.min(3, Math.max(1, nextCrop.zoom)),
        offsetX: Math.max(-rect.maxOffsetX, Math.min(rect.maxOffsetX, nextCrop.offsetX)),
        offsetY: Math.max(-rect.maxOffsetY, Math.min(rect.maxOffsetY, nextCrop.offsetY)),
      };
    },
    [photo, config.format],
  );

  // Gestes sur le canvas (déplacer + pincer pour zoomer)
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dx = pts[0]!.x - pts[1]!.x;
      const dy = pts[0]!.y - pts[1]!.y;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = crop.zoom;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo || !activePointersRef.current.has(e.pointerId)) return;

    const prev = activePointersRef.current.get(e.pointerId)!;
    const dxCss = e.clientX - prev.x;
    const dyCss = e.clientY - prev.y;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      const nextZoom = pinchStartZoomRef.current * (dist / Math.max(1, pinchStartDistRef.current));
      setCrop((curr) => clampCrop({ ...curr, zoom: nextZoom }));
      return;
    }

    if (activePointersRef.current.size === 1) {
      const rect = e.currentTarget.getBoundingClientRect();
      const logicalW = FORMAT_DIMENSIONS[config.format].width;
      const scale = logicalW / Math.max(1, rect.width);
      const signedDx = crop.mirror ? -dxCss : dxCss;

      setCrop((curr) =>
        clampCrop({
          ...curr,
          offsetX: curr.offsetX + signedDx * scale,
          offsetY: curr.offsetY + dyCss * scale,
        }),
      );
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
  };

  const validateFields = (): boolean => {
    const errors: { firstName?: string; lastName?: string } = {};
    if (!config.firstName.trim()) {
      errors.firstName = "Indique ton prénom.";
    }
    if (!config.lastName.trim()) {
      errors.lastName = "Indique ton nom.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const recordAnonymousCount = async () => {
    try {
      const res = await fetch("/api/jys/count", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: config.template,
          format: config.format,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; data?: { count?: number } };
        if (json.ok && typeof json.data?.count === "number") {
          setCreatedCount(json.data.count);
        }
      }
    } catch {
      // Hors-ligne ou réseau lent : ne jamais bloquer l'export local
    }
  };

  const generateExportBlob = async (): Promise<{ blob: Blob; filename: string } | null> => {
    if (!photo) {
      setPhotoError("Importe d'abord ta photo à l'étape 1.");
      return null;
    }
    if (!validateFields()) {
      return null;
    }

    await ensurePosterFontsLoaded();
    const offscreen = document.createElement("canvas");
    renderPosterToCanvas({
      canvas: offscreen,
      config,
      photo: photo.canvas,
      crop,
      logos: logosReady,
    });
    const blob = await exportCanvasToPngBlob(offscreen);
    const filename = buildPosterFilename(config.firstName, config.lastName);
    return { blob, filename };
  };

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownload = async () => {
    setExporting(true);
    setShareFallbackNotice(null);
    try {
      const result = await generateExportBlob();
      if (!result) return;
      triggerBlobDownload(result.blob, result.filename);
      setStatusMessage("Affiche prête !");
      void recordAnonymousCount();
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Erreur lors de l'export PNG.");
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async () => {
    setExporting(true);
    setShareFallbackNotice(null);
    try {
      const result = await generateExportBlob();
      if (!result) return;

      const file = new File([result.blob], result.filename, { type: "image/png" });
      const navWithShare = navigator as Navigator & {
        canShare?: (data: ShareData) => boolean;
      };

      if (
        typeof navWithShare.share === "function" &&
        typeof navWithShare.canShare === "function" &&
        navWithShare.canShare({ files: [file] })
      ) {
        await navWithShare.share({
          files: [file],
          title: "J'y serai — JEB 2027",
          text: shareCaption,
        });
        setStatusMessage("Affiche prête et partagée !");
        void recordAnonymousCount();
        return;
      }

      // Repli : téléchargement + notice + bouton WhatsApp
      triggerBlobDownload(result.blob, result.filename);
      setShareFallbackNotice(
        "Ton navigateur ne permet pas le partage direct : l'image vient d'être téléchargée, publie-la puis partage le message sur WhatsApp.",
      );
      setStatusMessage("Affiche prête !");
      void recordAnonymousCount();
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setPhotoError(err instanceof Error ? err.message : "Erreur lors du partage.");
    } finally {
      setExporting(false);
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(shareCaption);
      setCopiedCaption(true);
      setStatusMessage("Légende copiée !");
      window.setTimeout(() => setCopiedCaption(false), 2500);
    } catch {
      setStatusMessage("Sélectionne le texte manuellement pour le copier.");
    }
  };

  const isStory = config.format === "story";
  const canExport = Boolean(photo) && !loadingPhoto && !exporting;

  return (
    <div className="space-y-6">
      <OfflineRegistrar />

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Colonne Aperçu — sticky en haut sur mobile & desktop */}
        <div className="space-y-3 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="blue">Aperçu en direct</Badge>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--jeb-green-700)]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              100 % sur ton appareil
            </span>
          </div>

          <div className="flex justify-center rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--bg-elevated)] p-3 shadow-[var(--shadow-md)]">
            <canvas
              ref={previewCanvasRef}
              data-testid="jys-preview-canvas"
              aria-label="Aperçu de ton affiche J'y serai"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className={`block rounded-[var(--radius-lg)] border border-[var(--border)] ${
                photo ? "cursor-grab touch-none active:cursor-grabbing" : ""
              } ${isStory ? "aspect-[9/16] max-h-[440px] w-auto" : "aspect-square w-full max-w-[420px]"}`}
            />
          </div>

          {photo ? (
            <p className="text-center text-xs font-medium text-[var(--text-muted)]">
              Astuce : glisse la photo directement sur l&apos;aperçu ou pince pour zoomer.
            </p>
          ) : (
            <p className="text-center text-xs font-medium text-[var(--text-muted)]">
              Importe ta photo ci-dessous pour remplacer la silhouette d&apos;exemple.
            </p>
          )}

          {createdCount > 0 && (
            <p
              data-testid="jys-counter"
              className="text-center text-[length:var(--text-sm)] font-bold text-[var(--primary)]"
            >
              {createdCount === 1
                ? "1 affiche déjà créée"
                : `Plus de ${createdCount} affiches créées`}
            </p>
          )}
        </div>

        {/* Colonne Contrôles — 3 étapes + sortie */}
        <div className="space-y-6 lg:col-span-7">
          {/* ÉTAPE 1 — Photo */}
          <Card
            className={`space-y-4 transition ${
              dragOver
                ? "border-2 border-dashed border-[var(--primary)] bg-[var(--jeb-blue-100)]"
                : ""
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              void handleFileSelected(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-extrabold text-[var(--jeb-white)]">
                1
              </span>
              <h2 className="text-[length:var(--text-lg)] font-bold">Ta photo</h2>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*,.heic,.heif"
                className="sr-only"
                aria-label="Choisir une photo depuis la galerie"
                onChange={(e) => {
                  void handleFileSelected(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <input
                ref={selfieInputRef}
                type="file"
                accept="image/*"
                capture="user"
                className="sr-only"
                aria-label="Prendre un selfie avec la caméra"
                onChange={(e) => {
                  void handleFileSelected(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />

              <Button
                variant="primary"
                loading={loadingPhoto}
                onClick={() => galleryInputRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                Choisir une photo
              </Button>
              <Button
                variant="secondary"
                disabled={loadingPhoto}
                onClick={() => selfieInputRef.current?.click()}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Prendre un selfie
              </Button>
            </div>

            <p className="text-[length:var(--text-xs)] text-[var(--text-muted)]">
              Formats JPEG, PNG, WebP ou HEIC (max 15 Mo). Glisser-déposer possible sur ordinateur.
              Ta photo reste uniquement sur ton appareil.
            </p>

            {photo?.isLowRes && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--jeb-amber-400)] bg-[#FFF8E6] px-3.5 py-2.5 text-xs font-semibold text-[var(--jeb-ink-900)]"
              >
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[var(--warning)]"
                  aria-hidden="true"
                />
                <span>Photo un peu petite : le rendu peut être flou.</span>
              </div>
            )}

            {photoError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--danger)] bg-[var(--jeb-red-100)] px-3.5 py-2.5 text-xs font-semibold text-[var(--danger)]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{photoError}</span>
              </div>
            )}
          </Card>

          {/* ÉTAPE 2 — Cadrage */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-extrabold text-[var(--jeb-white)]">
                  2
                </span>
                <h2 className="text-[length:var(--text-lg)] font-bold">Ton cadrage</h2>
              </div>
              <span className="text-xs font-bold text-[var(--primary)]">
                {Math.round(crop.zoom * 100)}%
              </span>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="jys-zoom"
                className="flex items-center gap-2 text-[length:var(--text-sm)] font-bold"
              >
                <ZoomIn className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                <span>Zoom</span>
              </label>
              <input
                id="jys-zoom"
                type="range"
                min={100}
                max={300}
                step={5}
                value={Math.round(crop.zoom * 100)}
                disabled={!photo}
                onChange={(e) => {
                  const z = Number(e.target.value) / 100;
                  setCrop((curr) => clampCrop({ ...curr, zoom: z }));
                }}
                className="h-10 w-full cursor-pointer accent-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-45"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="secondary"
                disabled={!photo}
                onClick={() => setCrop(DEFAULT_CROP)}
                className="!min-h-[44px]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Recentrer
              </Button>
              <Button
                variant={crop.mirror ? "primary" : "secondary"}
                disabled={!photo}
                aria-pressed={crop.mirror}
                onClick={() => setCrop((curr) => ({ ...curr, mirror: !curr.mirror }))}
                className="!min-h-[44px]"
              >
                <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                Miroir
              </Button>
            </div>
          </Card>

          {/* ÉTAPE 3 — Infos & Style */}
          <Card className="space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-xs font-extrabold text-[var(--jeb-white)]">
                3
              </span>
              <h2 className="text-[length:var(--text-lg)] font-bold">Ton nom &amp; ton style</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                id="jys-firstname"
                label="Prénom"
                placeholder="Ex. Aïcha"
                maxLength={18}
                required
                value={config.firstName}
                error={formErrors.firstName}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 18);
                  setConfig((c) => ({ ...c, firstName: val }));
                  if (formErrors.firstName && val.trim()) {
                    setFormErrors((err) => ({ ...err, firstName: undefined }));
                  }
                }}
              />
              <TextInput
                id="jys-lastname"
                label="Nom"
                placeholder="Ex. Bello"
                maxLength={18}
                required
                value={config.lastName}
                error={formErrors.lastName}
                onChange={(e) => {
                  const val = e.target.value.slice(0, 18);
                  setConfig((c) => ({ ...c, lastName: val }));
                  if (formErrors.lastName && val.trim()) {
                    setFormErrors((err) => ({ ...err, lastName: undefined }));
                  }
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <SelectField
                id="jys-filiere"
                label="Filière"
                value={config.filiere}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, filiere: e.target.value as FiliereCode }))
                }
                options={(Object.keys(FILIERE_META) as FiliereCode[]).map((code) => ({
                  value: code,
                  label: FILIERE_META[code].label,
                }))}
              />

              <SelectField
                id="jys-promo"
                label="Promotion"
                value={config.promo}
                onChange={(e) => setConfig((c) => ({ ...c, promo: e.target.value as PromoCode }))}
                options={PROMO_OPTIONS}
              />

              <SelectField
                id="jys-status"
                label="Statut"
                value={config.status}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, status: e.target.value as PosterStatus }))
                }
                options={(Object.keys(STATUS_META) as PosterStatus[]).map((key) => ({
                  value: key,
                  label: STATUS_META[key].label,
                }))}
              />
            </div>

            {/* Gabarit */}
            <div className="space-y-2">
              <span className="block text-[length:var(--text-sm)] font-bold">Gabarit</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TEMPLATE_OPTIONS.map((tpl) => {
                  const selected = config.template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-testid={`tpl-${tpl.id}`}
                      aria-pressed={selected}
                      onClick={() =>
                        setConfig((c) => ({ ...c, template: tpl.id as PosterTemplate }))
                      }
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-2 text-[length:var(--text-sm)] font-bold transition ${
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)] shadow-[var(--shadow-sm)]"
                          : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                      }`}
                    >
                      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                      <span>{tpl.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Format */}
            <div className="space-y-2">
              <span className="block text-[length:var(--text-sm)] font-bold">Format</span>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(FORMAT_DIMENSIONS) as PosterFormat[]).map((fmt) => {
                  const selected = config.format === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      data-testid={`fmt-${fmt}`}
                      aria-pressed={selected}
                      onClick={() => setConfig((c) => ({ ...c, format: fmt }))}
                      className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-2 text-[length:var(--text-sm)] font-bold transition ${
                        selected
                          ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--jeb-white)] shadow-[var(--shadow-sm)]"
                          : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text)] hover:bg-[var(--jeb-blue-100)]"
                      }`}
                    >
                      {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                      <span>{FORMAT_DIMENSIONS[fmt].label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* ÉTAPE 4 — Sortie (Téléchargement, Partage, Légende) */}
          <Card className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                variant="primary"
                size="lg"
                disabled={!canExport}
                loading={exporting}
                onClick={() => void handleDownload()}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Télécharger l&apos;affiche
              </Button>
              <Button
                variant="whatsapp"
                size="lg"
                disabled={!canExport}
                loading={exporting}
                onClick={() => void handleShare()}
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Partager
              </Button>
            </div>

            {!photo && (
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Importe d&apos;abord ta photo à l&apos;étape 1 pour activer le téléchargement.
              </p>
            )}

            <div
              aria-live="polite"
              className="min-h-[20px] text-xs font-bold text-[var(--jeb-green-700)]"
            >
              {statusMessage}
            </div>

            {shareFallbackNotice && (
              <div className="space-y-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-3.5 text-xs">
                <p className="font-semibold text-[var(--text)]">{shareFallbackNotice}</p>
                <ButtonLink
                  href={buildWhatsAppUrl("", shareCaption)}
                  variant="whatsapp"
                  size="md"
                  external
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ouvrir WhatsApp avec la légende
                </ButtonLink>
              </div>
            )}

            <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--jeb-ice-50)] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
                  Légende prête à copier
                </span>
                <Button
                  variant="ghost"
                  onClick={() => void handleCopyCaption()}
                  className="!min-h-[36px] !px-3 text-xs"
                >
                  {copiedCaption ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-[var(--jeb-green-700)]"
                        aria-hidden="true"
                      />
                      Copié
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copier
                    </>
                  )}
                </Button>
              </div>
              <p className="text-[length:var(--text-xs)] leading-relaxed text-[var(--text)]">
                {shareCaption}
              </p>
            </div>

            <div className="flex flex-col items-start justify-between gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center">
              <p className="text-[length:var(--text-sm)] font-semibold text-[var(--text-muted)]">
                Affiche prête ? Pense aussi à réserver ta place pour les 5 &amp; 6 février.
              </p>
              <ButtonLink href="/billetterie" variant="secondary" size="md">
                <Ticket className="h-4 w-4" aria-hidden="true" />
                Prendre mon pass
              </ButtonLink>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
