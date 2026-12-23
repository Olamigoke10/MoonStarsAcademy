import type { Metadata } from "next";
import Link from "next/link";
import { ClearProgress } from "@/components/play/parts";
import { Picture } from "@/components/play/picture";
import { PageHead } from "@/components/page-head";
import { Star } from "@/components/star";

export const metadata: Metadata = {
  title: "Play",
  description: "Free learning games for children: join the stars to find hidden pictures, or light up the sky in a quiz.",
};

export default function Play() {
  return (
    <>
      <PageHead title="Come and play">Two games to make you think. They are free, and you do not need to sign in.</PageHead>
      <div className="games">
        <Link href="/play/star-joiner" className="cobalt on-dark">
          <div className="game-art"><Picture id="rocket" /></div>
          <h2>Star Joiner</h2>
          <p className="lead">Count from star to star. What picture is hiding in the sky?</p>
          <span className="go">Play Star Joiner</span>
        </Link>
        <Link href="/play/star-quiz" className="tomato">
          <div className="game-art quiz-sky">{[1, 1, 1, 1, 1, 0, 0, 0].map((on, i) => <Star key={i} className={on ? "on" : undefined} />)}</div>
          <h2>Star Quiz</h2>
          <p className="lead">Eight questions, eight stars. How many can you light?</p>
          <span className="go">Play Star Quiz</span>
        </Link>
      </div>
      <section className="band">
        <div className="wrap columns">
          <div className="prose">
            <h2>For grown-ups</h2>
            <p>The games have no adverts and no chat, and they never ask for a child’s name. Stars and pictures are saved only on this device, and nothing is sent to the school.</p>
            <p>Star Joiner starts with counting to 10 for Nursery and goes up to the 12 times table. Star Quiz has questions for Primary 1 to 3 and Primary 4 to 6.</p>
          </div>
          <div className="empty stack">
            <h2>Sharing a phone?</h2>
            <p>Clear the saved stars so that the next child can start afresh.</p>
            <ClearProgress />
          </div>
        </div>
      </section>
    </>
  );
}
