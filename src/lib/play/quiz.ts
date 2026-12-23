import { bank, type Age, type Row, type TopicId } from "@/content/quiz";
import { ROUND } from "./progress";

export type Question = { text: string; options: string[]; answer: string; why: string };
type Random = () => number;

const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = between(random, 0, i);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function sum(age: Age, random: Random): { text: string; value: number; why: string } {
  const kind = between(random, 0, 2);
  if (age === "younger") {
    const a = between(random, 2, 10), b = between(random, 1, 9);
    if (kind === 0) return { text: `${a} + ${b} = ?`, value: a + b, why: `Start at ${a} and count on ${b} to reach ${a + b}.` };
    if (kind === 1) return { text: `${a + b} − ${b} = ?`, value: a, why: `Start at ${a + b} and count back ${b} to reach ${a}.` };
    return { text: `Tolu has ${a} oranges and gets ${b} more. How many now?`, value: a + b, why: `${a} + ${b} = ${a + b}` };
  }
  const a = between(random, 3, 12), b = between(random, 3, 12);
  if (kind === 0) return { text: `${a} × ${b} = ?`, value: a * b, why: `${a} groups of ${b} make ${a * b}.` };
  if (kind === 1) return { text: `${a * b} ÷ ${b} = ?`, value: a, why: `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${b} = ${a}.` };
  return { text: `${a} friends each pay ₦${b * 10}. How much is that altogether?`, value: a * b * 10, why: `${a} × ${b * 10} = ${a * b * 10}` };
}

function mathsRow(age: Age, random: Random): Row {
  const { text, value, why } = sum(age, random);
  const naira = text.includes("₦");
  const step = naira ? 10 : 1;
  // Near misses, which are always two different numbers above zero.
  const near = shuffle([value + step, value + 2 * step, ...[value - step, value - 2 * step].filter((n) => n > 0)], random);
  const show = (n: number) => (naira ? `₦${n}` : String(n));
  return [text, show(value), show(near[0]!), show(near[1]!), why];
}

/** Eight different questions, with their answers in a mixed order. */
export function newRound(topic: TopicId, age: Age, random: Random = Math.random): Question[] {
  let rows: Row[];
  if (topic === "maths") {
    const made = new Map<string, Row>();
    while (made.size < ROUND) {
      const row = mathsRow(age, random);
      made.set(row[0], row);
    }
    rows = [...made.values()];
  } else {
    rows = shuffle(bank[topic][age], random).slice(0, ROUND);
  }
  return rows.map(([text, answer, b, c, why]) => ({ text, answer, why, options: shuffle([answer, b, c], random) }));
}
