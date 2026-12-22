import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { withdrawAction } from "@/actions/family";
import { ActionForm } from "@/components/action-form";
import { Constellation } from "@/components/constellation";
import { History, Status } from "@/components/status";
import { formatDay } from "@/lib/format";
import { journey } from "@/lib/journey";
import { idSchema } from "@/lib/validation";
import { canWithdraw, getFamilyApplication } from "@/server/applications";
import { getDb } from "@/server/db";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Application" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string }> };

export default async function ApplicationPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  const app = id.success ? await getFamilyApplication(await getDb(), user.id, id.data) : null;
  if (!app) notFound();
  const points = journey(app.status);
  return (
    <>
      {(await searchParams).sent && app.status === "submitted" && (
        <p className="notice" role="status">Application sent. Keep your reference: <b>{app.reference}</b></p>
      )}
      <div className="between"><h1>{app.childFirstName} {app.childLastName}</h1><Status status={app.status} /></div>
      {points ? <Constellation heading="h2" points={points} /> : <p className="lead">You withdrew this application.</p>}
      <div className="columns">
        <section className="panel">
          <h2>What you sent</h2>
          <dl className="details">
            <div><dt>Reference</dt><dd>{app.reference}</dd></div>
            <div><dt>Class</dt><dd>{app.level}</dd></div>
            <div><dt>School year</dt><dd>{app.session}</dd></div>
            <div><dt>Date of birth</dt><dd>{formatDay(app.dateOfBirth)}</dd></div>
            <div><dt>Your phone</dt><dd>{app.phone}</dd></div>
            <div><dt>Current school</dt><dd>{app.previousSchool || "Not given"}</dd></div>
            {app.supportNeeds && <div className="full"><dt>What we should know</dt><dd>{app.supportNeeds}</dd></div>}
          </dl>
          {canWithdraw(app.status) && (
            <details className="confirm">
              <summary>Withdraw this application</summary>
              <p>This cannot be undone. You would need to send a new form to apply again.</p>
              <ActionForm action={withdrawAction} groups={[]} hidden={{ id: app.id }} submit="Yes, withdraw it" busy="Withdrawing…" />
            </details>
          )}
        </section>
        <section className="panel"><h2>Updates</h2><History events={app.events} /></section>
      </div>
    </>
  );
}
