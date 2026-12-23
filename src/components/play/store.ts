"use client";

import { useMemo, useSyncExternalStore } from "react";
import { empty, parseProgress, type Progress } from "@/lib/play/progress";

const KEY = "mns-play";
// Used when the browser refuses storage: the games still work until the tab closes.
let memory: string | null = null;
const listeners = new Set<() => void>();

function read() {
  try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function saveProgress(change: (now: Progress) => Progress) {
  const next = JSON.stringify(change(parseProgress(read())));
  memory = next;
  try { localStorage.setItem(KEY, next); } catch { /* kept in memory */ }
  listeners.forEach((listener) => listener());
}

export const clearProgress = () => saveProgress(() => empty);

export function useProgress(): Progress {
  const saved = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parseProgress(saved), [saved]);
}

let audio: AudioContext | undefined;
const tunes = { good: [660, 880], again: [330], done: [523, 659, 784, 1047] };

/** Short notes made in the browser, only when the child has turned sound on. */
export function play(tune: keyof typeof tunes) {
  if (!parseProgress(read()).sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume();
    tunes[tune].forEach((pitch, i) => {
      const start = audio!.currentTime + i * 0.12;
      const note = audio!.createOscillator(), volume = audio!.createGain();
      note.type = "triangle";
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0.18, start);
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
      note.connect(volume).connect(audio!.destination);
      note.start(start);
      note.stop(start + 0.26);
    });
  } catch { /* no sound on this device */ }
}
