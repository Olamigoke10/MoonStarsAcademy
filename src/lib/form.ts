import type { z } from "zod";
import { UserError } from "@/server/errors";

export type FormState = {
  ok?: string;
  error?: string;
  fields?: Record<string, string>;
  /** What was typed, so nothing is lost when a field needs fixing. Never passwords. */
  values?: Record<string, string>;
};
export type FormAction = (state: FormState, data: FormData) => Promise<FormState>;

/** Validates a form, runs `work`, and turns anything the person can fix into form state. */
export async function submit<S extends z.ZodType>(
  schema: S, data: FormData, work: (input: z.output<S>) => Promise<string | void>,
): Promise<FormState> {
  const raw: Record<string, string> = {};
  for (const [key, value] of data) if (typeof value === "string" && !key.startsWith("$")) raw[key] = value;
  const values = Object.fromEntries(Object.entries(raw).filter(([key]) => !/password/i.test(key)));

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] ??= issue.message;
    return { error: "Some answers need another look.", fields, values };
  }
  try {
    return { ok: (await work(parsed.data)) || "Saved." };
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    return error.field
      ? { error: "Some answers need another look.", fields: { [error.field]: error.message }, values }
      : { error: error.message, values };
  }
}
