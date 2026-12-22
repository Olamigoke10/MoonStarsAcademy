import Image from "next/image";
import Link from "next/link";
import { Constellation } from "@/components/constellation";
import { HeroScene, Hills } from "@/components/hero-scene";
import { NewsList } from "@/components/news-list";
import { achievements, facilities, school } from "@/content/school";
import { getDb } from "@/server/db";
import { listPublished } from "@/server/news";
import children from "../../../public/images/children-books.png";

export const dynamic = "force-dynamic";

/** The page must still open for families if the database is down. */
async function latestNews() {
  try {
    return await listPublished(await getDb(), 3);
  } catch (error) {
    console.error("Could not load news for the home page", error);
    return [];
  }
}

export default async function Home() {
  const stories = await latestNews();
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="stack">
            <h1>We are a constellation of dreams</h1>
            <p className="lead">At {school.fullName} in Lagos, every pupil has a brilliance of their own. We help it shine.</p>
            <div className="row">
              <Link className="button" href="/admissions">Apply for a place</Link>
              <Link className="button plain" href="/contact">Talk to us</Link>
            </div>
          </div>
          <HeroScene />
        </div>
        <Hills />
      </section>

      <section className="band">
        <div className="wrap story">
          <div className="portrait">
            <Image src={children} alt="Two laughing children balancing books on their heads" sizes="(max-width: 860px) 80vw, 460px" />
          </div>
          <div className="stack">
            <h2>Teaching in Lagos since {school.founded}</h2>
            <p className="lead">Education goes beyond textbooks and classrooms. It is about curiosity, critical thinking and a strong sense of values.</p>
            <p>Our teachers give each child support, encouragement and room to explore, so that their own talents are noticed and celebrated.</p>
            <Link className="button plain" href="/about">Our story</Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="facilities">
        <div className="band" style={{ paddingTop: 0, paddingBottom: 40 }}>
          <h2 id="facilities" className="wrap">Everything a school day needs</h2>
        </div>
        <ul className="quilt">
          {facilities.map((item) => (
            <li key={item.name}>
              <h3>{item.name}</h3><p>{item.text}</p>
              <Image src={`/images/${item.icon}.png`} alt="" width={112} height={112} />
            </li>
          ))}
        </ul>
      </section>

      <section className="band cobalt on-dark">
        <div className="wrap">
          <h2>Where our pupils shine</h2>
          <Constellation points={achievements.map((a) => ({ ...a }))} />
        </div>
      </section>

      {stories.length > 0 && (
        <section className="band">
          <div className="wrap">
            <div className="between" style={{ marginBottom: 32 }}><h2>News</h2><Link href="/news">All news</Link></div>
            <NewsList stories={stories} />
          </div>
        </section>
      )}

      <ApplyBand />
    </>
  );
}

function ApplyBand() {
  return (
    <section className="band tomato">
      <div className="wrap between">
        <div className="stack">
          <h2>Find your child’s place among the stars</h2>
          <p className="lead">Apply online, then follow every step from your family page.</p>
        </div>
        <Link className="button" href="/admissions">How to apply</Link>
      </div>
    </section>
  );
}
