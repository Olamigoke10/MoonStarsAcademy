import { signup } from "@/server/accounts";
import { openPglite, type Db } from "@/server/db";
import type { ApplicationInput } from "@/lib/validation";
import { openSessions } from "@/content/school";

export const freshDb = () => openPglite();

let n = 0;
export const parent = (db: Db) =>
  signup(db, { firstName: "Ada", lastName: "Obi", email: `parent${++n}@example.com`, password: "correct horse" });

export const application = (over: Partial<ApplicationInput> = {}): ApplicationInput => ({
  childFirstName: "Tobi", childLastName: "Obi", dateOfBirth: "2019-04-02", level: "Primary 1",
  session: openSessions()[0]!, relationship: "Mother", phone: "0808 123 4567", previousSchool: "", supportNeeds: "", ...over,
});
