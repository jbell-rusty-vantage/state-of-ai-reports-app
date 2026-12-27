"use client";
import Link from "next/link";
import { useRef } from "react";
import { setGuess, useGuesses } from "@/lib/guesses";
import type { Prediction } from "@/lib/types";
import { Answers, Result } from "./Game";

export default function Teaser({ p }: { p: Prediction }) {
  const pick = useGuesses()[p.id], next = useRef<HTMLAnchorElement>(null);
  return (
    <div className="game" aria-live="polite">
      <p>In {p.year}, the report predicted:</p>
      <p className="q big">“{p.quote}”</p>
      {pick === undefined ? (
        <><p>Did it happen within a year?</p><Answers onPick={(v) => { setGuess(p.id, v); requestAnimationFrame(() => next.current?.focus({ preventScroll: true })); }} /></>
      ) : (
        <><Result p={p} pick={pick} /><div className="act"><Link ref={next} className="btn" href={`/${p.year}#guess`}>Guess the rest of {p.year}</Link></div></>
      )}
    </div>
  );
}
