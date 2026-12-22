import { beforeAll, describe, expect, it } from "vitest";
import { openSessions } from "@/content/school";
import { applicationSchema, enquirySchema, loginSchema, newsSchema, passwordSchema, signupSchema } from "@/lib/validation";
import type { Db } from "@/server/db";
import * as enquiries from "@/server/enquiries";
import * as news from "@/server/news";
import { application, freshDb } from "./helpers";

let db: Db;
beforeAll(async () => { db = await freshDb(); });
const story = { title: "Sports Day: a “record” crowd!", summary: "S", body: "B" };

describe("news", () => {
  it("makes clean addresses", () => {
    expect(news.slugify(story.title)).toBe("sports-day-a-record-crowd");
    expect(news.slugify("Pupils’ café")).toBe("pupils-cafe");
    expect(news.slugify("!!!")).toBe("story");
  });

  it("hides drafts, keeps the address, and avoids clashes", async () => {
    const a = await news.createNews(db, story);
    const b = await news.createNews(db, story);
    expect(b.slug).toBe(`${a.slug}-2`);
    expect(await news.getPublished(db, a.slug)).toBeNull();
    await news.setPublished(db, a.id, true);
    const first = await news.getPublished(db, a.slug);
    await news.setPublished(db, a.id, true);
    await news.updateNews(db, a.id, { ...story, title: "New title" });
    const again = await news.getPublished(db, a.slug);
    expect(again?.title).toBe("New title");
    expect(again?.publishedAt).toEqual(first?.publishedAt);
    expect(await news.listPublished(db)).toHaveLength(1);
    await news.setPublished(db, a.id, false);
    expect(await news.listPublished(db)).toHaveLength(0);
    await news.deleteNews(db, a.id);
    expect(await news.getNews(db, a.id)).toBeNull();
  });
});

describe("enquiries", () => {
  it("keeps open ones on top", async () => {
    const input = enquirySchema.parse({ name: "A", email: "a@example.com", topic: "Admissions", message: "Hello" });
    await enquiries.sendEnquiry(db, input);
    await enquiries.sendEnquiry(db, { ...input, name: "B" });
    const newest = (await enquiries.listEnquiries(db))[0]!;
    await enquiries.setHandled(db, newest.id, true);
    expect((await enquiries.listEnquiries(db)).map((e) => e.handled)).toEqual([false, true]);
    expect(await enquiries.countOpenEnquiries(db)).toBe(1);
  });
});

describe("validation", () => {
  it("moves the school year in September", () => {
    expect(openSessions(new Date("2026-08-31T12:00:00Z"))).toEqual(["2025/2026", "2026/2027"]);
    expect(openSessions(new Date("2026-09-01T12:00:00Z"))).toEqual(["2026/2027", "2027/2028"]);
  });

  it("accepts a good application and explains bad fields", () => {
    expect(applicationSchema.safeParse(application()).success).toBe(true);
    for (const bad of [{ dateOfBirth: "2019-02-31" }, { dateOfBirth: "1980-01-01" }, { dateOfBirth: "" }, { level: "Year 9" },
      { session: "1999/2000" }, { phone: "call me" }, { childFirstName: "  " }]) {
      expect(applicationSchema.safeParse({ ...application(), ...bad }).success, JSON.stringify(bad)).toBe(false);
    }
  });

  it("never shows a technical message when a field is missing altogether", () => {
    for (const schema of [applicationSchema, enquirySchema, loginSchema, newsSchema, passwordSchema, signupSchema]) {
      const messages = schema.safeParse({}).error!.issues.map((i) => i.message);
      for (const message of messages) expect(message).toMatch(/^(Enter|Choose)/);
    }
  });

  it("tidies emails and cannot be used to pick a role", () => {
    const out = signupSchema.parse({ firstName: " Ada ", lastName: "Obi", email: " Ada@Example.COM ", password: "correct horse", role: "admin" });
    expect(out).toEqual({ firstName: "Ada", lastName: "Obi", email: "ada@example.com", password: "correct horse" });
    expect(signupSchema.safeParse({ ...out, password: "short" }).success).toBe(false);
  });
});
