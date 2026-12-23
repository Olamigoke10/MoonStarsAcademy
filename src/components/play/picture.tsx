import { pictures, type PictureId } from "@/content/pictures";

const ink = "var(--ink)", gold = "var(--marigold)", sky = "var(--sky)", tomato = "var(--tomato)", moon = "var(--moon)", white = "var(--white)";
const eye = (x: number, y: number) => <circle cx={x} cy={y} r="2.8" fill={ink} stroke="none" />;

/** What appears inside each outline once its stars are joined. */
const art: Record<PictureId, { fill: string; inside: React.ReactNode }> = {
  rocket: { fill: white, inside: <>
    <path d="M50 8 66 32H34Z" fill={tomato} /><path d="M66 56 88 78H66ZM34 56 12 78h22Z" fill={tomato} />
    <circle cx="50" cy="46" r="8" fill={sky} /><path d="M34 78 50 92 66 78Z" fill={gold} /></> },
  fish: { fill: tomato, inside: <>
    <path d="M68 38 92 22 84 50 92 78 68 62Z" fill={gold} /><path d="M36 34q10 16 0 34" fill="none" /><path d="M52 40q6 10 0 20" fill="none" />
    <circle cx="24" cy="44" r="5.500" fill={white} />{eye(23, 44)}</> },
  danfo: { fill: gold, inside: <>
    <path d="M14 34 28 30V46H14ZM34 30H48V46H34ZM54 30H67L76 46H54Z" fill={sky} />
    <path d="M9 53H88M9 60H91" stroke={ink} strokeWidth="3" /><circle cx="27" cy="77" r="9" fill={ink} /><circle cx="27" cy="77" r="3.500" fill={white} />
    <circle cx="74" cy="77" r="9" fill={ink} /><circle cx="74" cy="77" r="3.500" fill={white} /></> },
  drum: { fill: tomato, inside: <>
    <path d="M26 17 45 40V60L26 84M38 13 48 40V60L38 88M50 11V89M62 13 52 40V60L62 88M74 17 55 40V60L74 84" fill="none" stroke={moon} strokeWidth="1.800" />
    <path d="M20 14 50 8 80 14 50 22ZM20 86 50 92 80 86 50 78Z" fill={moon} /></> },
  lion: { fill: tomato, inside: <>
    <circle cx="31" cy="31" r="7" fill={gold} /><circle cx="69" cy="31" r="7" fill={gold} /><circle cx="50" cy="51" r="26" fill={gold} />
    {eye(40, 46)}{eye(60, 46)}<path d="M45 55h10l-5 6Z" fill={ink} /><path d="M50 61q-5 7-10 2M50 61q5 7 10 2" fill="none" /></> },
  house: { fill: moon, inside: <>
    <path d="M50 10 92 44 78 52H22L8 44Z" fill={tomato} /><path d="M43 90V66H57V90Z" fill="var(--cobalt)" />
    <path d="M27 60H38V72H27ZM62 60H73V72H62Z" fill={sky} /></> },
  butterfly: { fill: gold, inside: <>
    <path d="M50 30 78 50 84 80 50 66 16 80 22 50Z" fill={tomato} /><circle cx="76" cy="26" r="6" fill={sky} /><circle cx="24" cy="26" r="6" fill={sky} />
    <circle cx="70" cy="60" r="5" fill={moon} /><circle cx="30" cy="60" r="5" fill={moon} />
    <ellipse cx="50" cy="50" rx="4.500" ry="21" fill={moon} /><path d="M50 30 44 18M50 30 56 18" fill="none" /></> },
  crown: { fill: gold, inside: <>
    <path d="M17 69H83L80 84H20Z" fill={tomato} /><circle cx="50" cy="55" r="6" fill={sky} /><circle cx="28" cy="58" r="4" fill={white} /><circle cx="72" cy="58" r="4" fill={white} /></> },
};

export const outline = (id: PictureId) => pictures.find((p) => p.id === id)!.points.map((p) => p.join(",")).join(" ");

/** The finished picture. Decorative: always put its name beside it. */
export function Picture({ id }: { id: PictureId }) {
  return (
    <svg viewBox="0 0 100 100" className="picture" aria-hidden="true">
      <polygon points={outline(id)} fill={art[id].fill} />
      {art[id].inside}
    </svg>
  );
}
