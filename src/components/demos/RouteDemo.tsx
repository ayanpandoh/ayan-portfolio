"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";

/* Field geometry: 12 px per yard, offence moves up the page. */
const W = 720;
const H = 440;
const PX_YD = 12;
const LOS = 372;
const DURATION = 4.2; // seconds of sample play

type Pt = { x: number; y: number };

// Post route: stem, rounded break, then a diagonal to the middle of the field.
const P0: Pt = { x: 250, y: LOS };
const P1: Pt = { x: 250, y: 266 };
const Q: [Pt, Pt] = [{ x: 250, y: 246 }, { x: 266, y: 232 }];
const P3: Pt = { x: 430, y: 96 };
const ROUTE_D = `M${P0.x} ${P0.y} L${P1.x} ${P1.y} Q${Q[0].x} ${Q[0].y} ${Q[1].x} ${Q[1].y} L${P3.x} ${P3.y}`;

const quad = (a: Pt, b: Pt, c: Pt, t: number): Pt => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
});
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

const L1 = dist(P0, P1);
const L2 = (() => {
  let len = 0;
  let prev = P1;
  for (let i = 1; i <= 24; i++) {
    const p = quad(P1, Q[0], Q[1], i / 24);
    len += dist(prev, p);
    prev = p;
  }
  return len;
})();
const L3 = dist(Q[1], P3);
const TOTAL = L1 + L2 + L3;

function routeAt(t: number): Pt {
  const u = Math.min(1, Math.max(0, t)) * TOTAL;
  if (u <= L1) return { x: P0.x, y: P0.y + (P1.y - P0.y) * (u / L1) };
  if (u <= L1 + L2) return quad(P1, Q[0], Q[1], (u - L1) / L2);
  const s = (u - L1 - L2) / L3;
  return { x: Q[1].x + (P3.x - Q[1].x) * s, y: Q[1].y + (P3.y - Q[1].y) * s };
}

const smooth = (x: number) => x * x * (3 - 2 * x);

/** Cornerback trails the receiver and loses a step on the break. */
function defenderAt(t: number): Pt {
  const brk = Math.min(1, Math.max(0, (t - 0.38) / 0.34));
  const lag = 0.085 + 0.1 * Math.sin(Math.PI * smooth(brk)) * (1 - 0.2 * brk);
  const base = routeAt(Math.max(0, t - lag));
  const start = { x: P0.x + 24, y: LOS - 26 };
  const settle = smooth(Math.min(1, t / 0.18));
  const off = { x: 22 * (1 - t) + 10, y: 8 };
  return {
    x: start.x + (base.x + off.x - start.x) * settle,
    y: start.y + (base.y + off.y - start.y) * settle,
  };
}

const OFFENCE: Pt[] = [
  { x: 330, y: LOS + 4 },
  { x: 372, y: LOS + 28 },
  { x: 414, y: LOS + 4 },
  { x: 456, y: LOS + 4 },
  { x: 560, y: LOS + 2 },
];
const DEFENCE: Pt[] = [
  { x: 332, y: LOS - 30 },
  { x: 410, y: LOS - 62 },
  { x: 548, y: LOS - 34 },
];

const GHOSTS = [
  "M560 372 L560 260 L640 190",
  "M330 376 L330 340 L270 300",
  "M456 372 L456 220 L456 150",
];

