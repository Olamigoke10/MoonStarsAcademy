import type { Metadata } from "next";
import Link from "next/link";
import { Constellation } from "@/components/constellation";
import { PageHead } from "@/components/page-head";
import { achievements, school } from "@/content/school";

export const metadata: Metadata = {
  title: "About",
  description: `The history and mission of ${school.fullName}, teaching children in Lagos since ${school.founded}.`,
};

export default function About() {
  return (
    <>
      <PageHead title="More than just a school">
        {school.fullName} has been a nurturing place to learn since {school.founded}.
      </PageHead>
      <section className="band">
        <div className="wrap columns">
          <div className="prose">
            <h2>Our history</h2>
            <p>The academy was founded in {school.founded} to give children a caring and enriching education. We have held to high standards ever since: in the classroom, in character, and in the way we look after the whole child.</p>
            <p>Our curriculum gives pupils the knowledge and skills they need in a world that keeps changing. Our teachers are committed to a classroom that is supportive and never dull.</p>
            <p>We encourage creativity, individuality and a passion for exploring, so that every child’s talents are celebrated.</p>
          </div>
          <div className="empty stack">
            <h2>Our mission</h2>
            <p className="lead">To inspire a love of learning, and give every pupil what they need to reach their full potential.</p>
            <Link className="button" href="/contact">Arrange a visit</Link>
          </div>
        </div>
      </section>
      <section className="band cobalt on-dark">
        <div className="wrap">
          <h2>What we are proud of</h2>
          <Constellation points={achievements.map((a) => ({ ...a }))} />
        </div>
      </section>
    </>
  );
}
