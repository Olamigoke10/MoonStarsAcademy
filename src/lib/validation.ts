import { z } from "zod";
import { enquiryTopics, levels, openSessions, relationships } from "@/content/school";

const line = (label: string, max = 80) =>
  z.string(`Enter ${label}`).trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`);
const optional = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`).default("");
const email = z.string("Enter an email address").trim().toLowerCase().max(254).pipe(z.email("Enter an email address like name@example.com"));
const PHONE = /^\+?[\d\s()-]{7,20}$/;
const phone = z.string("Enter a phone number").trim().regex(PHONE, "Enter a phone number, like 0808 123 4567");
const optionalPhone = z.union([z.literal(""), phone]).default("");
const newPassword = z.string("Enter a password").min(10, "Use at least 10 characters").max(200, "Keep this under 200 characters");

export const signupSchema = z.object({
  firstName: line("your first name"),
  lastName: line("your last name"),
  email,
  password: newPassword,
});

export const loginSchema = z.object({ email, password: z.string("Enter your password").min(1, "Enter your password").max(200) });

export const profileSchema = z.object({
  firstName: line("your first name"),
  lastName: line("your last name"),
  phone: optionalPhone,
  address: optional(200),
});

export const passwordSchema = z.object({
  currentPassword: z.string("Enter your current password").min(1, "Enter your current password").max(200),
  newPassword,
});

/** A real calendar date for a child aged 1 to 20. */
const dateOfBirth = z.iso.date("Enter a date of birth").refine((value) => {
  const years = (Date.now() - Date.parse(value)) / (365.25 * 86_400_000);
  return years >= 1 && years <= 20;
}, "Check the year: this should be your child’s date of birth");

export const applicationSchema = z.object({
  childFirstName: line("your child’s first name"),
  childLastName: line("your child’s last name"),
  dateOfBirth,
  level: z.enum(levels, "Choose a class"),
  session: z.string("Choose a school year").refine((s) => openSessions().includes(s), "Choose a school year"),
  relationship: z.enum(relationships, "Choose how you are related"),
  phone,
  previousSchool: optional(120),
  supportNeeds: optional(1000),
});

export const enquirySchema = z.object({
  name: line("your name"),
  email,
  phone: optionalPhone,
  topic: z.enum(enquiryTopics, "Choose a topic"),
  message: line("a message", 2000),
});

export const staffStatuses = ["submitted", "reviewing", "assessment", "offered", "declined"] as const;
export const statusSchema = z.object({
  id: z.uuid(),
  /** The status the staff member was looking at, to catch two people editing at once. */
  from: z.enum(staffStatuses),
  to: z.enum(staffStatuses, "Choose a status"),
  note: optional(1000),
});

export const newsSchema = z.object({
  title: line("a title", 120),
  summary: line("a summary", 240),
  body: line("the story", 20_000),
});

export const idSchema = z.uuid();

export type SignupInput = z.infer<typeof signupSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ApplicationInput = z.infer<typeof applicationSchema>;
export type EnquiryInput = z.infer<typeof enquirySchema>;
export type NewsInput = z.infer<typeof newsSchema>;
export type StatusInput = z.infer<typeof statusSchema>;
