"use client";
import { useState } from "react";

// Whole cents, so nothing here depends on floating point. FROM is the first quantity the code bills at 8 cents.
const MAX = 1_000_000, LO = 800, HI = 1200;
const contract = (q: number) => q * (q <= 1000 ? 10 : 8);
const billedBy = (q: number, from: number) => q * (q >= from ? 8 : 10);
const usd = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
const num = (n: number) => n.toLocaleString("en-US");

const LINES = [
  { test: ">= 900", from: 900 },
  { test: ">= 1000", from: 1000 },
  { test: "> 1000", from: 1001 },
];

// Plot space: usage across, the gap between the two bills up.
const x = (u: number) => 40 + ((u - LO) / (HI - LO)) * 720;
const y = (cents: number) => 190 - (cents / 2000) * 150;

export function MarginGuard() {
  const [from, setFrom] = useState(1000);
  const [units, setUnits] = useState(1000);
  const [found, setFound] = useState<null | { first: number; count: number }>(null);

  const due = contract(units);
  const billed = billedBy(units, from);
  const gap = due - billed;
  const test = LINES.find((l) => l.from === from)!.test;

  // The real tool proves this symbolically. A million quantities is small enough to check one by one.
  const solve = () => {
    let first = -1, count = 0;
    for (let q = 0; q <= MAX; q++)
      if (contract(q) !== billedBy(q, from)) {
        if (first < 0) first = q;
        count++;
      }
    setFound({ first, count });
    if (count) setUnits(first);
  };
  const repair = (value: number) => {
    setFrom(value);
    setFound(null);
  };

  const curve = Array.from({ length: HI - LO + 1 }, (_, i) => `${x(LO + i)},${y(contract(LO + i) - billedBy(LO + i, from))}`).join(" ");

  return (
    <div className="mg">
      <div className="mg-sources">
        <div className="mg-contract">
          <h4>The contract says</h4>
          <p>
            $0.10 per request for up to and including <mark>1,000</mark> requests. Above that, every request costs $0.08.
          </p>
        </div>
        <div className="mg-code">
          <h4>The billing code says</h4>
          <pre>
            <code>
              {"def bill(requests):\n    if requests "}
              <mark data-bad={from !== 1001 || undefined}>{test}</mark>
              {":\n        return requests * 0.08\n    return requests * 0.10"}
            </code>
          </pre>
          <div className="mg-repair" role="group" aria-label="Change the comparison in the code">
            <span>Change the line</span>
            {LINES.map((l) => (
              <button key={l.from} type="button" aria-pressed={from === l.from} onClick={() => repair(l.from)}>
                {l.test}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mg-proof">
        <p className="mg-query">
          <span aria-hidden>∃ q ∈ [0, 1 000 000] : contract(q) ≠ code(q)</span>
          <span className="sr">Is there a quantity up to one million requests where the contract and the code bill differently?</span>
        </p>
        <button type="button" className="mg-solve" onClick={solve}>
          Check every quantity
        </button>
        <p className="mg-answer" aria-live="polite" data-state={found ? (found.count ? "bad" : "good") : undefined}>
          {!found
            ? "Ask whether any bill comes out wrong."
            : found.count
              ? `Yes. At ${num(found.first)} requests the contract bills ${usd(contract(found.first))} and the code bills ${usd(billedBy(found.first, from))}. ${found.count === 1 ? "It is the only wrong quantity." : `${num(found.count)} quantities are wrong.`}`
              : "No. All 1,000,001 quantities agree. Your browser checked each one; MarginGuard proves it without listing them."}
        </p>
        {found && found.count > 0 && (
          <div className="mg-invoice">
            <table>
              <caption>The invoice at {num(found.first)} requests</caption>
              <tbody>
                <tr>
                  <th scope="row">The code charges</th>
                  <td>{num(found.first)} × {usd(billedBy(found.first, from) / found.first)}</td>
                  <td>{usd(billedBy(found.first, from))}</td>
                </tr>
                <tr>
                  <th scope="row">The contract allows</th>
                  <td>{num(found.first)} × {usd(contract(found.first) / found.first)}</td>
                  <td>{usd(contract(found.first))}</td>
                </tr>
              </tbody>
            </table>
            <p>
              Press <b>&gt; 1000</b> above, then check again, to see the corrected line agree everywhere.
            </p>
          </div>
        )}
      </div>

      <figure>
        <svg viewBox="0 -24 800 248" role="img" aria-label={`Gap between the contract and the code across usage. At ${num(units)} requests it is ${usd(gap)}.`}>
          <line x1={40} x2={760} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.3} />
          {[800, 900, 1000, 1100, 1200].map((u) => (
            <text key={u} x={x(u)} y={220} textAnchor="middle">{num(u)}</text>
          ))}
          <polygon points={`${x(LO)},${y(0)} ${curve} ${x(HI)},${y(0)}`} className="area" />
          <polyline points={curve} fill="none" className="line" />
          <line x1={x(units)} x2={x(units)} y1={20} y2={y(0)} stroke="currentColor" opacity={0.5} strokeDasharray="3 4" />
          <circle cx={x(units)} cy={y(gap)} r={6} className="dot" />
          <text x={40} y={0}>Amount the code undercharges</text>
        </svg>
        <label>
          <span>Monthly usage, {num(units)} requests</span>
          <input type="range" min={LO} max={HI} step={1} value={units} onChange={(e) => setUnits(+e.target.value)} />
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
