"use client";

import { useEffect, useRef } from "react";
import { clearProgress, play, saveProgress, useProgress } from "./store";

/** A heading that takes focus when it appears, so keyboard and screen reader users arrive with it. */
export function Arrive({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return <h2 ref={ref} tabIndex={-1} className="arrive">{children}</h2>;
}

export function SoundButton() {
  const { sound } = useProgress();
  return (
    <button type="button" className="button plain small" onClick={() => {
      saveProgress((now) => ({ ...now, sound: !now.sound }));
      play("good");
    }}>{sound ? "Turn sound off" : "Turn sound on"}</button>
  );
}

export function ClearProgress() {
  const { found, best } = useProgress();
  const any = found.length > 0 || Object.keys(best).length > 0;
  return (
    <div aria-live="polite">
      {any
        ? <button type="button" className="button plain" onClick={clearProgress}>Clear saved stars</button>
        : <p className="soft">No stars are saved on this device yet.</p>}
    </div>
  );
}
