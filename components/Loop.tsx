"use client";
import { useEffect, useRef, useState } from "react";

/** A silent loop. It plays while on screen, stops for good when paused, and waits to be asked under reduced motion. */
export default function Loop({ src, poster, width, height, label }: { src: string; poster?: string; width: number; height: number; label: string }) {
  const video = useRef<HTMLVideoElement>(null), off = useRef(false), [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = video.current!;
    off.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!off.current) v.play().catch(() => {}); }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => { const v = video.current!; off.current = !v.paused; if (v.paused) v.play().catch(() => {}); else v.pause(); };
  return (
    <div className="loop">
      <video ref={video} src={src} poster={poster} width={width} height={height} muted loop playsInline preload="none" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" onClick={toggle} aria-label={`${playing ? "Pause" : "Play"} animation: ${label}`}>{playing ? "Pause" : "Play"}</button>
    </div>
  );
}
