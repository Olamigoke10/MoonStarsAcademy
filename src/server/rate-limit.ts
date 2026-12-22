import { lt, sql } from "drizzle-orm";
import type { Db } from "./db";
import { rateLimits } from "./db/schema";
import { UserError } from "./errors";

/** Counts one attempt against `key`; throws once `max` is passed within the window. */
export async function limit(db: Db, key: string, max: number, minutes: number, now = new Date()) {
  const resetAt = new Date(now.getTime() + minutes * 60_000);
  const stamp = now.toISOString();
  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.resetAt} <= ${stamp}::timestamptz then 1 else ${rateLimits.count} + 1 end`,
        resetAt: sql`case when ${rateLimits.resetAt} <= ${stamp}::timestamptz then ${resetAt.toISOString()}::timestamptz else ${rateLimits.resetAt} end`,
      },
    })
    .returning();
  if (row!.count === 1) await db.delete(rateLimits).where(lt(rateLimits.resetAt, now));
  if (row!.count > max) {
    const wait = Math.max(1, Math.ceil((row!.resetAt.getTime() - now.getTime()) / 60_000));
    throw new UserError(`Too many attempts. Try again in ${wait} ${wait === 1 ? "minute" : "minutes"}.`);
  }
}
