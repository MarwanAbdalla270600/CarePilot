import { readdir } from "node:fs/promises";
import path from "node:path";
import { sql } from "./client";

const MIGRATIONS_DIR = path.join(import.meta.dir, "migrations");

/**
 * Forward-only migration runner: applies any *.sql file in ./migrations that
 * isn't already recorded in schema_migrations, in filename order, each inside
 * its own transaction. See AI_CONTEXT.md §5 for the rationale.
 */
export async function runMigrations(): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    varchar(255) PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const applied = new Set(
    (await sql`SELECT version FROM schema_migrations`).map((row: { version: string }) => row.version),
  );

  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    if (applied.has(file)) continue;

    const filePath = path.join(MIGRATIONS_DIR, file);
    const contents = await Bun.file(filePath).text();

    console.log(`Applying migration ${file}...`);
    await sql.begin(async (tx) => {
      await tx.unsafe(contents);
      await tx`INSERT INTO schema_migrations (version) VALUES (${file})`;
    });
    console.log(`Applied ${file}`);
  }
}

if (import.meta.main) {
  runMigrations()
    .then(() => {
      console.log("Migrations complete.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
