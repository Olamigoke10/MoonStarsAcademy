import type { Metadata } from "next";
import { passwordAction, profileAction } from "@/actions/account";
import { ActionForm } from "@/components/action-form";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Your details" };

export default async function Profile() {
  const user = await requireUser();
  return (
    <>
      <h1>Your details</h1>
      <div className="columns">
        <section className="panel">
          <h2>About you</h2>
          <p className="soft">You sign in with {user.email}</p>
          <ActionForm action={profileAction} submit="Save details"
            initial={{ firstName: user.firstName, lastName: user.lastName, phone: user.phone, address: user.address }}
            groups={[{ fields: [
              { name: "firstName", label: "First name", autoComplete: "given-name", half: true },
              { name: "lastName", label: "Last name", autoComplete: "family-name", half: true },
              { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", optional: true },
              { name: "address", label: "Address", autoComplete: "street-address", optional: true },
            ] }]} />
        </section>
        <section className="panel">
          <h2>Password</h2>
          <ActionForm action={passwordAction} submit="Change password" groups={[{ fields: [
            { name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" },
            { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "At least 10 characters" },
          ] }]} />
        </section>
      </div>
    </>
  );
}
