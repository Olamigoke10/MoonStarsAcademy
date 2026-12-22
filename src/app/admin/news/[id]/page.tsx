import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteNewsAction, publishAction, updateNewsAction } from "@/actions/office";
import { ActionForm } from "@/components/action-form";
import { newsFields } from "@/components/news-fields";
import { idSchema } from "@/lib/validation";
import { getDb } from "@/server/db";
import { getNews } from "@/server/news";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Edit story" };

export default async function EditStory({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  const story = id.success ? await getNews(await getDb(), id.data) : null;
  if (!story) notFound();
  const live = story.publishedAt !== null;
  return (
    <>
      <p><Link href="/admin/news">All stories</Link></p>
      <div className="between">
        <h1>{live ? "Published story" : "Draft story"}</h1>
        <div className="row">
          {live && <Link className="button plain" href={`/news/${story.slug}`}>View on site</Link>}
          <form action={publishAction}>
            <input type="hidden" name="id" value={story.id} />
            <input type="hidden" name="on" value={String(!live)} />
            <button className={live ? "button plain" : "button"}>{live ? "Unpublish" : "Publish"}</button>
          </form>
        </div>
      </div>
      <div className="panel">
        <p className="soft">Save your changes before publishing.</p>
        <ActionForm action={updateNewsAction} submit="Save changes" hidden={{ id: story.id }}
          initial={{ title: story.title, summary: story.summary, body: story.body }} groups={[{ fields: newsFields }]} />
        <details className="confirm">
          <summary>Delete this story</summary>
          <p>It will be gone for good.</p>
          <form action={deleteNewsAction}>
            <input type="hidden" name="id" value={story.id} />
            <button className="button danger">Yes, delete it</button>
          </form>
        </details>
      </div>
    </>
  );
}
