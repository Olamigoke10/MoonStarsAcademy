type Env = Record<string, string | undefined>;

/** The database a Vercel build should migrate, or why it should leave it alone. */
export function migrationTarget(env: Env): { url: string } | { skip: string } {
  // Previews can share the live database, and must not change its tables.
  if (env.VERCEL_ENV !== "production") return { skip: "not a production deployment" };
  // Neon's direct address suits migrations better than the pooled one.
  const url = env.DATABASE_URL_UNPOOLED || env.DATABASE_URL;
  return url ? { url } : { skip: "DATABASE_URL is not set. Connect a database and redeploy" };
}

export function siteAddress(env: Env): string {
  if (env.SITE_URL) return env.SITE_URL.replace(/\/+$/, "");
  if (env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
