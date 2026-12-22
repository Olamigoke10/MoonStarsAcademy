import { migrateDatabase } from "./migrate-database";

if (!process.env.DATABASE_URL) {
  console.error("Set DATABASE_URL first. The built-in development database migrates itself.");
  process.exit(1);
}
await migrateDatabase(process.env.DATABASE_URL);
console.log("Database is up to date.");
