"use client";

import { useRef } from "react";
import { ScaleBox, useClock, seg, ease, lerp } from "./core";

type P = { x: number; y: number };
const W: P[] = [
  { x: 128, y: 252 },
  { x: 128, y: 176 },
  { x: 250, y: 58 },
];
const lens = [Math.hypot(W[1].x - W[0].x, W[1].y - W[0].y), Math.hypot(W[2].x - W[1].x, W[2].y - W[1].y)];
const TOT = lens[0] + lens[1];
const at = (t: number): P => {
  const u = Math.max(0, Math.min(1, t)) * TOT;
  if (u <= lens[0]) return { x: W[0].x, y: lerp(W[0].y, W[1].y, u / lens[0]) };
  const k = (u - lens[0]) / lens[1];
  return { x: lerp(W[1].x, W[2].x, k), y: lerp(W[1].y, W[2].y, k) };
};

/** Where both players are at a point in the play, and the gap between them. */
export function frame(run: number, settle: number) {
  const wr = at(run);
  const lag = 0.1 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (run - 0.35) / 0.4)));
  const base = at(Math.max(0, run - lag));
  const cb: P = {
    x: lerp(W[0].x + 22, base.x + 13, settle),
    y: lerp(W[0].y - 24, base.y + 9, settle),
  };
  const sep = Math.hypot(wr.x - cb.x, wr.y - cb.y) / 12;
  return { wr, cb, sep };
}

/** Detection brackets, a tracked trajectory and live separation on a top-down field. */
export function RouteVis({ position }: { position?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const held = position !== undefined;
  const clock = useClock(ref, 7600, 0.86, !held);
  const t = held ? position : clock;

  const run = held ? position : ease(seg(t, 0.14, 0.78));
  const { wr, cb, sep } = frame(run, ease(held ? seg(position, 0, 0.15) : seg(t, 0.14, 0.3)));
  const detect = held ? 1 : ease(seg(t, 0.02, 0.14));
  const fadeOut = held ? 1 : 1 - seg(t, 0.94, 1);
  const labels = held ? 1 : seg(t, 0.22, 0.32);
  const trail = run;

  const others: P[] = [
    { x: 196, y: 256 },
    { x: 262, y: 254 },
    { x: 322, y: 252 },
  ];
  const defs: P[] = [
    { x: 222, y: 214 },
    { x: 304, y: 180 },
  ];

  return (
    <div ref={ref} style={{ opacity: fadeOut }}>
      <ScaleBox>
        <svg viewBox="0 0 400 300" width="400" height="300" style={{ display: "block", color: "var(--vis-ink)" }} aria-hidden="true">
          {[58, 118, 178, 238].map((y) => (
            <line key={y} x1="24" x2="376" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.2" />
          ))}
          <line x1="24" x2="376" y1="262" y2="262" stroke="currentColor" strokeOpacity="0.42" strokeWidth="2" />
          {Array.from({ length: 22 }, (_, i) => 262 - i * 12).map((y) => (
            <g key={y} stroke="currentColor" strokeOpacity="0.14">
              <line x1="176" x2="183" y1={y} y2={y} />
              <line x1="268" x2="275" y1={y} y2={y} />
            </g>
          ))}
          {/* full route, dotted */}
          <polyline points={W.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="var(--vis-accent)" strokeOpacity="0.32" strokeWidth="2.4" strokeDasharray="1 7" strokeLinecap="round" />
          {/* tracked trail */}
          <polyline
            points={[W[0], ...(trail > lens[0] / TOT ? [W[1]] : []), wr].map((p) => `${p.x},${p.y}`).join(" ")}
            fill="none"
            stroke="var(--vis-accent)"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {others.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="6" fill="currentColor" fillOpacity="0.55" />
          ))}
          {defs.map((p, i) => (
            <circle key={i} cx={p.x + Math.sin(t * 20 + i) * 2} cy={p.y + Math.cos(t * 17 + i) * 2} r="6" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.6" />
          ))}
          {/* separation */}
          <line x1={wr.x} y1={wr.y} x2={cb.x} y2={cb.y} stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 3" strokeOpacity={0.8 * labels} />
          <g transform={`translate(${(wr.x + cb.x) / 2 + 12} ${(wr.y + cb.y) / 2 - 10})`} opacity={labels}>
            <rect x="0" y="-11" width="56" height="22" rx="11" fill="var(--vis-ink)" />
            <text x="28" y="4" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--vis-bg)" fontFamily="var(--font-mono), monospace">
              {sep.toFixed(1)} yd
            </text>
          </g>
          {/* players */}
          <circle cx={cb.x} cy={cb.y} r="7" fill="var(--vis-bg)" stroke="currentColor" strokeWidth="2" />
          <circle cx={wr.x} cy={wr.y} r="8" fill="var(--vis-accent)" />
          {/* detection brackets */}
          {[
            { p: wr, label: "WR", r: 18 },
            { p: cb, label: "CB", r: 16 },
          ].map(({ p, label, r }) => (
            <g key={label} opacity={detect} transform={`translate(${p.x} ${p.y})`} stroke="currentColor" strokeWidth="1.6" fill="none">
              <path d={`M${-r} ${-r + 6}V${-r}H${-r + 6} M${r - 6} ${-r}H${r}V${-r + 6} M${r} ${r - 6}V${r}H${r - 6} M${-r + 6} ${r}H${-r}V${r - 6}`} />
              <text x={-r} y={-r - 5} fontSize="9.5" fontWeight="600" fill="currentColor" stroke="none" fontFamily="var(--font-mono), monospace">
                {label}
              </text>
            </g>
          ))}
        </svg>
      </ScaleBox>
    </div>
  );
}
