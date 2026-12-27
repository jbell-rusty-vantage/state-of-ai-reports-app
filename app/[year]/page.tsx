import type { Metadata } from "next";
import Link from "next/link";
import Game from "@/components/Game";
import SlideEntry from "@/components/SlideEntry";
import Story from "@/components/Story";
import { getCommentary, getYear, longDate, predictions, YEARS } from "@/lib/data";
import type { Commentary, Segment, Year } from "@/lib/types";

type Props = { params: Promise<{ year: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => YEARS.map((y) => ({ year: String(y) }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = getYear(Number((await params).year));
  return { title: `${d.year}: ${d.title}`, description: d.standfirst };
}

const NOTES: Record<number, string> = {
  2022: "An AI model made by Anthropic drafted this story, and one passage is about Anthropic holding back its own chatbot. It rests on an interview with the company’s chief executive. A person has not checked it yet.",
  2026: "An AI model made by Anthropic drafted this story, and Anthropic is one of its main characters. Those passages, and the one about the chip export bill, have not been checked by a person yet. The account closes on 27 December 2026.",
};

export default async function Page({ params }: Props) {
  const d = getYear(Number((await params).year)), c = getCommentary(d.year), list = predictions.filter((p) => p.year === d.year);
  const slides = d.segments.reduce((n, s) => n + s.count, 0), next = d.year < 2026 ? getYear(d.year + 1) : null;
  return (
    <>
      <div className="top">
        <p className="year">{d.year}</p><h1>{d.title}</h1><p className="lead">{d.standfirst}</p>
        <p className="fn">The {d.year} report came out on {longDate(d.report.issued)}. By {d.report.authors}, {d.report.pages} slides. <a href={d.report.pdf} target="_blank" rel="noopener">Read the original</a></p>
      </div>
      <nav className="bar" aria-label={`Parts of ${d.year}`}><div>
        <a href="#year">The year</a><a href="#guess">Predictions</a>{c && <a href="#sum">Summary</a>}{d.segments.map((s) => <a key={s.name} href={`#${s.name}`}>{s.name}</a>)}
      </div></nav>

      <section id="year">
        <h2>The year around the report</h2>
        {NOTES[d.year] && <p className="note">{NOTES[d.year]}</p>}
        <dl className="nums-big" style={{ "--cols": d.numbers.length % 4 ? (d.numbers.length === 5 ? 5 : 3) : 4 } as React.CSSProperties}>{d.numbers.map((n) => <div key={n.value}><dt>{n.value}</dt><dd>{n.what} <a className="n" href={d.refs.find((r) => r.n === n.ref)?.url} target="_blank" rel="noopener" aria-label={`Source ${n.ref}`}>{n.ref}</a></dd></div>)}</dl>
        <Story d={d} />
      </section>

      <section id="guess">
        <h2>What did they expect next?</h2>
        <p>The report ended with {WORDS[list.length]} predictions for the following twelve months. Say what you think {d.year === 2026 ? "will happen" : "happened"}. Each answer uncovers one square on the wall.</p>
        <Game list={list} />
      </section>

      {c && <Summary c={c} d={d} />}

      <section id="inside">
        <h2>Inside the report</h2>
        <p>{c ? "We follow the report’s own segments, in its order. You can open the original slide beside our text at any point."
          : `The report’s own segments, in its order. We haven’t written our commentary on this year’s slides yet, so for now each headline opens one of the ${slides} slides in the original.`}</p>
      </section>
      {d.segments.map((s) => <SegmentPart key={s.name} s={s} d={d} c={c} />)}

      {next && <Link className="onward" href={`/${next.year}`}><span>Next, {next.year}</span><b>{next.title}</b></Link>}
    </>
  );
}
const WORDS: Record<number, string> = { 6: "six", 8: "eight", 9: "nine", 10: "ten" };

function SegmentPart({ s, d, c }: { s: Segment; d: Year; c: Commentary | null }) {
  const own = c?.segments.find((x) => x.name === s.name), deep = new Set(own?.entries.map((e) => e.page)), rest = s.slides.filter((x) => !deep.has(x.page));
  return (
    <section id={s.name} className={own ? "seg" : "seg brief"}>
      <h2>{s.name}</h2>
      {own && <p>{own.intro}</p>}
      {own?.entries.map((e) => <SlideEntry key={e.page} e={e} year={d.year} authors={d.report.authors} />)}
      {!own && s.summary.length > 0 && (
        <div className="said"><p className="lab">How the report summed it up, on <a href={`${d.report.pdf}#page=${d.report.summaryPage}`} target="_blank" rel="noopener">slide {d.report.summaryPage}</a></p>
          <ul style={{ "--cols": s.summary.length === 4 ? 2 : 3 } as React.CSSProperties}>{s.summary.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
      <details><summary>{own ? `The other ${rest.length} ${s.name} slides` : `All ${s.count} ${s.name} slides`}</summary>
        <ul className="cols">{rest.map((x) => <li key={x.page}><a href={`${d.report.pdf}#page=${x.page}`} target="_blank" rel="noopener">{x.page}{x.to > x.page && `–${x.to}`}. {x.heading}</a></li>)}</ul>
      </details>
    </section>
  );
}

function Summary({ c, d }: { c: Commentary; d: Year }) {
  return (
    <section id="sum">
      <h2>Their summary, and ours</h2>
      <p>The report sums itself up in {c.summary.reduce((n, s) => n + s.rows.length, 0)} lines on slide {d.report.summaryPage}. We answer each one with what the evidence shows now.</p>
      <div className="sum">
        <div className="row rh"><p>The report, slide {d.report.summaryPage}</p><p>Our reading now</p></div>
        {c.summary.map((s) => <div key={s.name}><h3>{s.name}</h3>{s.rows.map((r) => (
          <div className="row" key={r.theirs}><p className="t">{r.theirs}</p><div><p className="o">{r.ours}</p>
            {(r.slide || r.sources.length > 0) && <p className="links">{r.slide && <a href={`#s${r.slide}`}>Read more at slide {r.slide}</a>}{r.sources.map((x) => <a key={x.url} href={x.url} target="_blank" rel="noopener">{x.title}, {x.publisher}</a>)}</p>}</div></div>))}</div>)}
      </div>
      <h3 className="mid-h">What we would add</h3>
      <div className="sum">{c.missing.map((m) => <div className="row" key={m.heading}><h3>{m.heading}</h3><div><p className="o">{m.text}</p>
        <p className="links">{m.slide ? <a href={`#s${m.slide}`}>Read more at slide {m.slide}</a> : <><a href={`${d.report.pdf}#page=92`} target="_blank" rel="noopener">Slide 92</a><a href="https://commission.europa.eu/news/ai-act-enters-force-2024-08-01_en" target="_blank" rel="noopener">AI Act enters into force, European Commission</a></>}</p></div></div>)}</div>
    </section>
  );
}
