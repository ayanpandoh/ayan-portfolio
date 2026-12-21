"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useInView, useReducedMotion } from "@/lib/hooks";

const SESSIONS = [
  { id: "reading", name: "Reading", minutes: 25 },
  { id: "problems", name: "Problem set", minutes: 50 },
  { id: "writing", name: "Writing", minutes: 40 },
];

/** sample week of focused minutes, oldest first */
const WEEK = [
  { d: "M", v: 95 },
  { d: "T", v: 140 },
  { d: "W", v: 70 },
  { d: "T", v: 165 },
  { d: "F", v: 110 },
  { d: "S", v: 40 },
  { d: "S", v: 125 },
];

const RETENTION = [
  { id: "none", label: "Off", days: 0 },
  { id: "1", label: "1 day", days: 1 },
  { id: "7", label: "7 days", days: 7 },
  { id: "30", label: "30 days", days: 30 },
];

const R = 78;
const C = 2 * Math.PI * R;

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function FlowDemo() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, "-10% 0px");
  const reduced = useReducedMotion();

  const [session, setSession] = useState(0);
  const total = SESSIONS[session].minutes * 60;
  const [left, setLeft] = useState(total - 7 * 60 - 18);
  const [running, setRunning] = useState(true);
  const [retention, setRetention] = useState(2);

  useEffect(() => {
    if (!running || !inView || reduced) return;
    const id = window.setInterval(() => setLeft((l) => (l > 0 ? l - 1 : l)), 1000);
    return () => window.clearInterval(id);
  }, [running, inView, reduced]);

  const pick = (i: number) => {
    setSession(i);
    setLeft(SESSIONS[i].minutes * 60);
    setRunning(false);
  };

  const progress = 1 - left / total;
  const days = RETENTION[retention].days;
  const max = 180;

  return (
    <div ref={root} className="flow">
      <div className="mac" role="group" aria-label="Interactive demo of Flowstate's timer and history settings">
        <div className="mac-bar" aria-hidden="true">
          <span className="mac-dots"><i /><i /><i /></span>
          <span className="mac-title">Flowstate</span>
        </div>

        <div className="mac-body">
          <aside className="mac-side" aria-label="Sessions">
            <p className="mac-sidehead">Sessions</p>
            {SESSIONS.map((s, i) => (
              <button key={s.id} type="button" data-active={i === session} onClick={() => pick(i)}>
                <span>{s.name}</span>
                <span className="mac-min">{s.minutes}m</span>
              </button>
            ))}
            <p className="mac-private">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 3 3.4v3.9c0 3 2 5.4 5 6.9 3-1.5 5-3.9 5-6.9V3.4L8 1.5Z" /></svg>
              On this Mac only
            </p>
          </aside>

          <section className="mac-main">
            <div className="ring" aria-live="off">
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <circle cx="100" cy="100" r={R} className="ring-track" />
                <motion.circle
                  cx="100"
                  cy="100"
                  r={R}
                  className="ring-arc"
                  strokeDasharray={C}
                  initial={false}
                  animate={{ strokeDashoffset: C * (1 - progress) }}
                  transition={{ duration: reduced ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
                  transform="rotate(-90 100 100)"
                />
              </svg>
              <div className="ring-center">
                <span className="ring-time">{fmt(left)}</span>
                <span className="ring-name">{SESSIONS[session].name}</span>
              </div>
            </div>
            <button type="button" className="mac-start" onClick={() => setRunning((r) => !r)}>
              {running ? "Pause" : left === total ? "Start" : "Resume"}
            </button>

            <div className="hist">
              <div className="hist-head">
                <span>This week</span>
                <span className="hist-keep">Keep history</span>
              </div>
              <div className="hist-bars" aria-hidden="true">
                {WEEK.map((w, i) => {
                  const age = WEEK.length - 1 - i;
                  const kept = age < days;
                  return (
                    <div key={i} className="hist-col" data-kept={kept}>
                      <motion.span
                        className="hist-bar"
                        initial={false}
                        animate={{ height: `${(w.v / max) * 100}%`, opacity: kept ? 1 : 0.14 }}
                        transition={{ duration: reduced ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <span className="hist-day">{w.d}</span>
                    </div>
                  );
                })}
              </div>
              <div className="seg" role="radiogroup" aria-label="History retention">
                {RETENTION.map((r, i) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={i === retention}
                    data-active={i === retention}
                    onClick={() => setRetention(i)}
                  >
                    {i === retention && (
                      <motion.span layoutId="fl-pill" className="seg-pill" transition={{ type: "spring", stiffness: 420, damping: 38 }} />
                    )}
                    <span>{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
