import { formatDate, statusLabel } from "@/lib/format";
import type { ApplicationStatus } from "@/server/db/schema";

export function Status({ status }: { status: ApplicationStatus }) {
  return <span className={`status ${status}`}>{statusLabel[status]}</span>;
}

export function History({ events }: { events: { id: string; status: ApplicationStatus; note: string; createdAt: Date }[] }) {
  return (
    <ol className="log">
      {[...events].reverse().map((event) => (
        <li key={event.id}>
          <b>{statusLabel[event.status]}</b> <span className="soft">{formatDate(event.createdAt)}</span>
          {event.note && <p>{event.note}</p>}
        </li>
      ))}
    </ol>
  );
}
