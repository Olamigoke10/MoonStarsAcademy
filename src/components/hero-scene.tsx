import Image from "next/image";
import student from "../../public/images/student.png";
import { STAR } from "./star";

/** x, y, size of each star; the thread joins them in order around the moon. */
const STARS = [[60, 430, 44], [86, 250, 64], [190, 92, 40], [352, 38, 78], [520, 104, 42], [610, 262, 60], [628, 440, 38]] as const;

export function HeroScene() {
  return (
    <div className="scene">
      <svg className="sky" viewBox="0 0 680 640" aria-hidden="true">
        <circle cx="346" cy="344" r="238" fill="var(--moon)" />
        <circle cx="236" cy="262" r="30" fill="#ffe7a6" /><circle cx="462" cy="226" r="18" fill="#ffe7a6" />
        <circle cx="498" cy="372" r="36" fill="#ffe7a6" /><circle cx="190" cy="404" r="20" fill="#ffe7a6" />
        <polyline className="draw" pathLength="1" points={STARS.map(([x, y]) => `${x},${y}`).join(" ")}
          fill="none" stroke="var(--ink)" strokeWidth="2.500" />
        {STARS.map(([x, y, size], i) => (
          <g key={x} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 48})`}>
            <path className="pop" style={{ "--i": i } as React.CSSProperties} d={STAR} fill={i % 3 === 1 ? "var(--tomato)" : i % 3 === 2 ? "var(--cobalt)" : "var(--white)"} stroke="var(--ink)" strokeWidth={2.5 * 48 / size} strokeLinejoin="round" />
          </g>
        ))}
      </svg>
      <Image src={student} alt="A smiling pupil with a backpack, holding a notebook" priority sizes="260px" />
    </div>
  );
}

export function Hills() {
  return (
    <>
      <svg className="hills back" viewBox="0 0 1440 210" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120C240 20 420 40 700 110s420 40 740-70v170H0Z" fill="var(--tomato)" />
      </svg>
      <svg className="hills" viewBox="0 0 1440 130" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 40c300-60 520 60 820 50s400-90 620-50v90H0Z" fill="var(--cobalt)" />
      </svg>
    </>
  );
}
