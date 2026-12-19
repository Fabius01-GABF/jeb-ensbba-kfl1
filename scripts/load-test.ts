import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BASE_URL = process.env.LOAD_BASE_URL || "http://127.0.0.1:3100";
const CONCURRENT_USERS = 300;
const TARGET_PATHS = ["/", "/j-y-serai", "/billetterie", "/programme", "/api/jys/count"];

async function runLoadTest() {
  console.log(`Test de charge léger : ${CONCURRENT_USERS} requêtes simultanées vers ${BASE_URL}…`);
  const latencies: number[] = [];
  let failures = 0;

  const startAll = performance.now();
  await Promise.all(
    Array.from({ length: CONCURRENT_USERS }, async (_, i) => {
      const target = `${BASE_URL}${TARGET_PATHS[i % TARGET_PATHS.length]!}`;
      const t0 = performance.now();
      try {
        const res = await fetch(target);
        await res.arrayBuffer();
        const dt = performance.now() - t0;
        latencies.push(dt);
        if (!res.ok) failures += 1;
      } catch {
        failures += 1;
      }
    }),
  );
  const totalMs = performance.now() - startAll;

  latencies.sort((a, b) => a - b);
  const p50 = latencies[Math.floor(latencies.length * 0.5)] ?? 0;
  const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;
  const max = latencies[latencies.length - 1] ?? 0;

  console.log(
    JSON.stringify(
      {
        requests: CONCURRENT_USERS,
        failures,
        totalDurationMs: Math.round(totalMs),
        p50Ms: Math.round(p50),
        p95Ms: Math.round(p95),
        maxMs: Math.round(max),
      },
      null,
      2,
    ),
  );

  if (failures > 0) {
    process.exit(1);
  }
}

function checkJsBudget() {
  const manifestPath = path.resolve(process.cwd(), ".next/app-build-manifest.json");
  if (!fs.existsSync(manifestPath)) {
    console.log("Build manifest introuvable (.next/app-build-manifest.json).");
    return;
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
    pages?: Record<string, string[]>;
  };

  const homeFiles = manifest.pages?.["/(public)/page"] ?? [];
  let rawBytes = 0;
  let gzipBytes = 0;

  for (const rel of homeFiles) {
    if (!rel.endsWith(".js")) continue;
    const full = path.resolve(process.cwd(), ".next", rel);
    if (!fs.existsSync(full)) continue;
    const buf = fs.readFileSync(full);
    rawBytes += buf.length;
    gzipBytes += zlib.gzipSync(buf).length;
  }

  console.log(
    JSON.stringify(
      {
        route: "/",
        jsChunks: homeFiles.filter((f) => f.endsWith(".js")).length,
        rawKb: Number((rawBytes / 1024).toFixed(1)),
        gzipKb: Number((gzipBytes / 1024).toFixed(1)),
        budgetGzipKb: 150,
        withinBudget: gzipBytes / 1024 < 150,
      },
      null,
      2,
    ),
  );
}

async function main() {
  const mode = process.argv[2] ?? "all";
  if (mode === "budget" || mode === "all") {
    checkJsBudget();
  }
  if (mode === "load" || mode === "all") {
    await runLoadTest();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
