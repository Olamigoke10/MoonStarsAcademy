import { describe, expect, it } from "vitest";
import { submit } from "@/lib/form";
import { formatDate, formatDay } from "@/lib/format";
import { signupSchema } from "@/lib/validation";
import { UserError } from "@/server/errors";

const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
};
const good = { firstName: "Ada", lastName: "Obi", email: "ada@example.com", password: "correct horse" };

describe("submit", () => {
  it("returns field messages and what was typed, but never the password", async () => {
    const state = await submit(signupSchema, form({ ...good, email: "nope" }), async () => {});
    expect(state.fields?.email).toContain("email address");
    expect(state.values).toEqual({ firstName: "Ada", lastName: "Obi", email: "nope" });
  });

  it("shows problems people can fix and lets real faults through", async () => {
    const taken = await submit(signupSchema, form(good), async () => { throw new UserError("Taken", "email"); });
    expect(taken.fields).toEqual({ email: "Taken" });
    await expect(submit(signupSchema, form(good), async () => { throw new Error("db down"); })).rejects.toThrow("db down");
    expect((await submit(signupSchema, form(good), async () => "Done")).ok).toBe("Done");
  });
});

it("formats dates for Lagos", () => {
  expect(formatDate(new Date("2026-01-31T23:30:00Z"))).toBe("1 February 2026");
  expect(formatDay("2019-04-02")).toBe("2 April 2019");
});
