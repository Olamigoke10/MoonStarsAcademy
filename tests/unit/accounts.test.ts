import { beforeAll, describe, expect, it } from "vitest";
import * as accounts from "@/server/accounts";
import type { Db } from "@/server/db";
import { sessions, users } from "@/server/db/schema";
import { hashPassword, verifyPassword } from "@/server/password";
import { limit } from "@/server/rate-limit";
import { freshDb, parent } from "./helpers";

let db: Db;
beforeAll(async () => { db = await freshDb(); });

describe("passwords", () => {
  it("verifies the right password only, with a new salt each time", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash).not.toContain("correct horse");
    expect(hash).not.toBe(await hashPassword("correct horse"));
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong horse", hash)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});

describe("accounts", () => {
  it("signs up as a parent and never returns the hash", async () => {
    const user = await parent(db);
    expect(user.role).toBe("parent");
    expect(user).not.toHaveProperty("passwordHash");
  });

  it("refuses the same email in another case", async () => {
    const user = await parent(db);
    await expect(accounts.signup(db, { firstName: "A", lastName: "B", email: user.email.toUpperCase(), password: "correct horse" }))
      .rejects.toThrow("already an account");
  });

  it("gives the same message for a wrong password and an unknown email", async () => {
    const user = await parent(db);
    const errors = await Promise.all([[user.email, "nope"], ["nobody@example.com", "nope"]]
      .map(([e, p]) => accounts.login(db, e!, p!).catch((x: Error) => x.message)));
    expect(errors[0]).toContain("don’t match");
    expect(errors[1]).toBe(errors[0]);
    expect((await accounts.login(db, user.email, "correct horse")).id).toBe(user.id);
  });

  it("keeps only a digest of the session token, expires it, and can end it", async () => {
    const user = await parent(db);
    const { token, expiresAt } = await accounts.createSession(db, user.id);
    expect((await db.select().from(sessions)).some((s) => s.id === token)).toBe(false);
    expect((await accounts.userForToken(db, token))?.id).toBe(user.id);
    expect(await accounts.userForToken(db, token, new Date(expiresAt.getTime() + 1))).toBeNull();
    expect(await accounts.userForToken(db, "made-up")).toBeNull();
    await accounts.endSession(db, token);
    expect(await accounts.userForToken(db, token)).toBeNull();
  });

  it("changes the password and signs out other devices", async () => {
    const user = await parent(db);
    const here = await accounts.createSession(db, user.id);
    const other = await accounts.createSession(db, user.id);
    await expect(accounts.changePassword(db, user.id, here.token, "wrong", "another horse")).rejects.toThrow("current password");
    await accounts.changePassword(db, user.id, here.token, "correct horse", "another horse");
    expect(await accounts.userForToken(db, here.token)).not.toBeNull();
    expect(await accounts.userForToken(db, other.token)).toBeNull();
    await expect(accounts.login(db, user.email, "correct horse")).rejects.toThrow();
    await accounts.login(db, user.email, "another horse");
  });

  it("updates a profile without touching anyone else", async () => {
    const [a, b] = [await parent(db), await parent(db)];
    await accounts.updateProfile(db, a.id, { firstName: "Bola", lastName: "Ade", phone: "0808 000 0000", address: "Iba" });
    const rows = await db.select().from(users);
    expect(rows.find((u) => u.id === a.id)?.firstName).toBe("Bola");
    expect(rows.find((u) => u.id === b.id)?.firstName).toBe("Ada");
  });

  it("creates staff, and resets an existing account", async () => {
    const input = { email: "office@example.com", password: "first password", firstName: "S", lastName: "O", role: "admin" as const };
    const created = await accounts.upsertUser(db, input);
    const { token } = await accounts.createSession(db, created.id);
    const again = await accounts.upsertUser(db, { ...input, password: "second password" });
    expect([again.id, again.role]).toEqual([created.id, "admin"]);
    expect(await accounts.userForToken(db, token)).toBeNull();
    await accounts.login(db, input.email, "second password");
  });
});

describe("rate limit", () => {
  it("blocks after the maximum and recovers when the window ends", async () => {
    const now = new Date();
    for (let i = 0; i < 3; i++) await limit(db, "k", 3, 15, now);
    await expect(limit(db, "k", 3, 15, now)).rejects.toThrow("Try again in 15 minutes");
    await limit(db, "other", 3, 15, now);
    await limit(db, "k", 3, 15, new Date(now.getTime() + 15 * 60_000));
  });
});
