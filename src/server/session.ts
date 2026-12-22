import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { createSession, endSession, userForToken, type SafeUser } from "./accounts";
import { getDb } from "./db";

const COOKIE = "mns_session";

export async function sessionToken() {
  return (await cookies()).get(COOKIE)?.value;
}

export const currentUser = cache(async (): Promise<SafeUser | null> => {
  const token = await sessionToken();
  return token ? userForToken(await getDb(), token) : null;
});

export async function requireUser(): Promise<SafeUser> {
  return (await currentUser()) ?? redirect("/login");
}

/** Everyone who is not staff gets a 404, so the office is not advertised. */
export async function requireAdmin(): Promise<SafeUser> {
  const user = await requireUser();
  return user.role === "admin" ? user : notFound();
}

export async function startSession(userId: string) {
  const { token, expiresAt } = await createSession(await getDb(), userId);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt,
  });
}

export async function stopSession() {
  const token = await sessionToken();
  if (token) await endSession(await getDb(), token);
  (await cookies()).delete(COOKIE);
}

export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export const homeFor = (user: SafeUser) => (user.role === "admin" ? "/admin" : "/portal");
