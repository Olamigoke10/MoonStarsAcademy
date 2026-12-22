import type { Point } from "@/components/constellation";
import type { ApplicationStatus } from "@/server/db/schema";

/** The four stars a family follows. Null once an application is withdrawn. */
export function journey(status: ApplicationStatus): Point[] | null {
  const at = { submitted: 0, reviewing: 1, assessment: 2, offered: 3, declined: 3, withdrawn: -1 }[status];
  if (at < 0) return null;
  const decision = {
    offered: { name: "Place offered", text: "Congratulations! The office will be in touch about joining." },
    declined: { name: "Not offered", text: "We could not offer a place this time." },
  }[status as string] ?? { name: "Decision", text: "We tell you here." };
  return [
    { name: "Received", text: "The office has your form." },
    { name: "Being reviewed", text: "We are reading it carefully." },
    { name: "Assessment", text: "We meet your child." },
    decision,
  ].map((point, i) => ({ ...point, state: i < at ? "done" : i === at ? "now" : "todo" }));
}
