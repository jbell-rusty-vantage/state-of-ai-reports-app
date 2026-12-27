"use client";
import { useState } from "react";
import type { Visual } from "@/lib/types";

export default function Walkthrough({ steps, base }: { steps: Visual[]; base: string }) {
  const [at, setAt] = useState(0), s = steps[at];
  return (
    <div className="band-fig">
      <h3>How the transformer works, as its paper draws it</h3>
      <p>Google’s 2017 paper “Attention Is All You Need” described the design that both GPT and BERT were built on in 2018. It was first built to translate sentences.</p>
      <div className="walk">
        <div>
          <div className="nums" role="group" aria-label="Steps">{steps.map((x, i) => <button key={x.id} aria-label={`Step ${i + 1}: ${x.title}`} aria-current={i === at ? "step" : undefined} onClick={() => setAt(i)}>{i + 1}</button>)}</div>
          <div className="say" aria-live="polite"><h4>{s.title}</h4><p>{s.caption}</p>
            <p className="src">{s.sources.map((r) => <a key={r.url} href={r.url} target="_blank" rel="noopener">{r.label}</a>)}</p></div>
          <div className="nav"><button disabled={!at} onClick={() => setAt(at - 1)}>Back</button><button className="dark" disabled={at === steps.length - 1} onClick={() => setAt(at + 1)}>Next</button></div>
        </div>
        <div className="pic">{steps.map((x, i) => (Math.abs(i - at) < 2 ? <img key={x.id} hidden={i !== at} src={base + x.file} alt={x.alt} width={x.width} height={x.height} loading="lazy" /> : null))}</div>
      </div>
      <p className="src">Illustration. Our own drawing of Figures 1 and 2 in the paper, made in Blender. Layer names follow the paper.</p>
    </div>
  );
}
