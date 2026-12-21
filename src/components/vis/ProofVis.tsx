"use client";

import { useRef } from "react";
import { ScaleBox, useClock, seg, ease } from "./core";

import {spec,impl} from "@/lib/invoice";
const err = (u: number) => impl(u) - spec(u);

const X0 = 40;
const X1 = 376;
const Y0 = 138; // $0 line
const sx = (u: number) => X0 + (u / 80000) * (X1 - X0);
const sy = (v: number) => Y0 - v * 0.7; // v is dollars (negative goes down)
const PICK = 43600;

/** A solver sweeping a pricing function until it finds a counterexample. */
export function ProofVis({ units }: { units?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const held = units !== undefined;
  const clock = useClock(ref, 8200, 0.9, !held);
  const t = held ? 0.9 : clock;
  const pick = units ?? PICK;
  const short = -err(pick);
  const bad = short > 0.005;

  const sweep = ease(seg(t, 0.12, 0.6));
  const ux = sweep * 80000;
  let d = "";
  for (let u = 0; u <= ux; u += 250) d += `${u === 0 ? "M" : "L"}${sx(u).toFixed(1)} ${sy(err(u)).toFixed(1)} `;
  let area = "";
  if (ux > 30000) {
    area = `M${sx(30000)} ${Y0} `;
    for (let u = 30000; u <= ux; u += 250) area += `L${sx(u).toFixed(1)} ${sy(err(u)).toFixed(1)} `;
    area += `L${sx(ux)} ${Y0}Z`;
  }
  const found = ease(seg(t, 0.62, 0.74));
  const fade = 1 - seg(t, 0.95, 1);
  const lines = [
    "price(q) = tier(q,",
    "  [1000 -> 0.00,",
    "   50000 -> 0.020,",
    "   inf -> 0.015])",
  ];
  const typed = Math.floor(seg(t, 0.02, 0.16) * lines.join("\n").length);
  let left = typed;

  return (
    <div ref={ref} style={{ opacity: fade }}>
      <ScaleBox>
        <svg viewBox="0 0 400 300" width="400" height="300" style={{ display: "block", color: "var(--vis-ink)" }} aria-hidden="true">
          {/* spec as code */}
          <g fontFamily="var(--font-mono), monospace" fontSize="11" fill="currentColor">
            {lines.map((ln, i) => {
              const shown = ln.slice(0, Math.max(0, left));
              left -= ln.length + 1;
              return (
                <text key={i} x="40" y={36 + i * 15} fillOpacity="0.78">
                  {shown}
                </text>
              );
            })}
          </g>
          {/* status chip */}
          <g transform="translate(262 20)">
            <rect width="114" height="24" rx="12" fill={found > 0.5 ? "var(--vis-accent)" : "currentColor"} fillOpacity={found > 0.5 ? 1 : 0.1} />
            <text x="57" y="16" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={found > 0.5 ? "var(--vis-bg)" : "currentColor"} fontFamily="var(--font-mono), monospace">
              {found > 0.5 ? (bad ? "counterexample" : "same bill") : t < 0.12 ? "compiling" : "solving"}
            </text>
          </g>
          {/* axes */}
          <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
          {[-40, -80, -120].map((v) => (
            <g key={v}>
              <line x1={X0} x2={X1} y1={sy(v)} y2={sy(v)} stroke="currentColor" strokeOpacity="0.12" />
              <text x={X0 - 8} y={sy(v) + 3.5} textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity="0.62" fontFamily="var(--font-mono), monospace">
                {"\u2212$" + Math.abs(v)}
              </text>
            </g>
          ))}
          <text x={X0 - 8} y={Y0 + 3.5} textAnchor="end" fontSize="9.5" fill="currentColor" fillOpacity="0.62" fontFamily="var(--font-mono), monospace">
            $0
          </text>
          {area && <path d={area} fill="var(--vis-accent)" fillOpacity="0.22" />}
          <path d={d} fill="none" stroke="var(--vis-accent)" strokeWidth="2.6" strokeLinejoin="round" />
          {/* probe */}
          {t > 0.12 && t < 0.64 && <line x1={sx(ux)} x2={sx(ux)} y1="66" y2="236" stroke="currentColor" strokeOpacity="0.4" strokeDasharray="2 4" />}
          {/* counterexample */}
          <g opacity={found}>
            <line x1={sx(pick)} x2={sx(pick)} y1="66" y2="236" stroke="var(--vis-accent)" strokeWidth="1.4" strokeDasharray="3 4" />
            <circle cx={sx(pick)} cy={sy(err(pick))} r={9 + (1 - found) * 12} fill="none" stroke="var(--vis-accent)" strokeWidth="1.6" strokeOpacity={0.5} />
            <circle cx={sx(pick)} cy={sy(err(pick))} r="5.5" fill="var(--vis-accent)" stroke="var(--vis-bg)" strokeWidth="2" />
            <g transform={`translate(${Math.min(216, Math.max(4, sx(pick) - 150))} ${sy(err(pick)) + 24})`}>
              <rect width="180" height="42" rx="9" fill="var(--vis-ink)" />
              <text x="12" y="17" fontSize="9.5" fill="var(--vis-bg)" fillOpacity="0.7" fontFamily="var(--font-mono), monospace">
                usage {pick.toLocaleString("en-US")}
              </text>
              <text x="12" y="33" fontSize="12.5" fontWeight="600" fill="var(--vis-bg)" fontFamily="var(--font-mono), monospace">
                {bad ? `undercharged $${short.toFixed(2)}` : "bills agree"}
              </text>
            </g>
          </g>
          {/* usage density */}
          <path
            d={`M${X0} 262 ${Array.from({ length: 81 }, (_, i) => i * 1000).map((u) => `L${sx(u).toFixed(1)} ${(262 - Math.exp(-0.5 * ((u - 40000) / 7000) ** 2) * 28).toFixed(1)}`).join(" ")} L${X1} 262Z`}
            fill="currentColor"
            fillOpacity="0.1"
          />
          <text x={X0} y="283" fontSize="9.5" fill="currentColor" fillOpacity="0.6" fontFamily="var(--font-mono), monospace">
            likelihood of usage
          </text>
        </svg>
      </ScaleBox>
    </div>
  );
}
