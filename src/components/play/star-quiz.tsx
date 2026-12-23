"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "@/components/star";
import { ages, topics, type Age, type TopicId } from "@/content/quiz";
import { quizKey, ROUND } from "@/lib/play/progress";
import { newRound, type Question } from "@/lib/play/quiz";
import { Arrive, SoundButton } from "./parts";
import { play, saveProgress, useProgress } from "./store";

type Game = { topic: TopicId; questions: Question[]; round: number };

const cheer = (score: number) =>
  score === ROUND ? "Every star is shining!" : score >= 6 ? "What a bright sky!" : score >= 3 ? "Good work. Your sky is filling up." : "A good start. Play again and light some more.";

export function StarQuiz() {
  const { best } = useProgress();
  const [age, setAge] = useState<Age>("younger");
  const [game, setGame] = useState<Game>();
  const start = (topic: TopicId) => setGame((now) => ({ topic, questions: newRound(topic, age), round: (now?.round ?? 0) + 1 }));

  if (game) {
    return <Round key={game.round} questions={game.questions} topic={topics.find((t) => t.id === game.topic)!.name}
      finish={(score) => saveProgress((now) => {
        const key = quizKey(game.topic, age);
        return { ...now, best: { ...now.best, [key]: Math.max(score, now.best[key] ?? 0) } };
      })}
      again={() => start(game.topic)} leave={() => setGame(undefined)} />;
  }
  return (
    <div className="game-menu">
      <div className="between">
        <fieldset className="ages">
          <legend>Who is playing?</legend>
          {ages.map(({ id, name }) => (
            <label key={id}><input type="radio" name="age" checked={age === id} onChange={() => setAge(id)} />{name}</label>
          ))}
        </fieldset>
        <SoundButton />
      </div>
      <h2>Choose a topic</h2>
      <ul className="topics">
        {topics.map(({ id, name }) => {
          const score = best[quizKey(id, age)];
          return (
            <li key={id}>
              <button type="button" onClick={() => start(id)}>
                <strong>{name}</strong> <span>{score === undefined ? `${ROUND} questions` : `Best: ${score} of ${ROUND} stars`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Round({ topic, questions, finish, again, leave }: {
  topic: string; questions: Question[]; finish: (score: number) => void; again: () => void; leave: () => void;
}) {
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [chosen, setChosen] = useState<string>();
  const next = useRef<HTMLButtonElement>(null);
  const score = results.filter(Boolean).length;
  const question = questions[at];

  // The next button carries the explanation as its description, so it is read out too.
  useEffect(() => { if (chosen) next.current?.focus(); }, [chosen]);

  const sky = (
    <div className="quiz-sky">
      <span className="hidden">{score} of {ROUND} stars lit</span>
      {questions.map((q, i) => <Star key={q.text} className={results[i] ? "on" : i === at && !chosen ? "here" : undefined} />)}
    </div>
  );

  if (!question) {
    return (
      <div className="quiz">
        {sky}
        <Arrive>You lit {score} of {ROUND} stars</Arrive>
        <p className="lead">{cheer(score)}</p>
        <div className="row">
          <button type="button" className="button" onClick={again}>Play {topic} again</button>
          <button type="button" className="button plain" onClick={leave}>Choose another topic</button>
        </div>
      </div>
    );
  }

  const right = chosen === question.answer;
  function choose(option: string) {
    if (chosen) return;
    setChosen(option);
    setResults([...results, option === question!.answer]);
    play(option === question!.answer ? "good" : "again");
  }
  function goOn() {
    setChosen(undefined);
    setAt(at + 1);
    if (at + 1 < questions.length) return;
    finish(score);
    play("done");
  }

  return (
    <div className="quiz">
      {sky}
      <p>{topic}, question {at + 1} of {questions.length}</p>
      <Arrive key={at}>{question.text}</Arrive>
      <div className="options" role="group" aria-label="Answers">
        {question.options.map((option) => (
          <button type="button" key={option} aria-disabled={!!chosen} onClick={() => choose(option)}
            className={!chosen ? undefined : option === question.answer ? "right" : option === chosen ? "picked" : "rest"}>
            {option}
            {chosen && option === question.answer && <span>{right ? "Yes!" : "This one"}</span>}
            {chosen && option === chosen && !right && <span>Your pick</span>}
          </button>
        ))}
      </div>
      {chosen ? (
        <div className="explain">
          <p id="why"><strong>{right ? "Yes! A star for you." : "Good try."}</strong> {question.why}</p>
          <button type="button" className="button" ref={next} aria-describedby="why" onClick={goOn}>{at + 1 < questions.length ? "Next question" : "See my stars"}</button>
        </div>
      ) : (
        <div className="row">
          <button type="button" className="button plain small" onClick={leave}>Stop</button>
          <SoundButton />
        </div>
      )}
    </div>
  );
}
