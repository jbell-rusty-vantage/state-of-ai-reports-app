import type { Ref } from "@/lib/types";

type Bar = [label: string, value: number, text: string, hot?: boolean];
export function Bars({ rows, max }: { rows: Bar[]; max?: number }) {
  const top = max ?? Math.max(...rows.map((r) => r[1]));
  return <>{rows.map(([l, v, t, hot]) => (
    <div className={"meter" + (hot ? " hot" : "")} key={l}><p>{l}<b>{t}</b></p><div style={{ width: `${(v / top) * 100}%` }} /></div>))}</>;
}
export function Dots({ n, cols, tone, label }: { n: number; cols: number; tone: (i: number) => string; label: string }) {
  return <div className="grid" role="img" aria-label={label} style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>{Array.from({ length: n }, (_, i) => <i key={i} className={tone(i)} />)}</div>;
}
/** Two amounts as squares whose areas are to scale. */
function Squares({ big, small, ratio }: { big: string; small: string; ratio: number }) {
  return <><div className="area"><span>{big}</span></div><div className="tiny"><i style={{ width: `max(2px, ${100 / Math.sqrt(ratio)}%)` }} /></div><p className="fn">{small}</p></>;
}
type Fig = { title: string; body: React.ReactNode; note?: string; src: { text: string; url: string } | number };
export function Figure({ f, refs }: { f: Fig; refs: Ref[] }) {
  const r = typeof f.src === "number" ? refs.find((x) => x.n === f.src) : null;
  const src = typeof f.src === "number" ? { text: `${r!.publisher}, source ${r!.n}`, url: r!.url } : f.src;
  return <figure className="c"><figcaption>{f.title}</figcaption>{f.body}{f.note && <p className="fn">{f.note}</p>}<p className="src">Source: <a href={src.url} target="_blank" rel="noopener">{src.text}</a></p></figure>;
}

/** One small chart beside the section it belongs to: year, then section number counted from 0. */
export const CHARTS: Record<number, Record<number, Fig>> = {
  2018: {
    1: { title: "About one in 28 Google staff had signed", src: { text: "BBC News, 5 April 2018", url: "https://www.bbc.com/news/business-43656378" },
      body: <Dots n={28} cols={7} tone={(i) => (i ? "" : "hot")} label="One of 28 squares is filled" />, note: "3,100 names when the letter became public, from a staff of more than 88,000." },
    4: { title: "Face software failed some people far more than others", src: { text: "Buolamwini and Gebru, table 4", url: "https://proceedings.mlr.press/v81/buolamwini18a/buolamwini18a.pdf" },
      body: <Bars max={40} rows={[["Darker-skinned women (IBM)", 34.7, "34.7%", true], ["Lighter-skinned men (Face++)", 0.8, "0.8%"]]} />, note: "Worst error rates when guessing a face’s gender, across three companies’ software." },
    6: { title: "The biggest training runs grew 300,000-fold from 2012", src: { text: "OpenAI, 16 May 2018", url: "https://openai.com/index/ai-and-compute/" },
      body: <Squares big="300,000 times" small="7 times. That is the growth if computing power had doubled every two years." ratio={300000 / 7} />, note: "Areas are to scale." },
  },
  2019: { 4: { title: "What Microsoft put in, and what a copy cost", src: 25, body: <Squares big="$1 billion" small="About $50,000. That is the cloud computing two graduates used to recreate GPT-2." ratio={20000} />, note: "Areas are to scale. The copy’s cost covers one training run, not the research behind it." } },
  2020: { 3: { title: "Of every 100 grades, the formula lowered 39", src: 25, body: <Dots n={100} cols={10} tone={(i) => (i < 39 ? "hot" : "")} label="39 of 100 squares are filled" />, note: "Teacher assessments for A-levels in England, August 2020. The exact share is 39.1%." } },
  2021: { 5: { title: "Zillow’s homes, July to September", src: 30, body: <Bars rows={[["Bought", 9680, "9,680", true], ["Sold", 3032, "3,032"]]} /> } },
  2023: { 3: { title: "NVIDIA’s data-center sales in one quarter", src: 26, body: <Bars rows={[["August to October 2022", 3.83, "$3.8bn"], ["May to July 2023", 10.29, "$10.3bn"], ["August to October 2023", 14.51, "$14.5bn", true]]} />, note: "The two earlier figures are worked out from the growth rates NVIDIA gave." } },
  2024: { 4: { title: "Math problems solved on a 2024 qualifying exam", src: 29, body: <Bars max={100} rows={[["GPT-4o", 12, "12%"], ["o1, one try", 74, "74%", true]]} />, note: "OpenAI’s own test." } },
  2025: { 3: { title: "OpenAI’s promises beside its sales", src: 30, body: <Bars rows={[["Commitments over eight years", 1400, "$1.4 trillion", true], ["Expected yearly sales", 20, "$20 billion"]]} />, note: "The first is spread over eight years. The second is a yearly rate, expected by the end of 2025." } },
  2026: { 4: { title: "Voters backed limits in 40 of 41 elections", src: 44, body: <Dots n={41} cols={9} tone={(i) => (i < 40 ? "blue" : "")} label="40 of 41 squares are filled" />, note: "Local votes on data centers, November 2026." } },
};

