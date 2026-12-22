/** USER_PASSWORD=... npm run user -- --email office@school.com --role admin [--first Ada --last Obi] */
import { parseArgs } from "node:util";
import { signupSchema } from "../src/lib/validation";
import { upsertUser } from "../src/server/accounts";
import { getDb } from "../src/server/db";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    role: { type: "string", default: "parent" },
    first: { type: "string", default: "School" },
    last: { type: "string", default: "Office" },
  },
});
const parsed = signupSchema.safeParse({
  email: values.email ?? "", password: process.env.USER_PASSWORD ?? "", firstName: values.first, lastName: values.last,
});
if (!parsed.success || (values.role !== "admin" && values.role !== "parent")) {
  console.error("Usage: USER_PASSWORD=<10+ characters> npm run user -- --email name@example.com --role admin|parent");
  process.exit(1);
}
const user = await upsertUser(await getDb(), { ...parsed.data, role: values.role });
console.log(`${user.email} can now sign in as ${user.role}.`);
process.exit(0);
