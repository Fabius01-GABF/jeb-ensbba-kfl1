import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/**
 * Exécute la migration SQL vers Supabase/Postgres.
 * Utilise `supabase db push` si Supabase CLI est disponible, sinon `psql "$DATABASE_URL" -f supabase/schema.sql`.
 */
async function main() {
  const schemaPath = path.resolve(process.cwd(), "supabase/schema.sql");
  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Fichier introuvable : ${schemaPath}`);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    console.log("Application de supabase/schema.sql via psql…");
    execFileSync("psql", [databaseUrl, "-v", "ON_ERROR_STOP=1", "-f", schemaPath], {
      stdio: "inherit",
    });
    console.log("Migration appliquée avec succès.");
    return;
  }

  console.log("DATABASE_URL absent : tentative via Supabase CLI (supabase db push)…");
  try {
    try {
      execFileSync("supabase", ["db", "push"], { stdio: "inherit" });
    } catch {
      execFileSync("pnpm.cmd", ["dlx", "supabase", "db", "push"], {
        stdio: "inherit",
        shell: true,
      });
    }
    console.log("Migration Supabase appliquée avec succès.");
  } catch {
    console.error(
      [
        "Impossible d'appliquer automatiquement la migration (ni DATABASE_URL pour psql, ni Supabase CLI lié).",
        "Option 1 : renseigne DATABASE_URL dans .env.local et relance `pnpm db:migrate`.",
        "Option 2 : copie le contenu de `supabase/schema.sql` (ou `technical/schema.sql`) dans le SQL Editor de ton projet Supabase.",
      ].join("\n"),
    );
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
