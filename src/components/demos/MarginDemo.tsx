"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { useInView, useReducedMotion } from "@/lib/hooks";

/* An illustrative pricing agreement:
   first 1,000 units free, $0.020 per unit up to 50,000, $0.015 beyond.
   The generated implementation drops to the lower rate at 30,000 instead of 50,000. */
const spec = (u: number) => (u <= 1000 ? 0 : u <= 50000 ? (u - 1000) * 0.02 : 49000 * 0.02 + (u - 50000) * 0.015);
const impl = (u: number) => (u <= 1000 ? 0 : u <= 30000 ? (u - 1000) * 0.02 : 29000 * 0.02 + (u - 30000) * 0.015);
const err = (u: number) => impl(u) - spec(u);
const density = (u: number) => Math.exp(-0.5 * ((u - 40000) / 7000) ** 2);

const XMAX = 80000;
const YTOP = 24;
const YBOT = -130;
const CW = 560;
const CH = 276;
const PAD = { l: 56, r: 16, t: 12 };
const IW = CW - PAD.l - PAD.r;
const IH = 170;
const AXIS_Y = PAD.t + IH;
const STRIP_Y = AXIS_Y + 26;
const STRIP_H = 40;
const sx = (u: number) => PAD.l + (u / XMAX) * IW;
const sy = (v: number) => PAD.t + ((YTOP - v) / (YTOP - YBOT)) * IH;

type Policy = { id: string; label: string; note: string; pick: number };

function buildPolicies(): Policy[] {
  const grid: number[] = [];
  for (let u = 100; u <= XMAX; u += 100) grid.push(u);
  const bad = grid.filter((u) => Math.abs(err(u)) > 0.005);
  const first = bad[0];
  const maxErr = bad.reduce((a, u) => (Math.abs(err(u)) > Math.abs(err(a)) ? u : a), bad[0]);
  const expected = bad.reduce((a, u) => (density(u) * Math.abs(err(u)) > density(a) * Math.abs(err(a)) ? u : a), bad[0]);
  return [
    { id: "first", label: "First failure", note: "The earliest usage level that fails.", pick: first },
    { id: "boundary", label: "Boundary", note: "A probe just past the tier edge.", pick: 30100 },
    { id: "max", label: "Largest error", note: "The biggest mistake anywhere.", pick: maxErr },
    { id: "impact", label: "Expected impact", note: "Likely usage times money at stake.", pick: expected },
  ];
}

const money = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function MarginDemo() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, "-10% 0px");
  const reduced = useReducedMotion();
  const policies = useMemo(buildPolicies, []);
  const [active, setActive] = useState(3);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || touched || reduced) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % policies.length), 3200);
    return () => window.clearInterval(id);
  }, [inView, touched, reduced, policies.length]);

  const policy = policies[active];
  const u = policy.pick;
  const e = err(u);

  const errD = useMemo(() => {
    const pts: string[] = [];
    for (let x = 0; x <= XMAX; x += 250) pts.push(`${x === 0 ? "M" : "L"}${sx(x).toFixed(1)} ${sy(err(x)).toFixed(1)}`);
    return pts.join(" ");
  }, []);
  const areaD = useMemo(() => {
    const pts: string[] = [`M${sx(30000).toFixed(1)} ${sy(0).toFixed(1)}`];
    for (let x = 30000; x <= XMAX; x += 250) pts.push(`L${sx(x).toFixed(1)} ${sy(err(x)).toFixed(1)}`);
    pts.push(`L${sx(XMAX).toFixed(1)} ${sy(0).toFixed(1)}Z`);
    return pts.join(" ");
  }, []);
  const densityD = useMemo(() => {
    const base = STRIP_Y + STRIP_H;
    const pts: string[] = [];
    for (let x = 0; x <= XMAX; x += 500) pts.push(`L${sx(x).toFixed(1)} ${(base - density(x) * STRIP_H).toFixed(1)}`);
    return `M${sx(0)} ${base} ${pts.join(" ")} L${sx(XMAX)} ${base}Z`;
  }, []);

  const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 170, damping: 24 };

  return (
    <div ref={root} className="margin">
      <div className="mg-window" role="group" aria-label="Interactive demo: choosing which counterexample to show a language model">
        <div className="mg-bar" aria-hidden="true">
          <span className="mg-dots"><i /><i /><i /></span>
          <span className="mg-title">Pricing agreement</span>
        </div>

        <div className="mg-body">
          <p className="mg-contract">
            First <mark>1,000 units</mark> are free. Then <mark>$0.020 per unit</mark> up to <mark>50,000</mark>, and <mark>$0.015 per unit</mark> beyond that.
          </p>

          <div className="mg-verdict">
            <span className="mg-pulse" />
            <span>
              Counterexample at <b>{u.toLocaleString("en-US")}</b> units
            </span>
            <span className="mg-off">undercharged {money(Math.abs(e))}</span>
          </div>

          <svg viewBox={`0 0 ${CW} ${CH}`} className="mg-chart" aria-hidden="true">
            {[0, -40, -80, -120].map((v) => (
              <g key={v}>
                <line x1={PAD.l} x2={CW - PAD.r} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? "oklch(0.3 0.05 264)" : "oklch(0.92 0.01 264)"} strokeWidth={v === 0 ? 1.6 : 1} />
                <text x={PAD.l - 10} y={sy(v) + 4} textAnchor="end" fontSize="10.5" fill="oklch(0.48 0.03 264)" fontFamily="var(--font-data)">
                  {v === 0 ? "$0" : `\u2212$${Math.abs(v)}`}
                </text>
              </g>
            ))}
            {[0, 20000, 40000, 60000, 80000].map((x) => (
              <text key={x} x={sx(x)} y={AXIS_Y + 16} textAnchor="middle" fontSize="10.5" fill="oklch(0.48 0.03 264)" fontFamily="var(--font-data)">
                {x === 0 ? "0 units" : `${x / 1000}k`}
              </text>
            ))}
            <path d={areaD} fill="oklch(0.8 0.16 58)" fillOpacity="0.3" />
            <path d={errD} fill="none" stroke="oklch(0.62 0.18 48)" strokeWidth="2.6" strokeLinejoin="round" />
            <path d={densityD} fill="oklch(0.46 0.19 264)" fillOpacity="0.12" />

            <motion.g initial={false} animate={{ x: sx(u) }} transition={spring}>
              <line x1="0" x2="0" y1={PAD.t} y2={STRIP_Y + STRIP_H} stroke="oklch(0.46 0.19 264)" strokeWidth="1.5" strokeDasharray="3 4" />
              <motion.circle cx="0" r="6" fill="oklch(0.62 0.18 48)" stroke="#fff" strokeWidth="2.5" initial={false} animate={{ cy: sy(e) }} transition={spring} />
            </motion.g>
          </svg>

          <div className="mg-legend" aria-hidden="true">
            <span><i className="l-err" />Implementation vs specification</span>
            <span><i className="l-den" />How likely each usage level is</span>
          </div>

          <div className="mg-policies" role="radiogroup" aria-label="Counterexample selection policy">
            {policies.map((p, i) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={i === active}
                data-active={i === active}
                onClick={() => {
                  setTouched(true);
                  setActive(i);
                }}
              >
                {i === active && <motion.span layoutId="mg-pill" className="mg-pill" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                <span className="mg-plabel">{p.label}</span>
              </button>
            ))}
          </div>
          <p className="mg-note">{policy.note} Illustrative agreement.</p>
        </div>
      </div>
    </div>
  );
}
