import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signupAction } from "@/actions/account";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { currentUser, homeFor } from "@/server/session";

export const metadata: Metadata = { title: "Create a family account", robots: { index: false } };

export default async function Signup() {
  const user = await currentUser();
  if (user) redirect(homeFor(user));
  return (
    <AuthShell title="Create a family account">
      <p>This account is for you, the parent or guardian. You add your children next.</p>
      <ActionForm action={signupAction} submit="Create account" busy="Creating…" groups={[{ fields: [
        { name: "firstName", label: "First name", autoComplete: "given-name", half: true },
        { name: "lastName", label: "Last name", autoComplete: "family-name", half: true },
        { name: "email", label: "Email", type: "email", autoComplete: "email" },
        { name: "password", label: "Password", type: "password", autoComplete: "new-password", hint: "At least 10 characters. A short sentence works well." },
      ] }]} />
      <p>Already have an account? <Link href="/login">Sign in</Link></p>
    </AuthShell>
  );
}
