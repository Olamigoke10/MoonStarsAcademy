import type { Metadata } from "next";
import { NewsList } from "@/components/news-list";
import { PageHead } from "@/components/page-head";
import { school } from "@/content/school";
import { getDb } from "@/server/db";
import { listPublished } from "@/server/news";

export const metadata: Metadata = { title: "News", description: `News from ${school.fullName}.` };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const stories = await listPublished(await getDb());
  return (
    <>
      <PageHead title="News from school" />
      <section className="band">
        <div className="wrap">
          {stories.length ? <NewsList heading="h2" stories={stories} />
            : <div className="empty stack"><h2>No news just yet</h2><p>Stories from the school will appear here.</p></div>}
        </div>
      </section>
    </>
  );
}
