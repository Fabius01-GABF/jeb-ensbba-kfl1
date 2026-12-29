import type { CropState } from "./types";

export interface DrawRectResult {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
  maxOffsetX: number;
  maxOffsetY: number;
}

/**
 * Calcule le rectangle de dessin (cover-fit + zoom + décalage borné)
 * afin que l'image remplisse toujours le cadre sans bande vide.
 */
export function computeImageDrawRect(
  imgWidth: number,
  imgHeight: number,
  frameWidth: number,
  frameHeight: number,
  crop: CropState,
): DrawRectResult {
  const safeImgW = Math.max(1, imgWidth);
  const safeImgH = Math.max(1, imgHeight);
  const zoom = Math.min(3, Math.max(1, crop.zoom));

  const coverScale = Math.max(frameWidth / safeImgW, frameHeight / safeImgH);
  const dw = safeImgW * coverScale * zoom;
  const dh = safeImgH * coverScale * zoom;

  const maxOffsetX = Math.max(0, (dw - frameWidth) / 2);
  const maxOffsetY = Math.max(0, (dh - frameHeight) / 2);

  const clampedOffsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, crop.offsetX));
  const clampedOffsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, crop.offsetY));

  const dx = (frameWidth - dw) / 2 + clampedOffsetX;
  const dy = (frameHeight - dh) / 2 + clampedOffsetY;

  return { dx, dy, dw, dh, maxOffsetX, maxOffsetY };
}

export interface FitNameResult {
  fontSize: number;
  lines: string[];
}

/**
 * Ajuste la taille de police (min 60 %) et coupe sur 2 lignes max si le nom est long.
 */
export function fitNameLines(
  measureWidth: (text: string, fontSize: number) => number,
  fullName: string,
  maxWidth: number,
  baseFontSize: number,
  minRatio = 0.6,
): FitNameResult {
  const normalized = fullName.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return { fontSize: baseFontSize, lines: ["Prénom NOM"] };
  }

  const minFontSize = Math.round(baseFontSize * minRatio);

  // 1. Essayer sur une seule ligne en réduisant progressivement jusqu'à minFontSize
  for (let size = baseFontSize; size >= minFontSize; size -= 2) {
    if (measureWidth(normalized, size) <= maxWidth) {
      return { fontSize: size, lines: [normalized] };
    }
  }

  // 2. Découper sur 2 lignes équilibrées au niveau d'un espace si possible
  const words = normalized.split(" ");
  let bestSplit: [string, string] | null = null;

  if (words.length >= 2) {
    let bestScore = Number.POSITIVE_INFINITY;
    for (let i = 1; i < words.length; i++) {
      const line1 = words.slice(0, i).join(" ");
      const line2 = words.slice(i).join(" ");
      const score = Math.abs(line1.length - line2.length);
      if (score < bestScore) {
        bestScore = score;
        bestSplit = [line1, line2];
      }
    }
  } else {
    const mid = Math.ceil(normalized.length / 2);
    bestSplit = [normalized.slice(0, mid), normalized.slice(mid)];
  }

  const twoLines = bestSplit ?? [normalized];
  const maxTwoLineBase = Math.round(baseFontSize * 0.85);

  for (let size = maxTwoLineBase; size >= minFontSize; size -= 2) {
    const fits = twoLines.every((line) => measureWidth(line, size) <= maxWidth);
    if (fits) {
      return { fontSize: size, lines: twoLines };
    }
  }

  // Repli ultime si un mot unique très long dépasse encore à minFontSize
  const clipped = twoLines.map((line) => {
    if (measureWidth(line, minFontSize) <= maxWidth) return line;
    let candidate = line;
    while (candidate.length > 1 && measureWidth(`${candidate}…`, minFontSize) > maxWidth) {
      candidate = candidate.slice(0, -1);
    }
    return `${candidate}…`;
  });

  return { fontSize: minFontSize, lines: clipped };
}

function slugifyAsciiPart(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Génère le nom de fichier conforme à docs/06_SPEC_JY_SERAI.md §4 :
 * `JEB2027-J-y-serai-<prenom>-<nom>.png`
 */
export function buildPosterFilename(firstName: string, lastName: string): string {
  const p = slugifyAsciiPart(firstName);
  const n = slugifyAsciiPart(lastName);
  const suffix = [p, n].filter(Boolean).join("-") || "participant";
  return `JEB2027-J-y-serai-${suffix}.png`;
}

export function buildShareCaption(siteUrl: string): string {
  return `🧬 J'y serai ! Rendez-vous à la 1ʳᵉ Journée des Étudiants Biotechnologues de l'ENSBBA, les 5 et 6 février 2027 à Dassa-Zoumè. Science et technologie au service de l'Homme. Crée ton affiche et prends ton pass 👉 ${siteUrl} #JeSeraiALaJEB #JEB2027`;
}
