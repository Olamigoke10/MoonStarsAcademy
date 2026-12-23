import { describe, expect, it } from "vitest";
import { pictures } from "@/content/pictures";
import { ages, bank, topics } from "@/content/quiz";
import { levels, pickPicture } from "@/lib/play/joiner";
import { empty, parseProgress, ROUND } from "@/lib/play/progress";
import { newRound, shuffle } from "@/lib/play/quiz";

/** A repeatable stand-in for Math.random. */
const seeded = (seed: number) => () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

describe("Star Joiner", () => {
  it("has pictures with ten stars, easy to tap and inside the board", () => {
    for (const { id, points } of pictures) {
      expect(points, id).toHaveLength(10);
      points.forEach(([x, y], i) => {
        expect(Math.min(x, y, 100 - x, 100 - y), id).toBeGreaterThanOrEqual(8);
        for (const [a, b] of points.slice(i + 1)) expect(Math.hypot(x - a, y - b), `${id} star ${i + 1}`).toBeGreaterThanOrEqual(15);
      });
    }
  });

  it("counts correctly at every level", () => {
    const counts = levels.flatMap((l) => l.counts);
    for (const c of counts) expect(new Set(c.labels).size, c.id).toBe(10);
    const get = (id: string) => counts.find((c) => c.id === id)!;
    expect(get("numbers").labels.join()).toBe("1,2,3,4,5,6,7,8,9,10");
    expect(get("letters").labels.at(-1)).toBe("J");
    expect(get("letters").clue(3)).toBe("What comes after C?");
    expect(get("count-5").clue(3)).toBe("15 and 5 more is…");
    expect(get("count-5").labels[3]).toBe("20");
    expect(get("times-7").clue(7)).toBe("8 × 7 = …");
    expect(get("times-7").labels[7]).toBe("56");
  });

  it("offers new pictures first, and never the same one twice running", () => {
    const allButFish = pictures.map((p) => p.id).filter((id) => id !== "fish");
    for (let s = 1; s < 50; s++) {
      expect(pickPicture(allButFish, "lion", seeded(s)).id).toBe("fish");
      expect(pickPicture(pictures.map((p) => p.id), "lion", seeded(s)).id).not.toBe("lion");
    }
  });
});

describe("Star Quiz", () => {
  it("has enough well-formed questions, none repeated", () => {
    const seen = new Set<string>();
    for (const [topic, byAge] of Object.entries(bank)) for (const rows of Object.values(byAge)) {
      expect(rows.length, topic).toBeGreaterThanOrEqual(12);
      for (const [question, a, b, c, why] of rows) {
        expect(new Set([a, b, c]).size, question).toBe(3);
        expect(why.length, question).toBeGreaterThan(5);
        const key = `${question} ${[a, b, c].sort()}`;
        expect(seen.has(key), question).toBe(false);
        seen.add(key);
      }
    }
  });

  it("deals eight different questions that contain their own answer", () => {
    for (const { id } of topics) for (const age of ages) for (let s = 1; s < 40; s++) {
      const round = newRound(id, age.id, seeded(s));
      expect(round).toHaveLength(ROUND);
      expect(new Set(round.map((q) => q.text)).size).toBe(ROUND);
      for (const q of round) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size, q.text).toBe(3);
      }
    }
  });

  it("gets every maths answer right, with no negative choices", () => {
    for (const age of ages) for (let s = 1; s < 200; s++) for (const q of newRound("maths", age.id, seeded(s))) {
      const [a, b] = q.text.match(/\d+/g)!.map(Number) as [number, number];
      const right = q.text.includes("−") ? a - b : q.text.includes("÷") ? a / b : /×|₦/.test(q.text) ? a * b : a + b;
      expect(Number(q.answer.replace("₦", "")), q.text).toBe(right);
      for (const option of q.options) expect(Number(option.replace("₦", ""))).toBeGreaterThan(0);
    }
  });

  it("shuffles without losing anything, and moves the right answer around", () => {
    expect(shuffle([1, 2, 3, 4], seeded(3)).sort()).toEqual([1, 2, 3, 4]);
    const places = new Set(Array.from({ length: 30 }, (_, s) => newRound("space", "older", seeded(s + 1))).flat().map((q) => q.options.indexOf(q.answer)));
    expect([...places].sort()).toEqual([0, 1, 2]);
  });
});

it("reads saved progress safely", () => {
  expect(parseProgress(null)).toEqual(empty);
  expect(parseProgress("{broken")).toEqual(empty);
  expect(parseProgress("[1]")).toEqual(empty);
  expect(parseProgress(JSON.stringify({ found: ["lion", "dragon"], best: { "maths-older": 7, "space-older": 99, cheese: 3 }, sound: "yes" })))
    .toEqual({ found: ["lion"], best: { "maths-older": 7 }, sound: false });
});
