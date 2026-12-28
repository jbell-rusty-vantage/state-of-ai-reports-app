"use client";
import Link from "next/link";
import { useState } from "react";
import { MARK, TONE, useGuesses } from "@/lib/guesses";
import type { Prediction } from "@/lib/types";
import Legend from "./Legend";

type Tile = Pick<Prediction, "id" | "year" | "n" | "short" | "check" | "uncertain">;
export default function HomeWall({ years, tiles }: { years: { year: number; title: string }[]; tiles: Tile[] }) {
  const guesses = useGuesses(), [all, setAll] = useState(false);
  const done = tiles.filter((t) => t.id in guesses).length;
  return (
    <>
      <div className="rows">
        {years.map(({ year, title }) => (
          <div className="yr" key={year}>
            <Link className="go" href={`/${year}`}><b>{year}</b><span>{title}</span></Link>
            <div className="sqs">
              {tiles.filter((t) => t.year === year).map((t) => {
                const on = all || t.id in guesses, verdict = t.check + (t.uncertain ? ", uncertain" : "");
                return <Link key={t.id} href={`/${year}#guess`} title={on ? `${t.short}: ${verdict}` : `Prediction ${t.n}`}
                  className={"sq " + (on ? TONE[t.check] : "")} aria-label={on ? `${year}, ${t.short}: ${verdict}` : `${year}, prediction ${t.n}, not guessed yet`}>{on ? MARK[t.check] : ""}</Link>;
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="under">
        <Legend open />
        <button aria-pressed={all} onClick={() => setAll(!all)}>{all ? "Hide the answers" : "Show every answer"}</button>
      </div>
      {done > 0 && <p className="fn">You have guessed {done} of {tiles.length}. Your guesses stay in this browser.</p>}
    </>
  );
}
