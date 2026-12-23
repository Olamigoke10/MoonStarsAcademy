import { pictures, type PictureId } from "@/content/pictures";

export type Count = { id: string; name: string; labels: string[]; clue: (step: number) => string };

const times = (n: number) => Array.from({ length: 10 }, (_, i) => String((i + 1) * n));
const steps = (n: number): Count => ({
  id: `count-${n}`, name: `Count in ${n}s`, labels: times(n),
  clue: (i) => (i === 0 ? `Count in ${n}s. Start at ${n}.` : `${i * n} and ${n} more is…`),
});
const table = (n: number): Count => ({
  id: `times-${n}`, name: `${n} times table`, labels: times(n), clue: (i) => `${i + 1} × ${n} = …`,
});
const next = (labels: string[]) => (i: number) => (i === 0 ? `Start at ${labels[0]}.` : `What comes after ${labels[i - 1]}?`);
const letters = [..."ABCDEFGHIJ"];

export const levels: { name: string; classes: string; counts: Count[] }[] = [
  { name: "Little Stars", classes: "Nursery", counts: [
    { id: "numbers", name: "1 to 10", labels: times(1), clue: next(times(1)) },
    { id: "letters", name: "A to J", labels: letters, clue: next(letters) },
  ] },
  { name: "Rising Stars", classes: "Primary 1 to 3", counts: [steps(2), steps(5), steps(10)] },
  { name: "Super Stars", classes: "Primary 4 to 6", counts: [3, 4, 6, 7, 8, 9, 11, 12].map(table) },
];

/** A picture not found yet, or any but the last one once all are found. */
export function pickPicture(found: readonly string[], last?: PictureId, random = Math.random) {
  const others = pictures.filter((p) => p.id !== last);
  const fresh = others.filter((p) => !found.includes(p.id));
  const pool = fresh.length ? fresh : others;
  return pool[Math.floor(random() * pool.length)]!;
}
