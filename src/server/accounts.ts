import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, ne, sql } from "drizzle-orm";
import type { ProfileInput, SignupInput } from "@/lib/validation";
import type { Db } from "./db";
import { sessions, users, type User } from "./db/schema";
import { UserError } from "./errors";
import { hashPassword, verifyPassword } from "./password";

export const SESSION_DAYS = 30;
export type SafeUser = Omit<User, "passwordHash">;

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const byEmail = (email: string) => eq(sql`lower(${users.email})`, email.toLowerCase());
const safe = ({ passwordHash: _hash, ...user }: User): SafeUser => user;

export async function signup(db: Db, input: SignupInput): Promise<SafeUser> {
  const { password, ...details } = input;
  const [user] = await db
    .insert(users)
    .values({ ...details, passwordHash: await hashPassword(password) })
    .onConflictDoNothing()
    .returning();
  if (!user) throw new UserError("There is already an account with this email. Sign in instead.", "email");
  return safe(user);
}

let decoy: Promise<string> | undefined;

export async function login(db: Db, email: string, password: string): Promise<SafeUser> {
  const [user] = await db.select().from(users).where(byEmail(email));
  // Do the same work for unknown emails, so timing does not reveal who has an account.
  const hash = user?.passwordHash ?? (await (decoy ??= hashPassword("decoy")));
  const matches = await verifyPassword(password, hash);
  if (!user || !matches) throw new UserError("That email and password don’t match. Check them and try again.");
  return safe(user);
}

export async function createSession(db: Db, userId: string, now = new Date()) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.insert(sessions).values({ id: digest(token), userId, expiresAt });
  return { token, expiresAt };
}

export async function userForToken(db: Db, token: string, now = new Date()): Promise<SafeUser | null> {
  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, digest(token)), gt(sessions.expiresAt, now)));
  return row ? safe(row.user) : null;
}

export async function endSession(db: Db, token: string) {
  await db.delete(sessions).where(eq(sessions.id, digest(token)));
}

export async function updateProfile(db: Db, userId: string, input: ProfileInput) {
  await db.update(users).set(input).where(eq(users.id, userId));
}

/** Also signs out every other device. */
export async function changePassword(db: Db, userId: string, token: string, current: string, next: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user || !(await verifyPassword(current, user.passwordHash))) {
    throw new UserError("That is not your current password", "currentPassword");
  }
  const passwordHash = await hashPassword(next);
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, userId));
    await tx.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.id, digest(token))));
  });
}

/** Used by `npm run user`. Creates the user, or resets their password and role. */
export async function upsertUser(db: Db, input: SignupInput & { role: User["role"] }): Promise<SafeUser> {
  const passwordHash = await hashPassword(input.password);
  return db.transaction(async (tx) => {
    const [existing] = await tx.update(users).set({ passwordHash, role: input.role }).where(byEmail(input.email)).returning();
    if (existing) {
      await tx.delete(sessions).where(eq(sessions.userId, existing.id));
      return safe(existing);
    }
    const { password: _password, ...details } = input;
    const [created] = await tx.insert(users).values({ ...details, passwordHash }).returning();
    return safe(created!);
  });
}
