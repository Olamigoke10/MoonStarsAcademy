import type { Metadata } from "next";
import Link from "next/link";
import { StarJoiner } from "@/components/play/star-joiner";

export const metadata: Metadata = { title: "Star Joiner", description: "Count from star to star and find the picture hiding in the sky. For Nursery to Primary 6." };

export default function Page() {
  return (
    <div className="game">
      <div className="wrap">
        <div className="game-title"><Link href="/play">All games</Link><h1>Star Joiner</h1></div>
        <noscript><p className="notice">This game needs JavaScript. Turn it on in your browser to play.</p></noscript>
        <StarJoiner />
      </div>
    </div>
  );
}
