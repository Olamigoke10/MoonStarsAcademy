import type { Metadata } from "next";
import Link from "next/link";
import { Status } from "@/components/status";
import { formatDate, statusLabel } from "@/lib/format";
import { countByStatus, searchApplications } from "@/server/applications";
import { getDb } from "@/server/db";
import { applicationStatus, type ApplicationStatus } from "@/server/db/schema";
import { countOpenEnquiries } from "@/server/enquiries";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Applications" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function Office({ searchParams }: Props) {
  await requireAdmin();
  const params = await searchParams;
  const query = one(params.q).slice(0, 100);
  const status = applicationStatus.enumValues.find((s) => s === one(params.status)) as ApplicationStatus | undefined;
  const wanted = Math.min(Math.max(Number.parseInt(one(params.page), 10) || 1, 1), 100_000);
  const db = await getDb();
  const [counts, open, result] = await Promise.all([
    countByStatus(db), countOpenEnquiries(db), searchApplications(db, { query, status, page: wanted }),
  ]);
  const pageHref = (page: number) =>
    `/admin?${new URLSearchParams({ ...(query && { q: query }), ...(status && { status }), page: String(page) })}`;
  return (
    <>
      <h1>Applications</h1>
      <nav className="tally" aria-label="To do">
        {(["submitted", "reviewing", "assessment"] as const).map((s) => (
          <Link key={s} href={`/admin?status=${s}`}><b>{counts[s]}</b><span>{statusLabel[s]}</span></Link>
        ))}
        <Link href="/admin/enquiries"><b>{open}</b><span>Open enquiries</span></Link>
      </nav>
      <form className="search" role="search">
        <div className="field"><label htmlFor="q">Search</label>
          <input id="q" name="q" type="search" defaultValue={query} placeholder="Child, parent, email or reference" /></div>
        <div className="field"><label htmlFor="status">Status</label>
          <select key={status} id="status" name="status" defaultValue={status ?? ""}>
            <option value="">All</option>
            {applicationStatus.enumValues.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
          </select></div>
        <button className="button">Search</button>
      </form>
      {result.rows.length === 0 ? (
        <div className="empty stack">
          <h2>{query || status ? "Nothing matches" : "No applications yet"}</h2>
          {query || status ? <Link href="/admin">Show all applications</Link> : <p>They appear here as soon as a family sends one.</p>}
        </div>
      ) : (
        <section>
          <p className="soft" role="status">{result.total} {result.total === 1 ? "application" : "applications"}</p>
          <table className="table">
            <thead><tr><th>Child</th><th>Status</th><th>Class</th><th>Parent</th><th>Received</th></tr></thead>
            <tbody>
              {result.rows.map(({ app, parent }) => (
                <tr key={app.id}>
                  <td><Link href={`/admin/applications/${app.id}`}>{app.childFirstName} {app.childLastName}</Link><br /><span className="soft">{app.reference}</span></td>
                  <td><Status status={app.status} /></td>
                  <td>{app.level}<br /><span className="soft">{app.session}</span></td>
                  <td>{parent.firstName} {parent.lastName}</td>
                  <td>{formatDate(app.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {result.pages > 1 && (
        <nav className="between" aria-label="Pages">
          {result.page > 1 ? <Link className="button plain small" href={pageHref(result.page - 1)}>Newer</Link> : <span />}
          <span>Page {result.page} of {result.pages}</span>
          {result.page < result.pages ? <Link className="button plain small" href={pageHref(result.page + 1)}>Older</Link> : <span />}
        </nav>
      )}
    </>
  );
}
