import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import type { NewsInput } from "@/lib/validation";
import type { Db } from "./db";
import { news, type News } from "./db/schema";

export function slugify(title: string): string {
  const slug = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
  return slug || "story";
}

export function listPublished(db: Db, limit = 50) {
  return db.select().from(news).where(isNotNull(news.publishedAt)).orderBy(desc(news.publishedAt)).limit(limit);
}

export async function getPublished(db: Db, slug: string): Promise<News | null> {
  const [story] = await db.select().from(news).where(and(eq(news.slug, slug), isNotNull(news.publishedAt)));
  return story ?? null;
}

export function listAllNews(db: Db) {
  return db.select().from(news).orderBy(desc(news.createdAt));
}

export async function getNews(db: Db, id: string): Promise<News | null> {
  const [story] = await db.select().from(news).where(eq(news.id, id));
  return story ?? null;
}

/** The address is fixed at creation, so shared links survive a change of title. */
export async function createNews(db: Db, input: NewsInput): Promise<News> {
  const base = slugify(input.title);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const [story] = await db.insert(news).values({ ...input, slug }).onConflictDoNothing().returning();
    if (story) return story;
  }
}

export async function updateNews(db: Db, id: string, input: NewsInput) {
  await db.update(news).set(input).where(eq(news.id, id));
}

/** Publishing twice keeps the first date. */
export async function setPublished(db: Db, id: string, published: boolean) {
  await db.update(news)
    .set({ publishedAt: published ? sql`coalesce(${news.publishedAt}, now())` : null })
    .where(eq(news.id, id));
}

export async function deleteNews(db: Db, id: string) {
  await db.delete(news).where(eq(news.id, id));
}
