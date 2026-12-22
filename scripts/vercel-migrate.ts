/** Runs before `next build` on Vercel. A failed migration stops the deployment. */
import { migrationTarget } from "../src/lib/deploy";
import { migrateDatabase } from "./migrate-database";

const target = migrationTarget(process.env);
if ("skip" in target) {
  console.warn(`Database migration skipped: ${target.skip}.`);
} else {
  await migrateDatabase(target.url);
  console.log("Database is up to date.");
}
