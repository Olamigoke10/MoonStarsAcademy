import { pictures } from "@/content/pictures";
import { ages, topics } from "@/content/quiz";

export type Progress = { found: string[]; best: Record<string, number>; sound: boolean };
export const empty: Progress = { found: [], best: {}, sound: false };
export const ROUND = 8;
export const quizKey = (topic: string, age: string) => `${topic}-${age}`;

/** Reads saved progress, dropping anything damaged or no longer in the games. */
export function parseProgress(saved: string | null): Progress {
  let raw: unknown;
  try { raw = JSON.parse(saved ?? "null"); } catch { return empty; }
  if (typeof raw !== "object" || raw === null) return empty;
  const { found, best, sound } = raw as Record<string, unknown>;
  const scores = typeof best === "object" && best !== null ? (best as Record<string, unknown>) : {};
  const keys = topics.flatMap((t) => ages.map((a) => quizKey(t.id, a.id)));
  return {
    found: pictures.map((p) => p.id).filter((id) => Array.isArray(found) && found.includes(id)),
    best: Object.fromEntries(keys.flatMap((key) => {
      const score = scores[key];
      return typeof score === "number" && Number.isInteger(score) && score >= 0 && score <= ROUND ? [[key, score]] : [];
    })),
    sound: sound === true,
  };
}
