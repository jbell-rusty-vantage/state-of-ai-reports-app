"use client";
import { useEffect, useRef, useState } from "react";
import type { Ref } from "@/lib/types";

/** Turns the numbered links inside a story into small cards that name the source and the exact place in it. */
export default function Cite({ refs, children }: { refs: Ref[]; children: React.ReactNode }) {
  const [at, setAt] = useState<{ r: Ref; x: number; y: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!at) return;
    card.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setAt(null); from.current?.focus({ preventScroll: true }); } };
    const out = (e: PointerEvent) => { const t = e.target as HTMLElement; if (!card.current?.contains(t) && !t.closest("a[data-n]")) setAt(null); };
    addEventListener("keydown", key); addEventListener("pointerdown", out);
    return () => { removeEventListener("keydown", key); removeEventListener("pointerdown", out); };
  }, [at]);
  return (
    <div ref={wrap} className="cites" onClick={(e) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-n]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const r = refs.find((x) => x.n === Number(a.dataset.n)); if (!r) return;
      e.preventDefault(); from.current = a;
      const b = a.getBoundingClientRect(), w = wrap.current!.getBoundingClientRect(), width = Math.min(380, w.width);
      setAt({ r, x: Math.max(0, Math.min(b.left - w.left - 40, w.width - width)), y: b.bottom - w.top + 8 });
    }}>
      {children}
      {at && (
        <div ref={card} className="card" role="dialog" aria-label={`Source ${at.r.n}`} tabIndex={-1} style={{ left: at.x, top: at.y }}>
          <p><a href={at.r.url} target="_blank" rel="noopener">{at.r.title}</a></p>
          <p>{at.r.publisher}{at.r.date && `, ${at.r.date}`}</p>
          <p><b>Where to look</b><br />{at.r.locator}</p>
        </div>
      )}
    </div>
  );
}
