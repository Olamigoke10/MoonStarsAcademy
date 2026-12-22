import type { FieldSpec } from "./action-form";

export const newsFields: FieldSpec[] = [
  { name: "title", label: "Title" },
  { name: "summary", label: "Summary", type: "textarea", rows: 2, hint: "One or two sentences, shown in lists" },
  { name: "body", label: "Story", type: "textarea", rows: 14, hint: "Leave an empty line between paragraphs" },
];