export function RouteDemo() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, "-10% 0px");
  const reduced = useReducedMotion();

  const [t, setT] = useState(reduced ? 0.78 : 0.06);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing || !inView || reduced) return;
    let raf = 0;
    let last = performance.now();
    let hold = 0;
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((cur) => {
        if (hold > 0) {
          hold -= dt;
          return cur;
        }
        const nxt = cur + dt / DURATION;
        if (nxt >= 1) {
          hold = 1.4;
          return 1;
        }
        return nxt;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, inView, reduced]);

  // loop back to start after the hold at the end
  useEffect(() => {
    if (t < 1 || !playing || reduced) return;
    const id = window.setTimeout(() => setT(0.0001), 1500);
    return () => window.clearTimeout(id);
  }, [t, playing, reduced]);

  const wr = routeAt(t);
  const cb = defenderAt(t);
  const sep = dist(wr, cb) / PX_YD;
  const depth = Math.max(0, (LOS - wr.y) / PX_YD);
  const seconds = t * DURATION;

  const stripes = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  const yardLines = useMemo(() => Array.from({ length: 8 }, (_, i) => LOS - i * 60), []);

  return (
    <div ref={root} className="route">
      <div className="field" role="group" aria-label="Interactive demo: a sample route with live separation from the nearest defender">

        <div className="field-head">
        <dl className="field-stats">
            <div>
              <dt>Route</dt>
              <dd>Post</dd>
            </div>
            <div>
              <dt>Depth</dt>
              <dd>{depth.toFixed(1)} yd</dd>
            </div>
            <div>
              <dt>Separation</dt>
              <dd>{sep.toFixed(1)} yd</dd>
            </div>
          </dl>
          <span className="field-tag">Sample play</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="field-svg" aria-hidden="true">
          <rect width={W} height={H} fill="oklch(0.34 0.08 152)" />
          {stripes.map((i) => (
            <rect key={i} x={i * 60} y="0" width="60" height={H} fill={i % 2 ? "oklch(0.37 0.085 152)" : "oklch(0.34 0.08 152)"} />
          ))}
          {/* sidelines */}
          <rect x="18" y="0" width="3" height={H} fill="oklch(0.97 0.012 150)" opacity="0.6" />
          <rect x={W - 21} y="0" width="3" height={H} fill="oklch(0.97 0.012 150)" opacity="0.6" />
          {yardLines.map((y, i) => (
            <g key={y}>
              <line x1="21" x2={W - 21} y1={y} y2={y} stroke="oklch(0.97 0.012 150)" strokeOpacity={i === 0 ? 0.85 : 0.42} strokeWidth={i === 0 ? 2.5 : 1.5} />
              {i > 0 && (
                <>
                  <text x="46" y={y + 6} fill="oklch(0.97 0.012 150)" fillOpacity="0.32" fontSize="22" fontWeight="600" fontFamily="var(--font-data)">
                    {20 + i * 5 > 50 ? 100 - (20 + i * 5) : 20 + i * 5}
                  </text>
                  <text x={W - 70} y={y + 6} fill="oklch(0.97 0.012 150)" fillOpacity="0.32" fontSize="22" fontWeight="600" fontFamily="var(--font-data)">
                    {20 + i * 5 > 50 ? 100 - (20 + i * 5) : 20 + i * 5}
                  </text>
                </>
              )}
            </g>
          ))}
          {/* hash marks */}
          {Array.from({ length: 30 }, (_, i) => LOS - i * 12).map((y) => (
            <g key={y} stroke="oklch(0.97 0.012 150)" strokeOpacity="0.28">
              <line x1="288" x2="298" y1={y} y2={y} />
              <line x1="422" x2="432" y1={y} y2={y} />
            </g>
          ))}

          {/* other routes, quiet */}
          {GHOSTS.map((d) => (
            <path key={d} d={d} fill="none" stroke="oklch(0.97 0.012 150)" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
          ))}

          {/* the route being measured */}
          <path d={ROUTE_D} fill="none" stroke="oklch(0.9 0.17 100)" strokeOpacity="0.28" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" />
          <path d={ROUTE_D} pathLength={1} fill="none" stroke="oklch(0.9 0.17 100)" strokeWidth="4" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - t} />

          {/* separation */}
          <line x1={wr.x} y1={wr.y} x2={cb.x} y2={cb.y} stroke="oklch(0.99 0.01 100)" strokeWidth="1.8" strokeDasharray="4 4" />
 <g transform={`translate(${(wr.x + cb.x) / 2 + 18} ${(wr.y + cb.y) / 2 - 12})`}>
            <rect x="0" y="-12" width="62" height="24" rx="12" fill="oklch(0.99 0.01 100)" />
            <text x="31" y="4.5" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="oklch(0.28 0.07 152)" fontFamily="var(--font-data)">
              {sep.toFixed(1)} yd
            </text>
          </g>

          {/* players */}
          {OFFENCE.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="8" fill="oklch(0.97 0.012 150)" fillOpacity="0.9" />
          ))}
          {DEFENCE.map((p, i) => (
            <circle key={i} cx={p.x + Math.sin(t * 5 + i) * 3} cy={p.y + Math.cos(t * 4 + i) * 3} r="7" fill="none" stroke="oklch(0.97 0.012 150)" strokeOpacity="0.75" strokeWidth="2" />
          ))}
          <circle cx={cb.x} cy={cb.y} r="8" fill="oklch(0.34 0.08 152)" stroke="oklch(0.99 0.01 100)" strokeWidth="2.6" />
          <circle cx={wr.x} cy={wr.y} r="15" fill="oklch(0.9 0.17 100)" fillOpacity="0.25" />
          <circle cx={wr.x} cy={wr.y} r="9" fill="oklch(0.9 0.17 100)" />
        </svg>


        <div className="field-controls">
          <button
            type="button"
            className="play"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause sample play" : "Play sample play"}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3" width="3" height="10" rx="1" /><rect x="9.5" y="3" width="3" height="10" rx="1" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" /></svg>
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(t * 1000)}
            aria-label="Scrub through the play"
            style={{ ["--p" as string]: `${t * 100}%` }}
            onPointerDown={() => setPlaying(false)}
            onChange={(e) => setT(Number(e.target.value) / 1000)}
          />
          <span className="time">{seconds.toFixed(1)}s</span>
        </div>
      </div>
    </div>
  );
}
