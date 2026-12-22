import { randomInt } from "node:crypto";
import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import type { ApplicationInput, StatusInput } from "@/lib/validation";
import type { Db } from "./db";
import { applicationEvents, applications, users, type Application, type ApplicationStatus } from "./db/schema";
import { UserError } from "./errors";

// No 0/O or 1/I: references get read out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const reference = () => "MNS-" + Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export async function submitApplication(db: Db, userId: string, input: ApplicationInput): Promise<Application> {
  return db.transaction(async (tx) => {
    const [app] = await tx.insert(applications).values({ ...input, userId, reference: reference() }).returning();
    await tx.insert(applicationEvents).values({ applicationId: app!.id, status: "submitted" });
    return app!;
  });
}

export function listFamilyApplications(db: Db, userId: string) {
  return db.select().from(applications).where(eq(applications.userId, userId)).orderBy(desc(applications.createdAt));
}

const history = (db: Db, applicationId: string) =>
  db.select().from(applicationEvents).where(eq(applicationEvents.applicationId, applicationId))
    .orderBy(asc(applicationEvents.createdAt));

/** Null when it does not exist or belongs to another family. */
export async function getFamilyApplication(db: Db, userId: string, id: string) {
  const [app] = await db.select().from(applications).where(and(eq(applications.id, id), eq(applications.userId, userId)));
  return app ? { ...app, events: await history(db, id) } : null;
}

export const canWithdraw = (status: ApplicationStatus) => !["declined", "withdrawn"].includes(status);

export async function withdrawApplication(db: Db, userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [app] = await tx.update(applications).set({ status: "withdrawn", updatedAt: new Date() })
      .where(and(eq(applications.id, id), eq(applications.userId, userId),
        sql`${applications.status} not in ('declined', 'withdrawn')`))
      .returning();
    if (!app) throw new UserError("This application can no longer be withdrawn.");
    await tx.insert(applicationEvents).values({ applicationId: id, status: "withdrawn" });
  });
}

// ---- Staff ----

export const PAGE_SIZE = 25;

export async function searchApplications(db: Db, filter: { query?: string; status?: ApplicationStatus; page?: number }) {
  const text = filter.query?.trim();
  const like = `%${text?.replace(/[\\%_]/g, "\\$&")}%`;
  const where = and(
    filter.status && eq(applications.status, filter.status),
    text
      ? or(
          ilike(applications.reference, like),
          ilike(sql`${applications.childFirstName} || ' ' || ${applications.childLastName}`, like),
          ilike(sql`${users.firstName} || ' ' || ${users.lastName}`, like),
          ilike(users.email, like),
        )
      : undefined,
  );
  const page = Math.max(1, filter.page ?? 1);
  const joined = eq(users.id, applications.userId);
  const [rows, [total]] = await Promise.all([
    db.select({ app: applications, parent: { firstName: users.firstName, lastName: users.lastName } })
      .from(applications).innerJoin(users, joined).where(where)
      .orderBy(desc(applications.createdAt), desc(applications.id)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(applications).innerJoin(users, joined).where(where),
  ]);
  return { rows, total: total!.n, page, pages: Math.max(1, Math.ceil(total!.n / PAGE_SIZE)) };
}

export async function countByStatus(db: Db): Promise<Record<ApplicationStatus, number>> {
  const rows = await db.select({ status: applications.status, n: count() }).from(applications).groupBy(applications.status);
  const totals = { submitted: 0, reviewing: 0, assessment: 0, offered: 0, declined: 0, withdrawn: 0 };
  for (const row of rows) totals[row.status] = row.n;
  return totals;
}

export async function getApplication(db: Db, id: string) {
  const [row] = await db
    .select({ app: applications, parent: { firstName: users.firstName, lastName: users.lastName, email: users.email, address: users.address } })
    .from(applications).innerJoin(users, eq(users.id, applications.userId)).where(eq(applications.id, id));
  return row ? { ...row.app, parent: row.parent, events: await history(db, id) } : null;
}

export async function setStatus(db: Db, { id, from, to, note }: StatusInput) {
  if (from === to && !note) throw new UserError("Choose a new status or write a note.", "to");
  await db.transaction(async (tx) => {
    const [app] = await tx.update(applications).set({ status: to, updatedAt: new Date() })
      .where(and(eq(applications.id, id), eq(applications.status, from))).returning();
    if (!app) throw new UserError("This application changed while you were looking at it. Reload the page and try again.");
    await tx.insert(applicationEvents).values({ applicationId: id, status: to, note });
  });
}
