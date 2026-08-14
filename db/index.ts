import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import { devSchemaStatements } from "./dev-schema";
import * as schema from "./schema";

export function getDb() {
  if (!env.DB) {
    throw new Error(
      "Cloudflare D1 binding `DB` is unavailable. Set the `d1` field in .openai/hosting.json to `DB` or let your control plane inject the real binding values before using the database."
    );
  }

  return drizzle(env.DB, { schema });
}

let localSchema: Promise<void> | null = null;

/**
 * Creates the tables in the local Miniflare D1 database on first use. Migrations
 * are the source of truth for the deployed Site, so this is a no-op there.
 */
export async function ensureLocalSchema() {
  if (process.env.NODE_ENV === "production" || !env.DB) return;
  localSchema ??= env.DB.batch(
    devSchemaStatements.map((statement) => env.DB.prepare(statement))
  ).then(() => undefined);
  await localSchema;
}
