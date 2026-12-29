import { computeImageDrawRect, fitNameLines } from "./geometry";
import {
  type CropState,
  FILIERE_META,
  FORMAT_DIMENSIONS,
  type PosterConfig,
  STATUS_META,
} from "./types";

interface BrandLogos {
  ensbba: HTMLImageElement | null;
  bsfe: HTMLImageElement | null;
  unstim?: HTMLImageElement | null;
}

let logosPromise: Promise<BrandLogos> | null = null;
let fontsPromise: Promise<void> | null = null;

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function preloadBrandAssets(): Promise<BrandLogos> {
  if (!logosPromise) {
    logosPromise = Promise.all([
      loadImageSafe("/brand/ensbba.jpg"),
      loadImageSafe("/brand/bsfe.jpg"),
      loadImageSafe("/brand/unstim.png"),
    ]).then(([ensbba, bsfe, unstim]) => ({ ensbba, bsfe, unstim }));
  }
  return logosPromise;
}

export function ensurePosterFontsLoaded(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) {
    return Promise.resolve();
  }
  if (!fontsPromise) {
    fontsPromise = Promise.allSettled([
      document.fonts.load('800 64px "Bricolage Grotesque"'),
      document.fonts.load('700 28px "Plus Jakarta Sans"'),
      document.fonts.load('600 56px "Caveat"'),
    ]).then(() => undefined);
  }
  return fontsPromise;
}

function getFontFamily(tokenVar: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(tokenVar).trim();
  return resolved || fallback;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const r = w / 2;
  const bottomR = 28;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.arc(x + r, y + r, r, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - bottomR);
  ctx.quadraticCurveTo(x + w, y + h, x + w - bottomR, y + h);
  ctx.lineTo(x + bottomR, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bottomR);
  ctx.closePath();
}

function drawCirclePath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const radius = Math.min(w, h) / 2;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, radius, 0, Math.PI * 2);
  ctx.closePath();
}

function drawTemplateBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  config: PosterConfig,
): void {
  const filiereAccent = FILIERE_META[config.filiere].accent;

  if (config.template === "royal") {
    ctx.fillStyle = "#F3F6FC";
    ctx.fillRect(0, 0, w, h);

    // Vague bleue façon flyer en bas
    ctx.fillStyle = "#1B3FB8";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.bezierCurveTo(w * 0.3, h * 0.64, w * 0.68, h * 0.8, w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#0B1B5C";
    ctx.beginPath();
    ctx.moveTo(0, h * 0.81);
    ctx.bezierCurveTo(w * 0.35, h * 0.75, w * 0.72, h * 0.88, w, h * 0.79);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Accent haut
    ctx.fillStyle = "#E3EAFB";
    ctx.beginPath();
    ctx.arc(w * 0.92, h * 0.08, 170, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (config.template === "science") {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#1F7A3A");
    grad.addColorStop(1, "#0B3A1B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Hélice ADN lumineuse en filigrane
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    for (let strand = 0; strand < 2; strand++) {
      ctx.beginPath();
      for (let y = 80; y <= h - 80; y += 20) {
        const phase = strand === 0 ? 0 : Math.PI;
        const x = w * 0.84 + Math.sin(y * 0.015 + phase) * 58;
        if (y === 80) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (config.template === "nuit") {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#070F3A");
    grad.addColorStop(1, "#0B1B5C");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Hexagones lumineux
    ctx.save();
    ctx.strokeStyle = "rgba(245, 184, 61, 0.2)";
    ctx.lineWidth = 3;
    const centers: Array<[number, number, number]> = [
      [w * 0.14, h * 0.2, 56],
      [w * 0.88, h * 0.28, 72],
      [w * 0.82, h * 0.78, 62],
      [w * 0.18, h * 0.82, 48],
    ];
    for (const [cx, cy, r] of centers) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + r * Math.cos(angle);
        const py = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Filière
  ctx.fillStyle = filiereAccent;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(11, 27, 92, 0.16)";
  ctx.fillRect(0, h * 0.78, w, h * 0.22);

  // Code filière géant en filigrane
  const displayFont = getFontFamily("--font-display", "sans-serif");
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.font = `800 320px ${displayFont}`;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText(config.filiere === "Autre" ? "JEB" : config.filiere, w - 44, h * 0.56);
  ctx.restore();
}

function drawPhotoFrame(
  ctx: CanvasRenderingContext2D,
  frame: { x: number; y: number; w: number; h: number },
  template: PosterConfig["template"],
  photo: HTMLCanvasElement | null,
  crop: CropState,
  isDarkBg: boolean,
): void {
  const buildShapePath = () => {
    if (template === "science") {
      drawCirclePath(ctx, frame.x, frame.y, frame.w, frame.h);
    } else if (template === "nuit") {
      drawArchPath(ctx, frame.x, frame.y, frame.w, frame.h);
    } else {
      drawRoundedRectPath(ctx, frame.x, frame.y, frame.w, frame.h, 36);
    }
  };

  // Ombre douce
  ctx.save();
  ctx.shadowColor = "rgba(11, 27, 92, 0.26)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = isDarkBg ? "#13266B" : "#E3EAFB";
  buildShapePath();
  ctx.fill();
  ctx.restore();

  // Contenu photo ou silhouette
  ctx.save();
  buildShapePath();
  ctx.clip();

  if (photo) {
    const rect = computeImageDrawRect(photo.width, photo.height, frame.w, frame.h, crop);
    ctx.translate(frame.x, frame.y);
    if (crop.mirror) {
      ctx.translate(frame.w, 0);
      ctx.scale(-1, 1);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(photo, rect.dx, rect.dy, rect.dw, rect.dh);
  } else {
    ctx.fillStyle = isDarkBg ? "#19317A" : "#E3EAFB";
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h);

    // Silhouette avatar propre
    const cx = frame.x + frame.w / 2;
    const cy = frame.y + frame.h / 2;
    ctx.fillStyle = isDarkBg ? "rgba(255,255,255,0.28)" : "rgba(27,63,184,0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy - frame.h * 0.12, frame.w * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + frame.h * 0.34, frame.w * 0.32, Math.PI, 0, false);
    ctx.fill();
  }
  ctx.restore();

  // Bordure blanche 8 px
  ctx.save();
  buildShapePath();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();
  ctx.restore();
}

export interface RenderPosterParams {
  canvas: HTMLCanvasElement;
  config: PosterConfig;
  photo: HTMLCanvasElement | null;
  crop: CropState;
  logos?: BrandLogos;
  siteUrlLabel?: string;
}

/**
 * Dessine l'affiche J'y serai complète en haute qualité (1080×1080 ou 1080×1920).
 */
export function renderPosterToCanvas({
  canvas,
  config,
  photo,
  crop,
  logos,
  siteUrlLabel = "jeb2027.vercel.app",
}: RenderPosterParams): void {
  const { width: w, height: h } = FORMAT_DIMENSIONS[config.format];
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const displayFont = getFontFamily("--font-display", "sans-serif");
  const bodyFont = getFontFamily("--font-body", "sans-serif");
  const scriptFont = getFontFamily("--font-script", "cursive");

  const filiereMeta = FILIERE_META[config.filiere];
  const statusMeta = STATUS_META[config.status];

  const isRoyal = config.template === "royal";
  const isFiliereGbb = config.template === "filiere" && filiereMeta.darkText;
  const isDarkBg = !isRoyal && !isFiliereGbb;

  // 1. Fond & 2. Motifs
  drawTemplateBackground(ctx, w, h, config);

  const margin = 64;
  const isStory = config.format === "story";
  const safeTop = isStory ? 250 : margin;
  const safeBottom = isStory ? h - 250 : h - margin;

  // 3. En-tête (logos institutionnels carrés sur pastilles blanches)
  const logoBadgeSize = 54;
  const logoPad = 5;
  const drawLogoBadge = (img: HTMLImageElement | null | undefined, x: number, y: number) => {
    if (!img) return;
    ctx.save();
    drawRoundedRectPath(ctx, x, y, logoBadgeSize, logoBadgeSize, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.drawImage(
      img,
      x + logoPad,
      y + logoPad,
      logoBadgeSize - logoPad * 2,
      logoBadgeSize - logoPad * 2,
    );
    ctx.restore();
  };

  drawLogoBadge(logos?.ensbba, margin, safeTop);
  drawLogoBadge(logos?.bsfe, margin + 66, safeTop);
  drawLogoBadge(logos?.unstim, margin + 132, safeTop);

  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isDarkBg ? "rgba(255,255,255,0.88)" : "#475072";
  ctx.font = `700 22px ${bodyFont}`;
  ctx.fillText("1ʳᵉ ÉDITION", w - margin, safeTop + logoBadgeSize / 2);

  const titleTop = safeTop + logoBadgeSize + 24;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = isDarkBg ? "#FFFFFF" : "#0E1330";
  ctx.font = `800 38px ${displayFont}`;
  ctx.fillText("JOURNÉE DES ÉTUDIANTS", margin, titleTop);

  // Bandeau rouge BIOTECHNOLOGUES (inversé en blanc sur gabarit Filière BM rouge)
  const isRedOnRed = config.template === "filiere" && config.filiere === "BM";
  const bannerY = titleTop + 48;
  const bannerW = 472;
  const bannerH = 56;
  drawRoundedRectPath(ctx, margin, bannerY, bannerW, bannerH, 14);
  ctx.fillStyle = isRedOnRed ? "#FFFFFF" : "#D42B2B";
  ctx.fill();

  ctx.fillStyle = isRedOnRed ? "#D42B2B" : "#FFFFFF";
  ctx.font = `800 36px ${displayFont}`;
  ctx.textBaseline = "middle";
  ctx.fillText("BIOTECHNOLOGUES", margin + 20, bannerY + bannerH / 2 + 2);

  // Thème script
  const themeY = bannerY + bannerH + 14;
  ctx.fillStyle = isDarkBg ? "#F5B83D" : "#1B3FB8";
  ctx.font = `600 32px ${scriptFont}`;
  ctx.textBaseline = "top";
  ctx.fillText("« Science et technologie au service de l'Homme »", margin, themeY);

  // 4. Zone Photo & Texte identité (adaptée Carré vs Story)
  const fullNameInput = [config.firstName.trim(), config.lastName.trim().toUpperCase()]
    .filter(Boolean)
    .join(" ");

  if (isStory) {
    // Story (1080×1920) : photo centrée large puis bloc identité dessous
    const frameSize = 620;
    const frameX = (w - frameSize) / 2;
    const frameY = themeY + 86;
    drawPhotoFrame(
      ctx,
      { x: frameX, y: frameY, w: frameSize, h: frameSize },
      config.template,
      photo,
      crop,
      isDarkBg,
    );

    const textStartY = frameY + frameSize + 52;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = isRoyal ? "#D42B2B" : "#F5B83D";
    ctx.font = `600 68px ${scriptFont}`;
    ctx.fillText(statusMeta.headline, w / 2, textStartY);

    const fitted = fitNameLines(
      (txt, sz) => {
        ctx.font = `800 ${sz}px ${displayFont}`;
        return ctx.measureText(txt).width;
      },
      fullNameInput,
      w - margin * 2,
      72,
    );

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${fitted.fontSize}px ${displayFont}`;
    const nameY = textStartY + 80;
    fitted.lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, nameY + idx * (fitted.fontSize * 1.12));
    });

    // Pastille filière / promo
    const pillY = nameY + fitted.lines.length * (fitted.fontSize * 1.12) + 26;
    const badgeLabel =
      config.filiere === "Autre" ? statusMeta.label : `${config.filiere} · Promo ${config.promo}`;
    ctx.font = `700 28px ${bodyFont}`;
    const pillW = Math.min(w - margin * 2, ctx.measureText(badgeLabel).width + 56);
    const pillX = (w - pillW) / 2;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, 54, 999);
    ctx.fillStyle = config.template === "filiere" ? "#FFFFFF" : filiereMeta.accent;
    ctx.fill();

    ctx.fillStyle =
      config.template === "filiere" ? "#0E1330" : filiereMeta.darkText ? "#0E1330" : "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, w / 2, pillY + 27);
  } else {
    // Carré (1080×1080) : photo à gauche, infos à droite
    const frameW = 420;
    const frameH = 440;
    const frameX = margin;
    const frameY = themeY + 74;

    drawPhotoFrame(
      ctx,
      { x: frameX, y: frameY, w: frameW, h: frameH },
      config.template,
      photo,
      crop,
      isDarkBg,
    );

    const infoX = frameX + frameW + 38;
    const infoMaxW = w - margin - infoX;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = isRoyal ? "#D42B2B" : "#F5B83D";
    ctx.font = `600 60px ${scriptFont}`;
    ctx.fillText(statusMeta.headline, infoX, frameY + 24);

    const fitted = fitNameLines(
      (txt, sz) => {
        ctx.font = `800 ${sz}px ${displayFont}`;
        return ctx.measureText(txt).width;
      },
      fullNameInput,
      infoMaxW,
      58,
    );

    ctx.fillStyle = isRoyal ? "#0B1B5C" : isFiliereGbb ? "#0E1330" : "#FFFFFF";
    ctx.font = `800 ${fitted.fontSize}px ${displayFont}`;
    const nameY = frameY + 104;
    fitted.lines.forEach((line, idx) => {
      ctx.fillText(line, infoX, nameY + idx * (fitted.fontSize * 1.12));
    });

    const pillY = nameY + fitted.lines.length * (fitted.fontSize * 1.12) + 28;
    const badgeLabel =
      config.filiere === "Autre" ? statusMeta.label : `${config.filiere} · Promo ${config.promo}`;
    ctx.font = `700 24px ${bodyFont}`;
    const pillW = Math.min(infoMaxW, ctx.measureText(badgeLabel).width + 44);
    drawRoundedRectPath(ctx, infoX, pillY, pillW, 48, 999);
    ctx.fillStyle = config.template === "filiere" ? "#FFFFFF" : filiereMeta.accent;
    ctx.fill();

    ctx.fillStyle =
      config.template === "filiere" ? "#0E1330" : filiereMeta.darkText ? "#0E1330" : "#FFFFFF";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeLabel, infoX + pillW / 2 - ctx.measureText(badgeLabel).width / 2, pillY + 24);
  }

  // 5. Pied d'affiche (dans la zone de sécurité)
  const footerTop = safeBottom - 76;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#F5B83D";
  ctx.font = `800 26px ${displayFont}`;
  ctx.fillText("5 & 6 FÉVRIER 2027 · 09h00", margin, footerTop);

  ctx.fillStyle = isFiliereGbb ? "#0E1330" : "#FFFFFF";
  ctx.font = `700 22px ${bodyFont}`;
  ctx.fillText("ENSBBA · DASSA-ZOUMÈ", margin, footerTop + 36);

  ctx.textAlign = "right";
  ctx.fillStyle = isFiliereGbb ? "#0E1330" : "#FFFFFF";
  ctx.font = `800 24px ${displayFont}`;
  ctx.fillText("#JeSeraiALaJEB", w - margin, footerTop);

  ctx.fillStyle = isFiliereGbb ? "#0E1330" : "rgba(255,255,255,0.84)";
  ctx.font = `500 20px ${bodyFont}`;
  ctx.fillText(siteUrlLabel, w - margin, footerTop + 36);
}

export function exportCanvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Échec de la génération du fichier PNG."));
      },
      "image/png",
      0.92,
    );
  });
}
