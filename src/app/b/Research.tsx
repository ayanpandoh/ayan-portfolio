import { research } from "@/lib/research";

export function Research() {
  return (
    <ul className="research-list">
      {research.map((e) => (
        <li key={e.title}>
          <h3>{e.title}</h3>
          <p className="r-status">{e.status}</p>
          <p className="r-note">{e.note}</p>
          <p className="r-links">
            {e.links.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" aria-label={`${e.title}: ${label}`}>
                {label} ↗
              </a>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
