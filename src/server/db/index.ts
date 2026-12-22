import { mkdirSync } from "node:fs";
import path from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const migrationsFolder = path.join(/* turbopackIgnore: true */ process.cwd(), "drizzle");

/** Postgres running inside this process. `dir` omitted keeps it in memory. */
export async function openPglite(dir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  if (dir) mkdirSync(path.dirname(dir), { recursive: true });
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, { migrationsFolder });
  return db;
}

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    return drizzle(new Pool({ connectionString: url, max: 5 }), { schema });
  }
  // Serverless disks are wiped between requests: refuse rather than lose applications.
  if (process.env.VERCEL) throw new Error("DATABASE_URL is required in production");
  return openPglite(process.env.PGLITE_DIR ?? path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "pg"));
}

const store = globalThis as unknown as { __db?: Promise<Db> };

/** Opened on first use, so building the site needs no database. */
export function getDb(): Promise<Db> {
  store.__db ??= open().catch((error) => {
    store.__db = undefined;
    throw error;
  });
  return store.__db;
}
