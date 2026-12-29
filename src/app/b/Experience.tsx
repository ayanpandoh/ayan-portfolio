import { roles } from "@/lib/profile";
import { Crossing } from "./Crossing";
import { FailureExample } from "./FailureExample";
import { KnowtPaths } from "./KnowtPaths";
import { MyCloset } from "./MyCloset";
import { Proof } from "./Proof";

const MORE: Record<string, { open: string; body: React.ReactNode }> = {
  blockhouse: { open: "See an illustrative failure case", body: <FailureExample /> },
  knowt: { open: "See the architecture", body: <KnowtPaths /> },
};

export function Experience() {
  return (
    <>
      <Crossing />
      <div className="roles">
        {roles.map((r) =>
          r.id === "blueprint" ? (
            <MyCloset role={r} key={r.id} />
          ) : (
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
                {r.summary && <p className="role-summary">{r.summary}</p>}
                {r.proof && <Proof items={r.proof} />}
                <ul className="role-points">
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {MORE[r.id] && (
                  <details className="deep">
                    <summary>{MORE[r.id].open}</summary>
                    {MORE[r.id].body}
                  </details>
                )}
                {(r.stack || r.links) && (
                  <p className="role-links">
                    {r.stack && <span className="role-stack">{r.stack.join(" · ")}</span>}
                    {r.links?.map((l) => (
                      <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                        {l.label} ↗
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </article>
          ),
        )}
      </div>
    </>
  );
}
