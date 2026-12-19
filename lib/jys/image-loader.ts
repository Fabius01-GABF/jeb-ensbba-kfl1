import exifr from "exifr";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 Mo
export const MIN_RECOMMENDED_DIMENSION = 600;
export const MAX_WORKING_DIMENSION = 2048;

export interface LoadedUserPhoto {
  canvas: HTMLCanvasElement;
  originalWidth: number;
  originalHeight: number;
  isLowRes: boolean;
}

function isHeicFile(file: File): boolean {
  const type = file.type.toLowerCase();
  const name = file.name.toLowerCase();
  return (
    type === "image/heic" ||
    type === "image/heif" ||
    name.endsWith(".heic") ||
    name.endsWith(".heif")
  );
}

function isSupportedImageFile(file: File): boolean {
  if (isHeicFile(file)) return true;
  if (file.type.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name);
}

async function convertHeicToBlob(file: File): Promise<Blob> {
  try {
    const heic2anyModule = await import("heic2any");
    const heic2any = heic2anyModule.default;
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.92,
    });
    return Array.isArray(converted) ? (converted[0] ?? file) : converted;
  } catch {
    throw new Error(
      "Impossible de convertir cette photo HEIC sur ce navigateur. Exporte-la en JPEG ou PNG depuis ta galerie puis réessaie.",
    );
  }
}

function applyExifTransform(
  ctx: CanvasRenderingContext2D,
  orientation: number,
  drawW: number,
  drawH: number,
): void {
  switch (orientation) {
    case 2:
      ctx.transform(-1, 0, 0, 1, drawW, 0);
      break;
    case 3:
      ctx.transform(-1, 0, 0, -1, drawW, drawH);
      break;
    case 4:
      ctx.transform(1, 0, 0, -1, 0, drawH);
      break;
    case 5:
      ctx.transform(0, 1, 1, 0, 0, 0);
      break;
    case 6:
      ctx.transform(0, 1, -1, 0, drawH, 0);
      break;
    case 7:
      ctx.transform(0, -1, -1, 0, drawH, drawW);
      break;
    case 8:
      ctx.transform(0, -1, 1, 0, 0, drawW);
      break;
    default:
      break;
  }
}

async function decodeWithImageElement(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Format d'image illisible."));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Charge une photo uniquement dans la mémoire du navigateur (aucun envoi réseau),
 * gère HEIC à la demande, corrige l'orientation EXIF et limite à 2048 px.
 */
export async function loadLocalPhoto(file: File): Promise<LoadedUserPhoto> {
  if (!isSupportedImageFile(file)) {
    throw new Error("Ce fichier n'est pas une image supportée (JPEG, PNG, WebP ou HEIC).");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Cette photo dépasse 15 Mo. Choisis une image plus légère.");
  }

  let workingBlob: Blob = file;
  if (isHeicFile(file)) {
    workingBlob = await convertHeicToBlob(file);
  }

  let orientation = 1;
  try {
    const parsedOrientation = await exifr.orientation(workingBlob);
    if (typeof parsedOrientation === "number" && parsedOrientation >= 1 && parsedOrientation <= 8) {
      orientation = parsedOrientation;
    }
  } catch {
    orientation = 1;
  }

  // Essayer createImageBitmap avec orientation automatique
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(workingBlob, { imageOrientation: "from-image" });
      try {
        const origW = bitmap.width;
        const origH = bitmap.height;
        const scale = Math.min(1, MAX_WORKING_DIMENSION / Math.max(origW, origH));
        const targetW = Math.max(1, Math.round(origW * scale));
        const targetH = Math.max(1, Math.round(origH * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas 2D indisponible.");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, targetW, targetH);

        return {
          canvas,
          originalWidth: origW,
          originalHeight: origH,
          isLowRes: Math.min(origW, origH) < MIN_RECOMMENDED_DIMENSION,
        };
      } finally {
        bitmap.close();
      }
    } catch {
      // Repli vers HTMLImageElement + rotation EXIF manuelle
    }
  }

  const img = await decodeWithImageElement(workingBlob);
  const swapAxes = orientation >= 5 && orientation <= 8;
  const origW = swapAxes ? img.naturalHeight : img.naturalWidth;
  const origH = swapAxes ? img.naturalWidth : img.naturalHeight;

  const scale = Math.min(1, MAX_WORKING_DIMENSION / Math.max(origW, origH));
  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));

  const drawW = Math.max(1, Math.round(img.naturalWidth * scale));
  const drawH = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  applyExifTransform(ctx, orientation, drawW, drawH);
  ctx.drawImage(img, 0, 0, drawW, drawH);

  return {
    canvas,
    originalWidth: origW,
    originalHeight: origH,
    isLowRes: Math.min(origW, origH) < MIN_RECOMMENDED_DIMENSION,
  };
}
