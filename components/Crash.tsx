const T = 5.6, B = "#12309e", G = "#c9cfdc", Y = "#f5c518", O = "#e8590c", P = "#eef1f8", K = "#10131a";
const SWITCH = `repeating-linear-gradient(90deg,${B} 0 12px,${G} 12px 24px)`;
type Span = [from: number, to: number, fill: string, label?: string, ink?: string];
const ROWS: [string, Span[]][] = [
  ["What the software thought it saw", [[5.6, 5.2, B], [5.2, 4.2, G], [4.2, 3.8, B], [3.8, 2.6, SWITCH], [2.6, 1.5, Y, "Bicycle"], [1.5, 1.2, G], [1.2, 0, Y, "Bicycle"]]],
  ["Was it in the car’s path?", [[5.6, 1.5, P, "No"], [1.5, 1.2, "#f7b48f"], [1.2, 0, O, "Yes"]]],
  ["What the car did about it", [[5.6, 1.2, P, "No emergency response"], [1.2, 0.2, K, "Waited", "#fff"], [0.2, 0, O]]],
];
const EVENTS = [["5.6 s", "Radar first detects something and calls it a vehicle. The car is doing 44 mph."], ["1.5 s", "The software places the object partly in the car’s lane and plans to steer around it."],
  ["1.2 s", "It now sees a bicycle fully in its path. By design, it holds back any action for one second."], ["0.2 s", "An alert sounds and a gradual slowdown begins. The operator takes the wheel 0.02 seconds before impact, at 39 mph."]];

/** A plain diagram, on purpose: someone died, so nothing here recreates the scene. */
export default function Crash() {
  return (
    <div className="band-fig">
      <h3>In 5.6 seconds, the software never recognized a pedestrian</h3>
      <p>Uber’s test car kept changing its mind about what it had detected. Each change wiped its record of how the figure had been moving.</p>
      <ul className="leg">{[["Vehicle", B], ["Unknown object", G], ["Switching between the two", SWITCH], ["Bicycle", Y]].map(([l, c]) => <li key={l}><i style={{ background: c }} />{l}</li>)}</ul>
      {ROWS.map(([name, spans]) => (
        <div className="track" key={name}><b>{name}</b><div>{spans.map(([a, b, fill, label, ink]) => (
          <span key={a} style={{ left: `${((T - a) / T) * 100}%`, width: `${((a - b) / T) * 100}%`, background: fill, color: ink }}>{label}</span>))}</div></div>))}
      <div className="axis">{[5.6, 4, 3, 2, 1, 0].map((t) => <span key={t} style={{ left: `${((T - t) / T) * 100}%` }}>{t ? `${t} s` : "Impact"}</span>)}</div>
      <div className="ev">{EVENTS.map(([t, x]) => <div key={t}><b>{t}</b><p>{x}</p></div>)}</div>
      <p className="src">Elaine Herzberg was killed. Seconds are the time left before impact. Each label lasts until the car recorded a new one. Source: <a href="https://www.ntsb.gov/investigations/accidentreports/reports/har1903.pdf" target="_blank" rel="noopener">NTSB report HAR-19/03</a>, section 1.5.6.1, table of recorded data</p>
    </div>
  );
}
