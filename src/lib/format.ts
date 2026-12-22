import type { ApplicationStatus } from "@/server/db/schema";

const day = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" });
export const formatDate = (value: Date) => day.format(value);

/** A date without a time, such as a birthday. */
export const formatDay = (value: string) => day.format(new Date(`${value}T12:00:00Z`));

export const statusLabel: Record<ApplicationStatus, string> = {
  submitted: "Received",
  reviewing: "Being reviewed",
  assessment: "Assessment",
  offered: "Place offered",
  declined: "Not offered",
  withdrawn: "Withdrawn",
};
