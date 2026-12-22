import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/actions/account";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { school } from "@/content/school";
import { currentUser, homeFor } from "@/server/session";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function Login() {
  const user = await currentUser();
  if (user) redirect(homeFor(user));
  return (
    <AuthShell title="Welcome back">
      <ActionForm action={loginAction} submit="Sign in" busy="Signing in…" groups={[{ fields: [
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ] }]} />
      <p>New here? <Link href="/signup">Create a family account</Link></p>
      <p className="soft">Forgotten your password? Call the school office on <a href={school.phoneHref}>{school.phone}</a>.</p>
    </AuthShell>
  );
}
