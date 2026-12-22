import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { News } from "@/server/db/schema";

export function NewsList({ stories, heading: Heading = "h3" }: { stories: News[]; heading?: "h2" | "h3" }) {
  return (
    <ul className="news-list">
      {stories.map((story) => (
        <li key={story.id}>
          <Link href={`/news/${story.slug}`}>
            <time dateTime={story.publishedAt!.toISOString()}>{formatDate(story.publishedAt!)}</time>
            <div><Heading>{story.title}</Heading><p>{story.summary}</p></div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
