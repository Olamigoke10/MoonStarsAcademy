import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";
import { getDb } from "@/server/db";
import { listPublished } from "@/server/news";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stories = await listPublished(await getDb(), 1000);
  return [
    ...["", "/about", "/admissions", "/news", "/contact", "/play", "/play/star-joiner", "/play/star-quiz"].map((path) => ({ url: siteUrl + path })),
    ...stories.map((s) => ({ url: `${siteUrl}/news/${s.slug}`, lastModified: s.publishedAt! })),
  ];
}
