import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PageHead } from "@/components/page-head";
import { formatDate } from "@/lib/format";
import { getDb } from "@/server/db";
import { getPublished } from "@/server/news";

type Props = { params: Promise<{ slug: string }> };
const load = cache(async (slug: string) => (await getPublished(await getDb(), slug)) ?? notFound());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await load((await params).slug);
  return { title: story.title, description: story.summary, openGraph: { type: "article", title: story.title, description: story.summary } };
}

export default async function Story({ params }: Props) {
  const story = await load((await params).slug);
  return (
    <article>
      <PageHead title={story.title}>{story.summary}</PageHead>
      <div className="band">
        <div className="wrap prose">
          <p className="soft"><time dateTime={story.publishedAt!.toISOString()}>{formatDate(story.publishedAt!)}</time></p>
          {story.body.split(/\n\s*\n/).map((text, i) => <p key={i} style={{ whiteSpace: "pre-line" }}>{text}</p>)}
          <p><Link href="/news">All news</Link></p>
        </div>
      </div>
    </article>
  );
}
