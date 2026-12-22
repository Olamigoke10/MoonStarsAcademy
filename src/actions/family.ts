"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { submit, type FormState } from "@/lib/form";
import { applicationSchema, enquirySchema, idSchema } from "@/lib/validation";
import { submitApplication, withdrawApplication } from "@/server/applications";
import { getDb } from "@/server/db";
import { sendEnquiry } from "@/server/enquiries";
import { limit } from "@/server/rate-limit";
import { clientIp, requireUser } from "@/server/session";

export async function applyAction(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  return submit(applicationSchema, data, async (input) => {
    const db = await getDb();
    await limit(db, `apply:${user.id}`, 20, 24 * 60);
    const app = await submitApplication(db, user.id, input);
    redirect(`/portal/applications/${app.id}?sent=1`);
  });
}

export async function withdrawAction(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  return submit(z.object({ id: idSchema }), data, async ({ id }) => {
    await withdrawApplication(await getDb(), user.id, id);
    revalidatePath("/portal", "layout");
    return "The application is withdrawn.";
  });
}

export async function enquiryAction(_: FormState, data: FormData): Promise<FormState> {
  const thanks = "Thank you. Your message has reached the school office.";
  // People never see this field; form-filling bots do.
  if (data.get("website")) return { ok: thanks };
  return submit(enquirySchema, data, async (input) => {
    const db = await getDb();
    await limit(db, `enquiry:${await clientIp()}`, 20, 60);
    await sendEnquiry(db, input);
    return thanks;
  });
}
