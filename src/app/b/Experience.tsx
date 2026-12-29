import { roles } from "@/lib/profile";
import { Crossing } from "./Crossing";
import { KnowtPaths } from "./KnowtPaths";

export function Experience() {
  return (
    <>
      <Crossing />
      <div className="roles">
        {roles.map((r) => (
          <article className="job" id={r.id} key={r.id}>
            <div className="role-when">
              <img src={r.logo} alt="" width={200} height={200} loading="lazy" />
              <p>
                {r.dates}
                {r.location && <span>{r.location}</span>}
              </p>
            </div>
            <div>
              <h3>{r.company}</h3>
              <p className="role-title">{r.role}</p>
              <p className="role-summary">{r.summary}</p>
              <ul className="role-points">
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {r.id === "knowt" && <KnowtPaths />}
              {r.stack && <p className="role-stack">{r.stack.join(" · ")}</p>}
              {r.links && (
                <p className="role-links">
                  {r.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label} ↗
                    </a>
                  ))}
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
