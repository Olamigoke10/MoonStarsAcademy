"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { submit, type FormState } from "@/lib/form";
import { idSchema, newsSchema, statusSchema } from "@/lib/validation";
import { setStatus } from "@/server/applications";
import { getDb } from "@/server/db";
import { setHandled } from "@/server/enquiries";
import * as news from "@/server/news";
import { requireAdmin } from "@/server/session";

const toggle = z.object({ id: idSchema, on: z.enum(["true", "false"]).transform((v) => v === "true") });

export async function statusAction(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  return submit(statusSchema, data, async (input) => {
    await setStatus(await getDb(), input);
    revalidatePath("/", "layout");
    return "Updated. The family can see this now.";
  });
}

export async function handledAction(data: FormData) {
  await requireAdmin();
  const { id, on } = toggle.parse(Object.fromEntries(data));
  await setHandled(await getDb(), id, on);
  revalidatePath("/admin", "layout");
}

export async function createNewsAction(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  return submit(newsSchema, data, async (input) => {
    const story = await news.createNews(await getDb(), input);
    redirect(`/admin/news/${story.id}`);
  });
}

export async function updateNewsAction(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  return submit(newsSchema.extend({ id: idSchema }), data, async ({ id, ...input }) => {
    await news.updateNews(await getDb(), id, input);
    revalidatePath("/", "layout");
    return "Changes saved.";
  });
}

export async function publishAction(data: FormData) {
  await requireAdmin();
  const { id, on } = toggle.parse(Object.fromEntries(data));
  await news.setPublished(await getDb(), id, on);
  revalidatePath("/", "layout");
}

export async function deleteNewsAction(data: FormData) {
  await requireAdmin();
  await news.deleteNews(await getDb(), idSchema.parse(data.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/news");
}
