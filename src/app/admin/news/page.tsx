import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getDb } from "@/server/db";
import { listAllNews } from "@/server/news";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "News" };

export default async function OfficeNews() {
  await requireAdmin();
  const stories = await listAllNews(await getDb());
  return (
    <>
      <div className="between"><h1>News</h1><Link className="button" href="/admin/news/new">Write a story</Link></div>
      {stories.length === 0 && <div className="empty stack"><h2>No stories yet</h2><p>Published stories show on the News page and the home page.</p></div>}
      <ul className="cards">
        {stories.map((story) => (
          <li key={story.id}>
            <Link href={`/admin/news/${story.id}`}>
              <h2>{story.title}</h2>
              <span className={story.publishedAt ? "status" : "status withdrawn"}>{story.publishedAt ? "Published" : "Draft"}</span>
              <span className="soft">{story.publishedAt ? formatDate(story.publishedAt) : `Written ${formatDate(story.createdAt)}`}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
