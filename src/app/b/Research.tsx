import { research } from "@/lib/research";

export function Research() {
  return (
    <ul className="research-list">
      {research.map((e) => (
        <li key={e.href}>
          <a href={e.href} target="_blank" rel="noreferrer">
            <span className="r-kind">{e.kind}</span>
            <span className="r-title">{e.title} ↗</span>
            <span className="r-note">{e.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
