import type { Metadata } from "next";
import { applyAction } from "@/actions/family";
import { ActionForm } from "@/components/action-form";
import { levels, openSessions, relationships } from "@/content/school";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "New application" };

export default async function Apply() {
  const user = await requireUser();
  return (
    <div className="columns">
      <div className="form">
        <h1>New application</h1>
        <ActionForm action={applyAction} submit="Send application" busy="Sending…"
          initial={{ phone: user.phone, childLastName: user.lastName }}
          groups={[
            { legend: "Your child", fields: [
              { name: "childFirstName", label: "First name", half: true },
              { name: "childLastName", label: "Last name", half: true },
              { name: "dateOfBirth", label: "Date of birth", type: "date", half: true },
              { name: "previousSchool", label: "Current school", optional: true, half: true },
            ] },
            { legend: "The place you want", fields: [
              { name: "level", label: "Class", type: "select", options: levels, half: true },
              { name: "session", label: "School year", type: "select", options: openSessions(), half: true },
            ] },
            { legend: "About you", fields: [
              { name: "relationship", label: "You are the child’s", type: "select", options: relationships, half: true },
              { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", half: true },
              { name: "supportNeeds", label: "Anything we should know?", type: "textarea", optional: true, hint: "For example allergies, medical needs or help with learning." },
            ] },
          ]} />
      </div>
      <aside className="empty stack">
        <h2>How we use this</h2>
        <p>Your answers go to the school office and are used to decide on and arrange a place for your child.</p>
        <p>Not sure which class to choose? Pick the closest one. The office will check it with you.</p>
      </aside>
    </div>
  );
}
