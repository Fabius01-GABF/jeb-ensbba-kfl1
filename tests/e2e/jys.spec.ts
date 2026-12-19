import zlib from "node:zlib";
import { expect, test } from "@playwright/test";

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]!;
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function createSolidPngBuffer(width: number, height: number): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB

  const rowStride = 1 + width * 3;
  const raw = Buffer.alloc(rowStride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      raw[px] = 42;
      raw[px + 1] = 108;
      raw[px + 2] = 212;
    }
  }

  const compressed = zlib.deflateSync(raw);
  return Buffer.concat([
    signature,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

const SAMPLE_PNG = createSolidPngBuffer(640, 640);

test("parcours J'y serai : upload local, export nommé, compteur anonyme sans photo et 8 gabarits×formats", async ({
  page,
}) => {
  const networkPosts: Array<{ url: string; body: string | null }> = [];
  page.on("request", (req) => {
    if (req.method() === "POST") {
      networkPosts.push({ url: req.url(), body: req.postData() });
    }
  });

  await page.goto("/j-y-serai");

  // J8 : sans photo, bouton télécharger désactivé
  const downloadBtn = page.getByRole("button", { name: /Télécharger l'affiche/i });
  await expect(downloadBtn).toBeDisabled();

  // Vérifier absence de débordement horizontal
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);

  // Import d'une photo locale
  const fileInput = page.getByLabel("Choisir une photo depuis la galerie");
  await fileInput.setInputFiles({
    name: "portrait.png",
    mimeType: "image/png",
    buffer: SAMPLE_PNG,
  });

  await expect(downloadBtn).toBeEnabled();

  // Saisie infos
  await page.getByLabel(/Prénom/i).fill("Aïcha");
  await page.getByLabel(/^Nom/i).fill("Bello");

  // Laisser le canvas rafraîchir
  const canvas = page.getByTestId("jys-preview-canvas");
  await expect(canvas).toBeVisible();

  // Export PNG et vérification du nom + réseau (J9)
  const [download, countReq] = await Promise.all([
    page.waitForEvent("download"),
    page.waitForRequest((req) => req.url().includes("/api/jys/count") && req.method() === "POST"),
    downloadBtn.click(),
  ]);
  expect(download.suggestedFilename()).toBe("JEB2027-J-y-serai-aicha-bello.png");

  // Vérifier que /api/jys/count n'a reçu que template + format (aucune donnée perso ni photo)
  expect(JSON.parse(countReq.postData() ?? "{}")).toEqual({
    template: "royal",
    format: "square",
  });
  const jysPosts = networkPosts.filter((p) => p.url.includes("/api/jys/count"));
  expect(jysPosts.length).toBe(1);

  // Snapshots des 8 combinaisons (4 gabarits × 2 formats)
  const templates = ["royal", "science", "nuit", "filiere"] as const;
  const formats = ["square", "story"] as const;

  for (const fmt of formats) {
    await page.getByTestId(`fmt-${fmt}`).click();
    for (const tpl of templates) {
      await page.getByTestId(`tpl-${tpl}`).click();
      await page.waitForTimeout(120);
      await expect(canvas).toHaveScreenshot(`jys-${tpl}-${fmt}.png`, {
        maxDiffPixelRatio: 0.02,
      });
    }
  }
});
