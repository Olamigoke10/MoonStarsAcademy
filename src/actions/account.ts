"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { submit, type FormState } from "@/lib/form";
import { loginSchema, passwordSchema, profileSchema, signupSchema } from "@/lib/validation";
import * as accounts from "@/server/accounts";
import { getDb } from "@/server/db";
import { limit } from "@/server/rate-limit";
import { clientIp, homeFor, requireUser, sessionToken, startSession, stopSession } from "@/server/session";

// Many families share one mobile-network address, so per-address limits are generous.

export async function signupAction(_: FormState, data: FormData): Promise<FormState> {
  return submit(signupSchema, data, async (input) => {
    const db = await getDb();
    await limit(db, `signup:${await clientIp()}`, 30, 60);
    const user = await accounts.signup(db, input);
    await startSession(user.id);
    redirect("/portal");
  });
}

export async function loginAction(_: FormState, data: FormData): Promise<FormState> {
  return submit(loginSchema, data, async ({ email, password }) => {
    const db = await getDb();
    const ip = await clientIp();
    await limit(db, `login:${ip}`, 100, 15);
    await limit(db, `login:${ip}:${email}`, 10, 15);
    const user = await accounts.login(db, email, password);
    await startSession(user.id);
    redirect(homeFor(user));
  });
}

export async function logoutAction() {
  await stopSession();
  redirect("/");
}

export async function profileAction(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  return submit(profileSchema, data, async (input) => {
    await accounts.updateProfile(await getDb(), user.id, input);
    revalidatePath("/portal", "layout");
    return "Your details are saved.";
  });
}

export async function passwordAction(_: FormState, data: FormData): Promise<FormState> {
  const user = await requireUser();
  return submit(passwordSchema, data, async (input) => {
    const db = await getDb();
    await limit(db, `password:${user.id}`, 10, 15);
    await accounts.changePassword(db, user.id, (await sessionToken())!, input.currentPassword, input.newPassword);
    return "Your password is changed. Other devices have been signed out.";
  });
}
