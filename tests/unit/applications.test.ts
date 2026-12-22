import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import * as apps from "@/server/applications";
import type { Db } from "@/server/db";
import { users } from "@/server/db/schema";
import { freshDb, application, parent } from "./helpers";

let db: Db;
beforeAll(async () => { db = await freshDb(); });
// Applications and their history go with the family.
beforeEach(async () => { await db.delete(users); });

describe("families", () => {
  it("submits with a readable reference and a first history entry", async () => {
    const user = await parent(db);
    const app = await apps.submitApplication(db, user.id, application());
    expect(app.reference).toMatch(/^MNS-[2-9A-HJ-NP-Z]{6}$/);
    const saved = await apps.getFamilyApplication(db, user.id, app.id);
    expect(saved?.dateOfBirth).toBe("2019-04-02");
    expect(saved?.events.map((e) => e.status)).toEqual(["submitted"]);
  });

  it("never shows or changes another family's application", async () => {
    const [mine, theirs] = [await parent(db), await parent(db)];
    const app = await apps.submitApplication(db, mine.id, application());
    expect(await apps.getFamilyApplication(db, theirs.id, app.id)).toBeNull();
    expect(await apps.listFamilyApplications(db, theirs.id)).toEqual([]);
    await expect(apps.withdrawApplication(db, theirs.id, app.id)).rejects.toThrow();
    expect((await apps.getApplication(db, app.id))?.status).toBe("submitted");
  });

  it("withdraws once, and staff cannot reopen it", async () => {
    const user = await parent(db);
    const app = await apps.submitApplication(db, user.id, application());
    await apps.withdrawApplication(db, user.id, app.id);
    await expect(apps.withdrawApplication(db, user.id, app.id)).rejects.toThrow("no longer");
    await expect(apps.setStatus(db, { id: app.id, from: "submitted", to: "offered", note: "" })).rejects.toThrow("changed while");
  });
});

describe("staff", () => {
  it("records each status with its note, in order", async () => {
    const user = await parent(db);
    const { id } = await apps.submitApplication(db, user.id, application());
    await apps.setStatus(db, { id, from: "submitted", to: "reviewing", note: "" });
    await apps.setStatus(db, { id, from: "reviewing", to: "assessment", note: "Come on Monday" });
    const saved = await apps.getFamilyApplication(db, user.id, id);
    expect(saved?.status).toBe("assessment");
    expect(saved?.events.map((e) => [e.status, e.note])).toEqual([["submitted", ""], ["reviewing", ""], ["assessment", "Come on Monday"]]);
  });

  it("rejects an update based on a stale status, and one that changes nothing", async () => {
    const user = await parent(db);
    const { id } = await apps.submitApplication(db, user.id, application());
    await apps.setStatus(db, { id, from: "submitted", to: "reviewing", note: "" });
    await expect(apps.setStatus(db, { id, from: "submitted", to: "declined", note: "" })).rejects.toThrow("changed while");
    await expect(apps.setStatus(db, { id, from: "reviewing", to: "reviewing", note: "" })).rejects.toThrow("new status");
    expect((await apps.getApplication(db, id))?.events).toHaveLength(2);
  });

  it("searches by child, parent and reference, treating % literally", async () => {
    const user = await parent(db);
    const a = await apps.submitApplication(db, user.id, application({ childFirstName: "Zainab", childLastName: "Bello" }));
    await apps.submitApplication(db, user.id, application());
    const found = async (query: string) => (await apps.searchApplications(db, { query })).total;
    expect(await found("zainab b")).toBe(1);
    expect(await found("ada obi")).toBe(2);
    expect(await found(a.reference.toLowerCase())).toBe(1);
    expect(await found("%")).toBe(0);
    expect((await apps.searchApplications(db, { status: "offered" })).total).toBe(0);
    expect((await apps.countByStatus(db)).submitted).toBe(2);
  });

  it("pages through results without repeats", async () => {
    const user = await parent(db);
    for (let i = 0; i < apps.PAGE_SIZE + 1; i++) await apps.submitApplication(db, user.id, application());
    const [one, two] = [await apps.searchApplications(db, {}), await apps.searchApplications(db, { page: 2 })];
    expect([one.rows.length, two.rows.length, one.pages]).toEqual([apps.PAGE_SIZE, 1, 2]);
    expect(new Set([...one.rows, ...two.rows].map((r) => r.app.id)).size).toBe(apps.PAGE_SIZE + 1);
  });
});
