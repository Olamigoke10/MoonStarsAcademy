"use client";

import { useState } from "react";
import { pictures, type PictureId } from "@/content/pictures";
import { levels, pickPicture, type Count } from "@/lib/play/joiner";
import { Star } from "@/components/star";
import { Arrive, SoundButton } from "./parts";
import { Picture } from "./picture";
import { play, saveProgress, useProgress } from "./store";

const nameOf = (id: string) => pictures.find((p) => p.id === id)!.name;
const capital = (text: string) => text[0]!.toUpperCase() + text.slice(1);

type Game = { count: Count; picture: PictureId; round: number };

export function StarJoiner() {
  const { found } = useProgress();
  const [game, setGame] = useState<Game>();
  const start = (count: Count) => setGame((now) => ({
    count, picture: pickPicture(found, now?.picture).id, round: (now?.round ?? 0) + 1,
  }));

  if (game) {
    return <Board key={game.round} count={game.count} picture={game.picture}
      again={() => start(game.count)} leave={() => setGame(undefined)} />;
  }
  return (
    <div className="game-menu">
      <div className="between"><h2>Choose how to count</h2><SoundButton /></div>
      <div className="levels">
        {levels.map((level) => (
          <section key={level.name} aria-labelledby={level.counts[0]!.id}>
            <h3 id={level.counts[0]!.id}>{level.name}</h3>
            <p>{level.classes}</p>
            <div className="row">
              {level.counts.map((count) => <button type="button" key={count.id} className="button" onClick={() => start(count)}>{count.name}</button>)}
            </div>
          </section>
        ))}
      </div>
      <section className="night on-dark" aria-labelledby="night-sky">
        <h2 id="night-sky">My night sky</h2>
        <p>{found.length === 0 ? "Finish a picture and it will shine here." : `${found.length} of ${pictures.length} pictures found.`}</p>
        <ul>
          {pictures.map(({ id, name }) => found.includes(id)
            ? <li key={id}><Picture id={id} />{capital(name)}</li>
            : <li key={id} className="waiting"><span aria-hidden="true">?</span>Not found yet</li>)}
        </ul>
      </section>
    </div>
  );
}

function Board({ count, picture, again, leave }: { count: Count; picture: PictureId; again: () => void; leave: () => void }) {
  const { points, fact } = pictures.find((p) => p.id === picture)!;
  const [joined, setJoined] = useState(0);
  const [miss, setMiss] = useState<{ star: number; tries: number }>();
  const done = joined === points.length;
  const hint = !done && miss && miss.tries >= 2;

  function tap(star: number) {
    if (star < joined) return;
    if (star > joined) {
      setMiss({ star, tries: (miss?.tries ?? 0) + 1 });
      play("again");
      return;
    }
    setMiss(undefined);
    setJoined(joined + 1);
    if (star < points.length - 1) return play("good");
    play("done");
    saveProgress((now) => ({ ...now, found: [...new Set([...now.found, picture])] }));
  }

  // Read from top to bottom, so the order of the buttons does not give the answer away.
  const reading = points.map(([x, y], star) => ({ x, y, star })).sort((a, b) => a.y - b.y || a.x - b.x);

  return (
    <div className="joiner">
      <div className="joiner-say">
        {done ? (
          <>
            <Arrive key="found">You found {nameOf(picture)}!</Arrive>
            <p className="lead">{fact}</p>
            <div className="row">
              <button type="button" className="button" onClick={again}>Next picture</button>
              <button type="button" className="button plain" onClick={leave}>Choose another way to count</button>
            </div>
          </>
        ) : (
          <>
            <Arrive key="count">{count.name}</Arrive>
            <div role="status">
              <p className="clue">{count.clue(joined)}</p>
              <p className="help">{hint ? `Look for ${count.labels[joined]}. It is glowing.`
                : miss ? `That star says ${count.labels[miss.star]}. Have another go!`
                : joined === 0 ? "Tap the stars in order to find the hidden picture."
                : `${joined} of ${points.length} stars joined.`}</p>
            </div>
          </>
        )}
      </div>
      <div className={done ? "board done" : "board"}>
        {done ? <Picture id={picture} /> : (
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {points.slice(1, joined).map(([x, y], i) => <line key={i} className="draw" pathLength="1" x1={points[i]![0]} y1={points[i]![1]} x2={x} y2={y} />)}
          </svg>
        )}
        {!done && (
          <div role="group" aria-label="Stars">
            {reading.map(({ x, y, star }) => (
              <button type="button" key={`${star}-${miss?.star === star ? miss.tries : 0}`} aria-disabled={star < joined}
                className={`dot${star < joined ? " lit" : ""}${miss?.star === star ? " wobble" : ""}${hint && star === joined ? " glow" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }} onClick={() => tap(star)}>
                <Star /><span>{count.labels[star]}</span>{star < joined && <span className="hidden"> joined</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      {!done && (
        <div className="row joiner-more">
          <button type="button" className="button plain small" onClick={leave}>Stop</button>
          <SoundButton />
        </div>
      )}
    </div>
  );
}
