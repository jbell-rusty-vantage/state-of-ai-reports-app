"use client";
import { useSyncExternalStore } from "react";
import type { Grade, Verdict } from "./types";

/** A reader's answers, kept only in their own browser. 2 = it happened, 1 = partly, 0 = it didn't. */
export type Guesses = Record<string, 0 | 1 | 2>;
const KEY = "guesses", EMPTY: Guesses = {};
let raw: string | null = null, cache: Guesses = EMPTY;
const subs = new Set<() => void>();

function snapshot(): Guesses {
  let now: string | null = raw;
  try { now = localStorage.getItem(KEY); } catch { return cache; }
  if (now !== raw) {
    raw = now;
    try { cache = now ? JSON.parse(now) : EMPTY; } catch { cache = EMPTY; }
  }
  return cache;
}
function subscribe(f: () => void) {
  subs.add(f); window.addEventListener("storage", f);
  return () => { subs.delete(f); window.removeEventListener("storage", f); };
}
function save(g: Guesses) {
  cache = g;
  try { raw = JSON.stringify(g); localStorage.setItem(KEY, raw); } catch { /* private window: keep it for this visit */ }
  subs.forEach((f) => f());
}
export const useGuesses = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);
export const setGuess = (id: string, v: 0 | 1 | 2) => save({ ...snapshot(), [id]: v });
export const clearGuesses = (ids: string[]) => save(Object.fromEntries(Object.entries(snapshot()).filter(([k]) => !ids.includes(k))));

export const LEVEL: Partial<Record<Grade | Verdict, 0 | 1 | 2>> = { Hit: 2, Partial: 1, Miss: 0, "Held up": 2, Partly: 1, Missed: 0 };
export const TONE: Record<Verdict, string> = { "Held up": "ta", Partly: "tb", Missed: "tc", "Can’t tell": "tz", "Too vague": "tv", Open: "to" };
export const MARK: Record<Verdict, string> = { "Held up": "✓", Partly: "½", Missed: "×", "Can’t tell": "?", "Too vague": "~", Open: "" };
