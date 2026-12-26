"use client";
import { useEffect, useRef, useState } from "react";
import type { Role } from "@/lib/profile";

export function Stats({ stats, run }: { stats: NonNullable<Role["stats"]>; run: boolean }) {
  const [t, set] = useState(1);
  useEffect(() => {
    if (!run || matchMedia("(prefers-reduced-motion:reduce)").matches || "still" in document.documentElement.dataset) return;
    let frame = 0,
      start = 0;
    const step = (now: number) => {
      start ||= now;
      const p = Math.min(1, (now - start) / 1100);
      set(1 - (1 - p) ** 3);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      set(1);
    };
  }, [run]);
  return (
    <ul className="role-stats">
      {stats.map((s) => {
        // A lone "1M" has no whole numbers to count through, so it gets a decimal.
        const shown = s.value === 1 && t < 1 ? t.toFixed(1) : Math.round(s.value * t);
        return (
          <li key={s.label}>
            <b aria-hidden>
              {shown}
              {s.suffix}
            </b>
            <span>
              <i className="sr">
                {s.value}
                {s.suffix}{" "}
              </i>
              {s.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Links({ links }: { links: NonNullable<Role["links"]> }) {
  return (
    <div className="role-links">
      {links.map((l) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
          {l.label} ↗
        </a>
      ))}
    </div>
  );
}

export function RoleDetail({ role }: { role: Role }) {
  const view = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [layer, pick] = useState(0);
  const id = "role-" + role.company.toLowerCase();
  return (
    <>
      <button
        type="button"
        className="role-open"
        aria-haspopup="dialog"
        onClick={() => {
          view.current!.showModal();
          setOpen(true);
        }}
      >
        Engineering details
      </button>
      <dialog
        ref={view}
        className="role-view"
        aria-labelledby={id}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="role-sheet">
          <div className="role-top">
            <div>
              <h2 id={id}>{role.company}</h2>
              <p>
                {role.role} · {role.location} · {role.dates}
              </p>
            </div>
            <button type="button" className="role-close" onClick={() => view.current!.close()}>
              Close
            </button>
          </div>
          <Stats stats={role.stats!} run={open} />
          <ul className="role-points">
            {role.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <h3>How the layers connect</h3>
          <div className="role-layers" role="group" aria-label="Simplified architecture, from interface to database">
            {role.layers!.map((l, i) => (
              <span key={l.name}>
                <button type="button" aria-pressed={i === layer} onClick={() => pick(i)}>
                  {l.name}
                </button>
              </span>
            ))}
          </div>
          <p className="role-does" aria-live="polite">
            {role.layers![layer].does}
          </p>
          <h3>Built with</h3>
          <ul className="role-tags">
            {role.stack!.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <h3>See it live</h3>
          <Links links={role.links!} />
        </div>
      </dialog>
    </>
  );
}
