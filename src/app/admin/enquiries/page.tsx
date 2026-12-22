import type { Metadata } from "next";
import { handledAction } from "@/actions/office";
import { formatDate } from "@/lib/format";
import { getDb } from "@/server/db";
import { listEnquiries } from "@/server/enquiries";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Enquiries" };

export default async function Enquiries() {
  await requireAdmin();
  const list = await listEnquiries(await getDb());
  return (
    <>
      <h1>Enquiries</h1>
      {list.length === 0 && <div className="empty"><h2>No messages yet</h2></div>}
      <ul className="cards">
        {list.map((item) => (
          <li key={item.id} className="panel">
            <div className="between">
              <h2>{item.name}</h2>
              <span className={item.handled ? "status withdrawn" : "status assessment"}>{item.handled ? "Done" : "Open"}</span>
            </div>
            <p className="soft">{item.topic}, {formatDate(item.createdAt)}</p>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{item.message}</p>
            <div className="row">
              <a className="button small" href={`mailto:${encodeURIComponent(item.email)}`}>Reply by email<span className="hidden"> to {item.name}</span></a>
              {item.phone && <a className="button plain small" href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}>Call {item.phone}</a>}
              <form action={handledAction}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="on" value={String(!item.handled)} />
                <button className="button plain small">{item.handled ? "Reopen" : "Mark as done"}</button>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
