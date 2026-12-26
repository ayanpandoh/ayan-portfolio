"use client";
import { useState } from "react";
import { invoice } from "@/lib/invoice";

const CONTRACT = 50000, MAX = 80000, WITNESS = 43600;
const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });
const num = (n: number) => n.toLocaleString("en-US");

// Plot space: usage across, the gap between the two bills up.
const x = (u: number) => 40 + (u / MAX) * 720;
const y = (d: number) => 190 - (d / 100) * 150;

export function MarginGuard() {
  const [code, setCode] = useState(30000);
  const [units, setUnits] = useState(20000);
  const [found, setFound] = useState<null | { differs: boolean }>(null);

  const due = invoice(units, CONTRACT);
  const billed = invoice(units, code);
  const gap = due - billed;

  // The real tool asks Z3. This small domain can simply be checked in full.
  const solve = () => {
    let differs = false;
    for (let q = 0; q <= MAX && !differs; q++) differs = invoice(q, CONTRACT) !== invoice(q, code);
    setFound({ differs });
    if (differs) setUnits(WITNESS);
  };
  const repair = (value: number) => {
    setCode(value);
    setFound(null);
  };

  const curve = Array.from({ length: 81 }, (_, i) => {
    const u = i * 1000;
    return `${x(u)},${y(invoice(u, CONTRACT) - invoice(u, code))}`;
  }).join(" ");

  return (
    <div className="mg">
      <div className="mg-sources">
        <div className="mg-contract">
          <h4>The contract says</h4>
          <p>
            The first 1,000 units are free. Each unit after that costs 2¢, up to <mark>50,000</mark> units. Beyond that, 1.5¢.
          </p>
        </div>
        <div className="mg-code">
          <h4>The generated code says</h4>
          <pre>
            <code>
              {"FREE, HIGH, LOW = 1_000, 0.02, 0.015\n"}
              {"BREAK = "}
              <mark data-bad={code !== CONTRACT || undefined}>{num(code).replace(",", "_")}</mark>
              {"\n\ndef bill(q):\n    high = max(0, min(q, BREAK) - FREE)\n    low  = max(0, q - BREAK)\n    return high * HIGH + low * LOW"}
            </code>
          </pre>
          <div className="mg-repair" role="group" aria-label="Change the breakpoint in the code">
            <span>Try a repair</span>
            {[30000, 40000, 50000].map((v) => (
              <button key={v} type="button" aria-pressed={code === v} onClick={() => repair(v)}>
                {num(v)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mg-proof">
        <p className="mg-query">
          <span aria-hidden>∃ q ∈ [0, 80 000] : contract(q) ≠ code(q)</span>
          <span className="sr">Is there a usage between 0 and 80,000 units where the contract and the code bill differently?</span>
        </p>
        <button type="button" className="mg-solve" onClick={solve}>
          Find a counterexample
        </button>
        <p className="mg-answer" aria-live="polite" data-state={found ? (found.differs ? "bad" : "good") : undefined}>
          {!found
            ? "Ask whether any bill comes out wrong."
            : found.differs
              ? `Yes. At ${num(WITNESS)} units the contract bills ${usd(invoice(WITNESS, CONTRACT))} and the code bills ${usd(invoice(WITNESS, code))}.`
              : "No. All 80,001 usage values agree. Your browser checked each one; MarginGuard asks the Z3 solver instead."}
        </p>
      </div>

      <figure>
        <svg viewBox="0 -24 800 248" role="img" aria-label={`Gap between the contract and the code across usage. At ${num(units)} units it is ${usd(gap)}.`}>
          <line x1={40} x2={760} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.3} />
          {[0, 20000, 40000, 60000, 80000].map((u) => (
            <text key={u} x={x(u)} y={220} textAnchor="middle">{num(u)}</text>
          ))}
          <polygon points={`${x(0)},${y(0)} ${curve} ${x(MAX)},${y(0)}`} className="area" />
          <polyline points={curve} fill="none" className="line" />
          <line x1={x(units)} x2={x(units)} y1={20} y2={y(0)} stroke="currentColor" opacity={0.5} strokeDasharray="3 4" />
          <circle cx={x(units)} cy={y(gap)} r={6} className="dot" />
          <text x={40} y={0}>Amount the code undercharges</text>
        </svg>
        <label>
          <span>Monthly usage, {num(units)} units</span>
          <input type="range" min={0} max={MAX} step={100} value={units} onChange={(e) => setUnits(+e.target.value)} />
        </label>
        <output className="mg-bills">
          <span>Contract <b>{usd(due)}</b></span>
          <span>Code <b>{usd(billed)}</b></span>
          <span>Gap <b>{usd(gap)}</b></span>
        </output>
      </figure>
    </div>
  );
}
