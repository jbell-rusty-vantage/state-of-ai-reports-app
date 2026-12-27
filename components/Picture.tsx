import Loop from "./Loop";
import type { Visual } from "@/lib/types";

export default function Picture({ v, base }: { v: Visual; base: string }) {
  const own = v.type !== "photo";
  return (
    <figure className={own ? "scene" : v.height > v.width ? "photo tall" : "photo"}>
      {/\.(mp4|webm)$/.test(v.file)
        ? <Loop src={base + v.file} poster={v.poster && base + v.poster} width={v.width} height={v.height} label={v.alt} />
        : <img src={base + v.file} width={v.width} height={v.height} alt={v.alt} loading="lazy" />}
      <figcaption>
        <b>{v.title}</b>{own && <> {v.caption}</>}
        <span className="src">{own ? "Illustration. " : <>{v.credit}. </>}
          {!own && (v.license_url ? <a href={v.license_url} target="_blank" rel="noopener">{v.license}</a> : v.license)}{!own && ". "}
          {v.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener">{own ? s.label : "Original photo"}</a>)}</span>
      </figcaption>
    </figure>
  );
}
