import { describe, expect, it } from "vitest";
import {
  buildPosterFilename,
  buildShareCaption,
  computeImageDrawRect,
  fitNameLines,
} from "@/lib/jys/geometry";
import { loadLocalPhoto, MAX_IMAGE_BYTES } from "@/lib/jys/image-loader";

describe("computeImageDrawRect", () => {
  it("couvre entièrement le cadre en zoom 1x sans marge vide", () => {
    // Photo paysage 1600x800 dans un cadre carré 420x440
    const rect = computeImageDrawRect(1600, 800, 420, 440, {
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      mirror: false,
    });
    expect(rect.dh).toBeCloseTo(440);
    expect(rect.dw).toBeCloseTo(880);
    expect(rect.dx).toBeCloseTo(-230);
    expect(rect.dy).toBeCloseTo(0);
    expect(rect.maxOffsetX).toBeCloseTo(230);
    expect(rect.maxOffsetY).toBeCloseTo(0);
  });

  it("borne les décalages pour éviter de sortir du cadre", () => {
    const rect = computeImageDrawRect(1000, 1000, 400, 400, {
      zoom: 1.5,
      offsetX: 9999,
      offsetY: -9999,
      mirror: false,
    });
    expect(rect.dw).toBeCloseTo(600);
    expect(rect.maxOffsetX).toBeCloseTo(100);
    expect(rect.dx).toBeCloseTo(0);
    expect(rect.dy).toBeCloseTo(-200);
  });
});

describe("fitNameLines", () => {
  const approxMeasure = (text: string, fontSize: number) => text.length * fontSize * 0.58;

  it("garde une seule ligne à taille normale pour un nom court", () => {
    const res = fitNameLines(approxMeasure, "Aïcha BELLO", 500, 58);
    expect(res.fontSize).toBe(58);
    expect(res.lines).toEqual(["Aïcha BELLO"]);
  });

  it("réduit la police puis passe sur 2 lignes pour un nom long à accents/apostrophe", () => {
    const res = fitNameLines(approxMeasure, "Jean-Chrysostome D'ALMEIDA-HOUNKPATIN", 420, 58);
    expect(res.lines.length).toBe(2);
    expect(res.fontSize).toBeGreaterThanOrEqual(Math.round(58 * 0.6));
  });
});

describe("buildPosterFilename", () => {
  it("normalise les accents, apostrophes et espaces en slug ASCII", () => {
    expect(buildPosterFilename("Aïcha", "N'Diaye-Bello")).toBe(
      "JEB2027-J-y-serai-aicha-n-diaye-bello.png",
    );
    expect(buildPosterFilename("Élodie", "Gbèto")).toBe("JEB2027-J-y-serai-elodie-gbeto.png");
  });

  it("utilise un fallback si vide", () => {
    expect(buildPosterFilename("", "")).toBe("JEB2027-J-y-serai-participant.png");
  });
});

describe("buildShareCaption", () => {
  it("inclut l'URL et les hashtags officiels", () => {
    const caption = buildShareCaption("https://jeb2027.vercel.app");
    expect(caption).toContain("https://jeb2027.vercel.app");
    expect(caption).toContain("#JeSeraiALaJEB");
    expect(caption).toContain("#JEB2027");
  });
});

describe("loadLocalPhoto validation", () => {
  it("rejette les fichiers non image", async () => {
    const fakePdf = new File(["hello"], "doc.pdf", { type: "application/pdf" });
    await expect(loadLocalPhoto(fakePdf)).rejects.toThrow(/image supportée/i);
  });

  it("rejette les fichiers dépassant 15 Mo", async () => {
    const bigFile = new File(["x"], "huge.jpg", { type: "image/jpeg" });
    Object.defineProperty(bigFile, "size", { value: MAX_IMAGE_BYTES + 1 });
    await expect(loadLocalPhoto(bigFile)).rejects.toThrow(/15 Mo/i);
  });
});
