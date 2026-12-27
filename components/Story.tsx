import { getVisuals, shortDate } from "@/lib/data";
import type { Ref, Visual, Year } from "@/lib/types";
import { CHARTS, Figure, Progression } from "./Charts";
import Cite from "./Cite";
import Crash from "./Crash";
import Picture from "./Picture";
import Walkthrough from "./Walkthrough";

function Text({ t, refs }: { t: string; refs: Ref[] }) {
  return <>{t.split(/(\[\d+\])/).map((x, i) => {
    const n = Number(x.match(/^\[(\d+)\]$/)?.[1]);
    return n ? <a key={i} className="n" data-n={n} href={refs.find((r) => r.n === n)?.url} target="_blank" rel="noopener" aria-label={`Source ${n}`}>{n}</a> : x;
  })}</>;
}

/** A still and its loop sit side by side. When they share a title they show the same thing, so the loop is enough. */
function sceneGroups(here: Visual[]): Visual[][] {
  const own = here.filter((v) => v.type !== "photo"), loopOf = (v: Visual) => own.find((x) => x.id === `${v.id}-loop`);
  return own.filter((v) => !own.some((x) => loopOf(x) === v)).map((v) => { const l = loopOf(v); return !l ? [v] : l.title === v.title ? [l] : [v, l]; });
}

export default function Story({ d }: { d: Year }) {
  const all = getVisuals(d.year), base = `/visuals/${d.year}/`, walk = all.filter((v) => v.story_section === "transformer");
  return (
    <>
      <Cite refs={d.refs}>
        <div className="story">
          {d.sections.map((s, i) => {
            const chart = CHARTS[d.year]?.[i], here = all.filter((v) => v.story_section === s.heading);
            const photos = here.filter((v) => v.type === "photo"), scenes = sceneGroups(here), side = !chart ? 2 : photos.length <= (s.paragraphs.length > 5 ? 2 : 1) ? photos.length : 0;
            const reads2018 = d.year === 2018;
            return (
              <div className="part" key={s.heading}>
                <div className="side">
                  <h3>{s.heading}</h3>
                  {chart && <Figure f={chart} refs={d.refs} />}
                  {photos.slice(0, side).map((v) => <Picture key={v.id} v={v} base={base} />)}
                </div>
                <div className="text">{s.paragraphs.map((p, j) => <p key={j}><Text t={p} refs={d.refs} /></p>)}</div>
                {photos.length > side && <div className="strip">{photos.slice(side).map((v) => <Picture key={v.id} v={v} base={base} />)}</div>}
                {scenes.map((g) => <div className={g.length > 1 ? "wide two" : "wide"} key={g[0].id}>{g.map((v) => <Picture key={v.id} v={v} base={base} />)}</div>)}
                {reads2018 && i === 0 && <Crash />}
                {reads2018 && i === 3 && <Progression />}
                {s.heading === "What the report could not see" && walk.length > 0 && <Walkthrough steps={walk} base={base} />}
              </div>
            );
          })}
        </div>
        <h3 className="mid-h">The year in dates</h3>
        <ol className="dates">{d.dates.map((t) => (
          <li key={t.date + t.text} className={t.text.includes("State of AI Report") ? "rep" : ""}><b>{shortDate(t.date)}</b><span><Text t={`${t.text}[${t.ref}]`} refs={d.refs} /></span></li>))}</ol>
      </Cite>
      <details><summary>All {d.refs.length} sources for this story</summary>
        <ol className="refs">{d.refs.map((r) => <li key={r.n} value={r.n}><a href={r.url} target="_blank" rel="noopener">{r.title}</a><span>. {r.publisher}{r.date && `, ${r.date}`}. {r.locator}</span></li>)}</ol>
      </details>
    </>
  );
}
