export default function Legend({ open }: { open?: boolean }) {
  return (
    <ul className="leg">
      <li><i className="ta" />Held up</li><li><i className="tb" />Partly</li><li><i className="tc" />Missed</li>
      <li><i className="tz" />Can’t tell</li><li><i className="tv" />Too vague to score</li>{open && <li><i className="to" />Still open</li>}
    </ul>
  );
}
