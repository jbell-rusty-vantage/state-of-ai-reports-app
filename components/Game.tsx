"use client";
import { useRef, useState } from "react";
import { clearGuesses, LEVEL, setGuess, TONE, useGuesses } from "@/lib/guesses";
import type { Prediction } from "@/lib/types";
import Legend from "./Legend";

const PAST = { 2: "It happened", 1: "Partly", 0: "It didn’t" }, NEXT = { 2: "It will", 1: "Partly", 0: "It won’t" };
const COLS: Record<number, number> = { 6: 3, 8: 4, 9: 3, 10: 5 };
const slide = (y: number, p: number) => `https://www.stateof.ai/State-of-AI-Report-${y}.pdf#page=${p}`;
const month = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export function Answers({ onPick, future }: { onPick: (v: 0 | 1 | 2) => void; future?: boolean }) {
  return <div className="ans">{([2, 1, 0] as const).map((v) => <button key={v} onClick={() => onPick(v)}>{(future ? NEXT : PAST)[v]}</button>)}</div>;
}
export function Result({ p, pick }: { p: Prediction; pick: 0 | 1 | 2 }) {
  if (p.check === "Open") return <><div className="res"><div><span>You said</span><b>{NEXT[pick]}</b></div><div><span>Result</span><b>Open until {month(p.due)}</b></div></div><p>{p.finding}</p></>;
  return (
    <>
      <div className="res">
        <div><span>You said</span><b>{PAST[pick]}</b></div><div><span>The authors’ grade</span><b>{p.authors}</b></div><div><span>Our check</span><b>{p.check}{p.uncertain && ", uncertain"}</b></div>
      </div>
      <p>{p.finding}</p>
      {p.uncertain && <p><b>Why it’s uncertain.</b> {p.uncertain}</p>}
    </>
  );
}

export default function Game({ list }: { list: Prediction[] }) {
  const guesses = useGuesses(), [skip, setSkip] = useState(false), [open, setOpen] = useState<string | null>(null);
  const [showing, setShowing] = useState<string | null>(null), box = useRef<HTMLDivElement>(null);
  const total = list.length, future = list[0].check === "Open", first = list.findIndex((p) => !(p.id in guesses));
  const at = showing ? list.findIndex((p) => p.id === showing) : first, over = !showing && (skip || first < 0), p = list[at];
  const focus = (sel: string) => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(sel)?.focus({ preventScroll: true }));
  const said = list.filter((x) => x.id in guesses), scored = said.filter((x) => LEVEL[x.check] !== undefined);
  const same = (k: "authors" | "check", l: Prediction[]) => l.filter((x) => LEVEL[x[k]] === guesses[x.id]).length;
  const picked = list.find((x) => x.id === open);

  return (
    <div ref={box}>
      <div className="game" aria-live="polite">
        <div className="prog" aria-hidden>{list.map((x, i) => <i key={x.id} className={x.id in guesses && x.id !== showing ? "on" : i === at && !over ? "now" : ""} />)}</div>
        {over ? (
          <>
            {said.length === total && !future ? (
              <><p className="q big">You agreed with the authors on {same("authors", list)} of {total}</p>
                <p>Our check could settle {scored.length} of the {total}, and you matched it on {same("check", scored)}. For the rest, the public record doesn’t show whether the exact words came true.</p></>
            ) : said.length === total ? (
              <><p className="q big">Your {total} calls are saved</p><p>They stay in this browser. The year runs out in {month(list[0].due)}.</p></>
            ) : <><p className="q big">The wall is open</p><p>Choose any square below to see the evidence.</p></>}
            <div className="act"><button onClick={() => { clearGuesses(list.map((x) => x.id)); setSkip(false); setOpen(null); focus(".ans button"); }}>Start again</button></div>
          </>
        ) : (
          <>
            <p>Prediction {p.n} of {total}. {future ? "Will" : "Did"} it happen by {month(p.due)}?</p>
            <p className={"q" + (p.quote.length < 100 ? " big" : "")}>“{p.quote}”</p>
            {showing ? (
              <><Result p={p} pick={guesses[p.id]} />
                <div className="act"><button onClick={() => { setShowing(null); focus(".ans button, .act button"); }}>{first < 0 ? (future ? "Finish" : "See how you did") : "Next prediction"}</button></div></>
            ) : (
              <><Answers future={future} onPick={(v) => { setGuess(p.id, v); setShowing(p.id); setOpen(p.id); focus(".act button"); }} />
                <div className="act low"><button className="g" onClick={() => setSkip(true)}>Skip to the wall</button></div></>
            )}
          </>
        )}
      </div>
      <div className="wall" style={{ "--cols": COLS[total] } as React.CSSProperties}>
        {list.map((x) => {
          const on = skip || x.id in guesses;
          return <button key={x.id} disabled={!on} aria-pressed={on && open === x.id} className={"tile " + (on ? TONE[x.check] : "")} onClick={() => setOpen(x.id)}>
            <div>{on ? x.short : `Prediction ${x.n}`}</div><span>{on ? (future ? "Still open" : x.check + (x.uncertain ? ", uncertain" : "")) : "Not guessed yet"}</span></button>;
        })}
      </div>
      {!future && <><Legend /><p className="fn">Colors show our check of the exact words. The authors’ own grade appears when you open a square.</p></>}
      <div id="det">
        {picked && (skip || picked.id in guesses) ? (
          <>
            <blockquote>“{picked.quote}”</blockquote>
            <p>{future ? picked.finding : `Authors’ grade: ${picked.authors}. Our check: ${picked.check}${picked.uncertain ? ", uncertain" : ""}. ${picked.finding}`}</p>
            {picked.uncertain && <p className="note"><b>Why it’s uncertain.</b> {picked.uncertain}</p>}
            <ul className="refs">
              <li><a href={slide(picked.year, picked.page)} target="_blank" rel="noopener">The prediction, slide {picked.page}</a><span>. State of AI Report {picked.year}</span></li>
              {picked.gradePage && <li><a href={slide(picked.year + 1, picked.gradePage)} target="_blank" rel="noopener">The authors’ grade, slide {picked.gradePage}</a><span>. State of AI Report {picked.year + 1}</span></li>}
              {picked.sources.map((s) => <li key={s.url + s.locator}><a href={s.url} target="_blank" rel="noopener">{s.title}</a><span>. {s.publisher}. {s.locator}</span></li>)}
            </ul>
          </>
        ) : <p className="fn">Open a square to see the exact words and the evidence.</p>}
      </div>
    </div>
  );
}
