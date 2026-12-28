import type { Metadata } from "next";
import { getCommentary, getVisuals, getYear, YEARS } from "@/lib/data";

export const metadata: Metadata = { title: "Credits and how we check" };
export default function Credits() {
  const photos = YEARS.flatMap(getVisuals).filter((v) => v.type === "photo");
  const slides = YEARS.flatMap((y) => getCommentary(y)?.segments.flatMap((s) => s.entries.map((e) => ({ y, p: e.page, t: e.slideTitle }))) ?? []);
  return (
    <>
      <div className="top"><h1>Credits and how we check</h1></div>
      <section id="check"><h2>How we check a prediction</h2>
        <p>We take the exact words of each prediction and ask whether the public record shows they came true within twelve months. The authors’ own grade is always shown beside ours.</p>
        <dl className="defs">
          <div><dt>Held up</dt><dd>A source shows it happened, in time.</dd></div><div><dt>Partly</dt><dd>Some of the wording came true, and some didn’t.</dd></div>
          <div><dt>Missed</dt><dd>The evidence shows it didn’t happen, or points clearly that way.</dd></div><div><dt>Can’t tell</dt><dd>The public record doesn’t settle it.</dd></div>
          <div><dt>Too vague</dt><dd>The wording gives nothing to measure.</dd></div>
        </dl>
        <p>When a verdict rests on estimates or reported figures, we mark it uncertain and say why.</p>
        <p>The stories, checks and commentary were drafted with AI and linked to their sources. A person has not finished reviewing them.</p></section>
      <section><h2>The reports</h2><p>Quoted text, slide headlines and slide images come from the State of AI Reports, licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. We corrected line breaks and letter spacing in quoted text. The authors have not endorsed this site.</p>
        <ul className="refs">{YEARS.map((y) => { const r = getYear(y).report; return <li key={y}><a href={`https://www.stateof.ai/${y}`}>State of AI Report {y}</a><span>. {r.authors}</span></li>; })}</ul></section>
      <section><h2>Slides shown here</h2><p>These {slides.length} slides appear as compressed images and are otherwise unchanged. Logos, photos and charts inside them may belong to others.</p>
        <ul className="refs">{slides.map((s) => <li key={s.p}><a href={`https://www.stateof.ai/State-of-AI-Report-${s.y}.pdf#page=${s.p}`}>{s.y}, slide {s.p}</a><span>. {s.t}</span></li>)}</ul></section>
      <section><h2>Photos and illustrations</h2><p>Scenes marked “Illustration” are our own, made in Blender. Photos are resized.</p>
        <ul className="refs">{photos.map((v) => <li key={v.id}><a href={v.sources[0]?.url}>{v.title}</a><span>. {v.credit}. {v.license_url ? <a href={v.license_url}>{v.license}</a> : v.license}. {v.changes}</span></li>)}</ul></section>
    </>
  );
}
