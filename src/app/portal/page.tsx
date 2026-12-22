import type { Metadata } from "next";
import Link from "next/link";
import { Status } from "@/components/status";
import { listFamilyApplications } from "@/server/applications";
import { getDb } from "@/server/db";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Your family" };

export default async function Portal() {
  const user = await requireUser();
  const apps = await listFamilyApplications(await getDb(), user.id);
  return (
    <>
      <div className="between">
        <h1>Hello, {user.firstName}</h1>
        {apps.length > 0 && <Link className="button" href="/portal/apply">Apply for another child</Link>}
      </div>
      {apps.length === 0 ? (
        <div className="empty stack">
          <h2>Let’s find your child a place</h2>
          <p>The form takes about five minutes. Have your child’s date of birth ready.</p>
          <Link className="button" href="/portal/apply">Start an application</Link>
        </div>
      ) : (
        <ul className="cards">
          {apps.map((app) => (
            <li key={app.id}>
              <Link href={`/portal/applications/${app.id}`}>
                <h2>{app.childFirstName} {app.childLastName}</h2>
                <Status status={app.status} />
                <span className="soft">{app.level}, {app.session}. Reference {app.reference}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
