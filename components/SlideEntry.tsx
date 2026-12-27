"use client";
import { useRef, useState } from "react";
import type { Entry } from "@/lib/types";

export default function SlideEntry({ e, year, authors }: { e: Entry; year: number; authors: string }) {
  const [open, setOpen] = useState(false), big = useRef<HTMLDialogElement>(null);
  const pdf = `https://www.stateof.ai/State-of-AI-Report-${year}.pdf#page=${e.page}`, src = `/slides/${year}/${String(e.page).padStart(3, "0")}.jpg`;
  const alt = `Slide ${e.page} of the State of AI Report ${year}: ${e.slideTitle}`;
  const cite = (t: string) => t.split(/(\[\w+\])/).map((x, i) => {
    const k = x.match(/^\[(\w+)\]$/)?.[1]; if (!k) return x;
    if (k === "slide") return <a key={i} className="n" href={pdf} target="_blank" rel="noopener" aria-label={`Slide ${e.page}`}>slide</a>;
    const n = e.refs.findIndex((r) => r.key === k);
    return <a key={i} className="n" href={e.refs[n].url} target="_blank" rel="noopener" aria-label={`Source ${n + 1}: ${e.refs[n].title}`}>{n + 1}</a>;
  });
  // These charts are our own markup from content/, never anything a visitor typed.
  const chart = e.chart && <div className="vis" dangerouslySetInnerHTML={{ __html: e.chart }} />;
  return (
    <article className="ent" id={`s${e.page}`}>
      <div className="hd2"><h3>{e.heading}</h3><button aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "See"} their slide {e.page}</button></div>
      <div className={"g2" + (open ? " open" : "")}>
        <div>
          <p className="lab">They said</p><blockquote className="they">“{e.quote}”</blockquote>
          <p className="lab">What the evidence shows</p>{e.evidence.map((x, i) => <p key={i}>{cite(x)}</p>)}
          {e.after && <><p className="lab">What came after</p><p>{cite(e.after)}</p></>}
          <div className="lim"><p className="lab">Keep in mind</p>{cite(e.caution)}</div>
          {open && chart && <div className="gap-t">{chart}</div>}
          <p className="lab gap-t">Sources</p>
          <ol className="refs">{e.refs.map((r) => <li key={r.key}><a href={r.url} target="_blank" rel="noopener">{r.title}</a><span>. {r.publisher}. {r.locator}</span></li>)}</ol>
        </div>
        <div className="right">
          {open ? (
            <figure className="slide"><button aria-label={`Enlarge slide ${e.page}`} onClick={() => big.current?.showModal()}><img src={src} alt={alt} width={1600} height={900} /></button>
              <figcaption>Slide {e.page}, State of AI Report {year}, {authors}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Compressed, otherwise unchanged. Select it to enlarge.</figcaption></figure>
          ) : chart}
        </div>
      </div>
      <dialog ref={big} aria-label={alt} onClick={(ev) => ev.target === big.current && big.current?.close()}>
        {open && <div className="z"><img src={src} alt={alt} width={1600} height={900} /></div>}
        <div className="zb"><a href={pdf} target="_blank" rel="noopener">Open it in the original PDF</a><button onClick={() => big.current?.close()}>Close</button></div>
      </dialog>
    </article>
  );
}
