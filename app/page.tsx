import Link from "next/link";
import HomeWall from "@/components/HomeWall";
import Teaser from "@/components/Teaser";
import { getYear, predictions, YEARS } from "@/lib/data";
import type { Verdict } from "@/lib/types";

const TONE: Record<string, string> = { "Held up": "ta", Partly: "tb", Missed: "tc", "Can’t tell": "tz", "Too vague": "tv" };

export default function Home() {
  const hits = predictions.filter((p) => p.authors === "Hit");
  const order: Verdict[] = ["Held up", "Partly", "Can’t tell", "Too vague", "Missed"];
  const split = order.map((v) => ({ v, n: hits.filter((p) => p.check === v).length }));
  const teaser = predictions.find((p) => p.id === "2020-f01")!;
  return (
    <>
      <div className="top home">
        <h1>What did they think would happen next?</h1>
        <p className="lead">Every year since 2018, the State of AI Report has described the field and predicted the next twelve months. We tell the story of each year, let you guess what came true, and show the evidence.</p>
      </div>
      <Teaser p={teaser} />
      <section id="years">
        <h2>Nine years, {predictions.length} predictions</h2>
        <p>Pick a year. Each square is one prediction, and it takes its color once you have guessed.</p>
        <HomeWall years={YEARS.map((y) => ({ year: y, title: getYear(y).title }))}
          tiles={predictions.map(({ id, year, n, short, check }) => ({ id, year, n, short, check }))} />
      </section>
      <section id="score">
        <h2>The authors count {hits.length} hits. We can confirm {split[0].n}.</h2>
        <p>The authors grade themselves a year later. We checked each prediction again, against its exact words. This is where their {hits.length} hits land.</p>
        <div className="hits" role="img" aria-label={split.map((s) => `${s.v}: ${s.n}`).join(", ")}>
          {split.flatMap((s) => Array.from({ length: s.n }, (_, i) => <i key={s.v + i} className={TONE[s.v]} />))}
        </div>
        <ul className="leg">{split.map((s) => <li key={s.v}><i className={TONE[s.v]} />{s.v} <b>{s.n}</b></li>)}</ul>
        <p className="fn">“Can’t tell” means the public record doesn’t settle it either way. Some of these verdicts are being looked at again. <Link href="/credits#check">How we check</Link></p>
      </section>
    </>
  );
}
