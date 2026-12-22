import type { Metadata } from "next";
import { createNewsAction } from "@/actions/office";
import { ActionForm } from "@/components/action-form";
import { newsFields } from "@/components/news-fields";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Write a story" };

export default async function NewStory() {
  await requireAdmin();
  return (
    <>
      <h1>Write a story</h1>
      <div className="panel"><ActionForm action={createNewsAction} submit="Save as draft" groups={[{ fields: newsFields }]} /></div>
    </>
  );
}
