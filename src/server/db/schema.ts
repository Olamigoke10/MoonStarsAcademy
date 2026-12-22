import { sql } from "drizzle-orm";
import {
  boolean, date, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const at = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => at("created_at").notNull().defaultNow();

export const role = pgEnum("role", ["parent", "admin"]);
export const applicationStatus = pgEnum("application_status", [
  "submitted", "reviewing", "assessment", "offered", "declined", "withdrawn",
]);

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull().default(""),
  address: text("address").notNull().default(""),
  role: role("role").notNull().default("parent"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("users_email_idx").on(sql`lower(${t.email})`)]);

/** `id` is the SHA-256 of the cookie token, so a leaked table cannot be used to sign in. */
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: at("expires_at").notNull(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const applications = pgTable("applications", {
  id: id(),
  reference: text("reference").notNull().unique(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  childFirstName: text("child_first_name").notNull(),
  childLastName: text("child_last_name").notNull(),
  dateOfBirth: date("date_of_birth", { mode: "string" }).notNull(),
  level: text("level").notNull(),
  session: text("session").notNull(),
  relationship: text("relationship").notNull(),
  phone: text("phone").notNull(),
  previousSchool: text("previous_school").notNull().default(""),
  supportNeeds: text("support_needs").notNull().default(""),
  status: applicationStatus("status").notNull().default("submitted"),
  createdAt: createdAt(),
  updatedAt: at("updated_at").notNull().defaultNow(),
}, (t) => [index("applications_user_idx").on(t.userId), index("applications_status_idx").on(t.status)]);

/** History of an application. Notes are written for, and shown to, the family. */
export const applicationEvents = pgTable("application_events", {
  id: id(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  status: applicationStatus("status").notNull(),
  note: text("note").notNull().default(""),
  createdAt: createdAt(),
}, (t) => [index("application_events_app_idx").on(t.applicationId)]);

export const enquiries = pgTable("enquiries", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull().default(""),
  topic: text("topic").notNull(),
  message: text("message").notNull(),
  handled: boolean("handled").notNull().default(false),
  createdAt: createdAt(),
});

export const news = pgTable("news", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  /** Null while the story is a draft. */
  publishedAt: at("published_at"),
  createdAt: createdAt(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: at("reset_at").notNull(),
});

export type User = typeof users.$inferSelect;
export type Application = typeof applications.$inferSelect;
export type ApplicationStatus = Application["status"];
export type Enquiry = typeof enquiries.$inferSelect;
export type News = typeof news.$inferSelect;