export function Progression() {
  const steps = [
    ["2005", "Stanley", "Drives a desert course", <Bars key="a" rows={[["Stanley, 2005", 132, "132 miles", true], ["Best vehicle, 2004", 7.5, "7.5 miles"]]} />, "DARPA", "https://www.darpa.mil/news/2014/grand-challenge-ten-years-later"],
    ["2012", "AlexNet", "Names what is in a photo. Lower is better.", <Bars key="b" max={30} rows={[["AlexNet, wrong in five guesses", 15.3, "15.3%", true], ["Next best entry", 26.2, "26.2%"]]} />, "Krizhevsky and others, abstract", "https://proceedings.neurips.cc/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf"],
    ["2014", "DeepFace", "Says whether two photos show the same person", <Bars key="c" max={100} rows={[["DeepFace, correct", 97.35, "97.35%", true], ["People, correct", 97.53, "97.53%"]]} />, "Taigman and others, table 3", "https://openaccess.thecvf.com/content_cvpr_2014/papers/Taigman_DeepFace_Closing_the_2014_CVPR_paper.pdf"],
    ["2017", "A Google network, retrained", "Detects skin cancer after first learning everyday objects", <p key="d">On selected image tests it performed on par with <b>21 dermatologists</b>.</p>, "Esteva and others, Nature", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8382232/"],
    ["2018", "IDx-DR", "Screens for diabetic eye disease", <Bars key="e" max={100} rows={[["Cases it caught", 87.4, "87.4%", true], ["People without it, cleared", 89.5, "89.5%", true]]} />, "US FDA, 11 April 2018", "https://www.prnewswire.com/news-releases/fda-permits-marketing-of-artificial-intelligence-based-device-to-detect-certain-diabetes-related-eye-problems-300628218.html"],
    ["2018", "AlphaFold", "Predicts protein shapes", <div key="f"><Dots n={43} cols={15} tone={(i) => (i < 25 ? "hot" : i < 28 ? "blue" : "")} label="25 of 43 squares for AlphaFold, 3 for the runner-up" /><p>Best on <b>25</b> of the 43 hardest tests (orange). The runner-up was best on 3 (blue).</p></div>, "Science, 6 December 2018", "https://www.science.org/content/article/google-s-deepmind-aces-protein-folding"],
    ["2018", "OpenAI’s first GPT", "Many language tasks from one core model", <div key="g"><Dots n={15} cols={15} tone={(i) => (i < 12 ? "hot" : "")} label="12 of 15 squares are filled" /><p>Beat the previous best on <b>12 of the 15</b> results OpenAI listed.</p></div>, "OpenAI, 11 June 2018, results table", "https://openai.com/index/language-unsupervised/"],
  ] as const;
  return (
    <div className="band-fig"><h3>From one machine for one job toward one model for many</h3><p>Each result comes from its own test, so each has its own scale. They can’t be ranked against each other.</p>
      <div className="steps7">{steps.map(([y, n, j, b, s, u]) => <div className="c" key={n}><span className="when">{y}</span><h4>{n}</h4><p>{j}</p>{b}<p className="src">Source: <a href={u} target="_blank" rel="noopener">{s}</a></p></div>)}</div></div>
  );
}
