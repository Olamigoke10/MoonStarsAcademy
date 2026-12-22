import { asc, count, desc, eq } from "drizzle-orm";
import type { EnquiryInput } from "@/lib/validation";
import type { Db } from "./db";
import { enquiries } from "./db/schema";

export async function sendEnquiry(db: Db, input: EnquiryInput) {
  await db.insert(enquiries).values(input);
}

/** Open enquiries first, newest first within each group. */
export function listEnquiries(db: Db) {
  return db.select().from(enquiries).orderBy(asc(enquiries.handled), desc(enquiries.createdAt)).limit(200);
}

export async function countOpenEnquiries(db: Db): Promise<number> {
  const [row] = await db.select({ n: count() }).from(enquiries).where(eq(enquiries.handled, false));
  return row!.n;
}

export async function setHandled(db: Db, id: string, handled: boolean) {
  await db.update(enquiries).set({ handled }).where(eq(enquiries.id, id));
}
