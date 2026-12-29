"use client";
import { useState } from "react";

// Invented for this page. No Blockhouse tasks, tools or results are reproduced.
const CASES = [
  {
    kind: "Incorrect tool call",
    task: "Record a $1,200 bill from a vendor for March services, due April 27.",
    expected: "Enter an unpaid bill dated in March. No money moves yet.",
    did: "Sent a $1,200 payment from checking.",
  },
  {
    kind: "Ambiguous instruction",
    task: "“Send the invoice to Sam.” Two customers are named Sam.",
    expected: "Ask which Sam before sending anything.",
    did: "Picked the first match and sent it.",
  },
  {
    kind: "Reasoning error",
    task: "Apply a 10% discount to a $500 order, then add 8% tax.",
    expected: "$450 plus $36 tax: $486.",
    did: "Taxed $500 first, then took $50 off: $490.",
  },
];

export function FailureExample() {
  const [on, pick] = useState(0);
  const c = CASES[on];
  return (
    <figure className="paths">
      <div className="paths-pick" role="group" aria-label="Kind of failure">
        {CASES.map((x, i) => (
          <button key={x.kind} type="button" aria-pressed={on === i} onClick={() => pick(i)}>
            {x.kind}
          </button>
        ))}
      </div>
      <ol className="flow" aria-live="polite">
        {[
          ["Task", c.task],
          ["Expected", c.expected],
          ["Agent did", c.did],
          ["Classified as", c.kind],
        ].map(([name, what]) => (
          <li key={name}>
            <b>{name}</b>
            <span>{what}</span>
          </li>
        ))}
      </ol>
      <figcaption>An illustrative, made-up example. It is not Blockhouse data or tooling.</figcaption>
    </figure>
  );
}
