"use client";
import { useEffect, useState } from "react";
import { brand } from "@/lib/brand";
import { githubUser, type Calendar } from "@/lib/github";

export function Graph({ initial }: { initial: Calendar | null }) {
  const [data, set] = useState(initial);

  // Ask for the latest on arrival, on returning to the tab, and every two
  // minutes while it is being looked at. A failed request keeps what is shown.
  useEffect(() => {
    const stop = new AbortController();
    async function refresh() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/contributions", { signal: stop.signal });
        if (res.ok) set(await res.json());
      } catch {}
    }
    refresh();
    const timer = setInterval(refresh, 120_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stop.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  if (!data) return null;
  const { days, total } = data;
  // Columns are weeks running Sunday to Saturday, as on GitHub.
  const offset = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  const weeks = Math.ceil((offset + days.length) / 7);
  const months = days.flatMap((d, i) => {
    if (!d.date.endsWith("-01")) return [];
    const column = Math.floor((offset + i) / 7) + 1;
    const name = new Date(d.date + "T00:00:00Z").toLocaleString("en-US", {
      month: "short",
      timeZone: "UTC",
    });
    return column < weeks - 1 ? [{ column, name }] : [];
  });
  return (
    <section className="commits" aria-labelledby="commits-title">
      <div>
        <h2 id="commits-title">On GitHub</h2>
        <a href={brand.github}>@{githubUser} ↗</a>
      </div>
      <p>{total} contributions in the last year</p>
      <div
        className="calendar"
        tabIndex={0}
        role="img"
        aria-label={`GitHub activity: ${total} contributions in the last year`}
      >
        <div style={{ "--weeks": weeks } as React.CSSProperties}>
          {months.map((m) => (
            <span key={m.column} style={{ gridColumn: `${m.column} / span 3` }}>
              {m.name}
            </span>
          ))}
          {days.map((d, i) => (
            <i
              key={d.date}
              data-level={d.level}
              title={d.label}
              style={{
                gridColumn: Math.floor((offset + i) / 7) + 1,
                gridRow: ((offset + i) % 7) + 2,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
