import { Star } from "./star";

export type Point = { name: string; text?: React.ReactNode; state?: "done" | "now" | "todo" };

const HEIGHTS = [112, 44, 92, 30, 104, 56];

/** Stars joined by lines. With `state`, lines are solid up to the current star. */
export function Constellation({ points, heading: Heading = "h3" }: { points: Point[]; heading?: "h2" | "h3" }) {
  const y = (i: number) => HEIGHTS[i % HEIGHTS.length]!;
  const reached = (i: number) => points[i + 1]?.state !== "todo";
  return (
    <ol className="constellation" style={{ "--n": points.length } as React.CSSProperties}>
      {points.map((point, i) => (
        <li key={point.name} className={`${point.state ?? "done"}${reached(i) ? " linked" : ""}`}
          style={{ "--y": y(i) } as React.CSSProperties} aria-current={point.state === "now" ? "step" : undefined}>
          {i < points.length - 1 && (
            <svg aria-hidden="true" className="thread" viewBox="0 0 100 150" preserveAspectRatio="none">
              <line x1="0" y1={y(i)} x2="100" y2={y(i + 1)} className={reached(i) ? "done" : undefined} />
            </svg>
          )}
          <Star className="star" />
          <Heading>{point.name}</Heading>
          {point.text && <p>{point.text}</p>}
          {point.state && <span className="hidden">{{ done: "Done", now: "Current step", todo: "Still to come" }[point.state]}</span>}
        </li>
      ))}
    </ol>
  );
}
