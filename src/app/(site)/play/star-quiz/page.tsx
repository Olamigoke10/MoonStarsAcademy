import type { Metadata } from "next";
import Link from "next/link";
import { StarQuiz } from "@/components/play/star-quiz";

export const metadata: Metadata = { title: "Star Quiz", description: "Eight quick questions on maths, science, words, Nigeria or space. For Primary 1 to 6." };

export default function Page() {
  return (
    <div className="game">
      <div className="wrap">
        <div className="game-title"><Link href="/play">All games</Link><h1>Star Quiz</h1></div>
        <noscript><p className="notice">This game needs JavaScript. Turn it on in your browser to play.</p></noscript>
        <StarQuiz />
      </div>
    </div>
  );
}
