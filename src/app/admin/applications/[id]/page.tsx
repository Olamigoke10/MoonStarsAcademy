import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { statusAction } from "@/actions/office";
import { ActionForm } from "@/components/action-form";
import { History, Status } from "@/components/status";
import { formatDay, statusLabel } from "@/lib/format";
import { idSchema, staffStatuses } from "@/lib/validation";
import { getApplication } from "@/server/applications";
import { getDb } from "@/server/db";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Application" };

export default async function OfficeApplication({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  const app = id.success ? await getApplication(await getDb(), id.data) : null;
  if (!app) notFound();
  return (
    <>
      <p><Link href="/admin">All applications</Link></p>
      <div className="between"><h1>{app.childFirstName} {app.childLastName}</h1><Status status={app.status} /></div>
      <div className="columns">
        <section className="panel">
          <h2>Application {app.reference}</h2>
          <dl className="details">
            <div><dt>Class</dt><dd>{app.level}</dd></div>
            <div><dt>School year</dt><dd>{app.session}</dd></div>
            <div><dt>Date of birth</dt><dd>{formatDay(app.dateOfBirth)}</dd></div>
            <div><dt>Current school</dt><dd>{app.previousSchool || "Not given"}</dd></div>
            <div className="full"><dt>What we should know</dt><dd>{app.supportNeeds || "Nothing given"}</dd></div>
            <div><dt>{app.relationship}</dt><dd>{app.parent.firstName} {app.parent.lastName}</dd></div>
            <div><dt>Phone</dt><dd><a href={`tel:${app.phone.replace(/[^\d+]/g, "")}`}>{app.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${app.parent.email}`}>{app.parent.email}</a></dd></div>
            <div><dt>Address</dt><dd>{app.parent.address || "Not given"}</dd></div>
          </dl>
        </section>
        <div className="form">
          {app.status === "withdrawn" ? <p className="notice">The family withdrew this application.</p> : (
            <section className="panel">
              <h2>Update the family</h2>
              <ActionForm action={statusAction} submit="Save update"
                hidden={{ id: app.id, from: app.status }} initial={{ to: app.status }}
                groups={[{ fields: [
                  { name: "to", label: "Status", type: "select", options: staffStatuses.map((value) => ({ value, label: statusLabel[value] })) },
                  { name: "note", label: "Note to the family", type: "textarea", optional: true, hint: "They will read this on their family page. For example, an assessment date." },
                ] }]} />
            </section>
          )}
          <section className="panel"><h2>History</h2><History events={app.events} /></section>
        </div>
      </div>
    </>
  );
}
