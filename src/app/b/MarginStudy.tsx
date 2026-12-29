"use client";
import { useState } from "react";
import { Tabs } from "./Tabs";

const STEPS = [
  {
    name: "Pricing contract",
    says: "The agreement, written as data. Volume pricing means the tier you land in sets the price of every unit.",
    code: `name: Nimbus Cloud API
pricing:
  model: volume
  tiers:
    - up_to: 1000
      unit_price: 0.10
    - unit_price: 0.08
domain: { min: 0, max: 1000000 }`,
  },
  {
    name: "Python billing code",
    says: "The function under test. It is parsed and interpreted, never executed. One character is wrong.",
    code: `def bill(requests):
    if requests >= 1000:
        return requests * 0.08
    return requests * 0.10`,
  },
  {
    name: "Symbolic form",
    says: "Both become piecewise functions of one whole number q, in exact fractions rather than floating point.",
    code: `contract(q) = q/10      0 ≤ q ≤ 1000
              2q/25     1001 ≤ q ≤ 1000000

code(q)     = q/10      0 ≤ q ≤ 999
              2q/25     1000 ≤ q ≤ 1000000`,
  },
  {
    name: "Solver",
    says: "My own decision procedure looks for any q where the two differ. Z3 is the fallback and the cross-check: rounding turns into nested integer division, where Z3 often answered “unknown”.",
    code: `find q in [0, 1000000]
  such that contract(q) ≠ code(q)`,
  },
  {
    name: "Counterexample",
    says: "The smallest wrong quantity, priced again by actually evaluating both sides before it is reported.",
    code: `requests   1000
contract   $100.00
code       $80.00
short by   $20.00`,
  },
  {
    name: "Regression test",
    says: "The invoice is exported as a pytest case, so the same mistake fails the build if it comes back. Abridged.",
    code: `CASES = [((1000,), '100', 'smallest failing quantity'), ...]

@pytest.mark.parametrize("args, expected, why", CASES)
def test_matches_contract(args, expected, why):
    actual = Decimal(str(bill(*args)))
    assert abs(actual - Decimal(expected)) <= TOLERANCE`,
  },
];

const MEASURED = [
  ["20,000", "generated billing programs, from 10,000 contracts"],
  ["7,824 of 7,824", "faulty programs found"],
  ["0 of 12,176", "correct programs wrongly flagged (95% upper bound 0.03%)"],
  ["2.9 ms", "median check on an Apple M4 Pro, 14.4 ms at the 99th percentile"],
];

/** Repair study: programs out of 327 proven correct afterwards. */
const REPAIR = [
  { name: "Verifier counterexample", n: 139, pct: "42.5%", read: "The reference point. The model is shown the exact wrong invoice and may answer up to three times." },
  { name: "Boundary tests", n: 138, pct: "42.2%", read: "One program fewer than counterexamples. No detectable difference between the two." },
  { name: "Verdict only", n: 127, pct: "38.8%", read: "Being told only that the code is wrong got most of the way there." },
  { name: "Example tests", n: 118, pct: "36.1%", read: "Counterexamples repaired 6.4 points more. This gap holds after correcting for multiple comparisons (p = .002), though it reverses slightly on unseen fault types (−2.0 points, against +10.1 on the test split)." },
  { name: "Self-review", n: 118, pct: "36.1%", read: "Counterexamples led by 6.4 points, which is not significant after correction (p = .059)." },
  { name: "One answer, no feedback", n: 59, pct: "18.0%", read: "The baseline: one attempt, nothing to go on." },
];

const CHOICES = [
  ["A custom decision procedure", "Rounding becomes nested integer division, where Z3 often returned “unknown”. A narrower procedure built for this shape of problem decides it, in about 0.4 ms over any range."],
  ["Exact fractions everywhere", "A billing check that rounds differently from the thing it checks is worthless, so no floating point."],
  ["Untrusted code is never run", "Submitted code is parsed into a small supported subset. Loops, databases and floating point are reported as unsupported instead of guessed at."],
  ["Five outcomes, one pass", "Verified, failed, unsupported, timed out or inconclusive. Only verified passes a build, and a slow check is killed in its own process."],
];

export function MarginStudy() {
  const [step, setStep] = useState(0);
  const [row, setRow] = useState(3);
  return (
    <Tabs
      label="MarginGuard case study"
      tabs={[
        [
          "How it finds the bug",
          <>
            <ol className="pipe">
              {STEPS.map((s, i) => (
                <li key={s.name}>
                  <button type="button" aria-pressed={i === step} onClick={() => setStep(i)}>
                    <span>{i + 1}</span>
                    {s.name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="pipe-view" aria-live="polite">
              <p>{STEPS[step].says}</p>
              <pre tabIndex={0}>
                <code>{STEPS[step].code}</code>
              </pre>
            </div>
          </>,
        ],
        [
          "Benchmarks",
          <>
            <dl className="measured">
              {MEASURED.map(([value, what]) => (
                <div key={value}>
                  <dt>{value}</dt>
                  <dd>{what}</dd>
                </div>
              ))}
            </dl>
            <p className="note">
              The contracts are synthetic, so this tests the verifier, not how often real billing code is wrong. Careful
              boundary tests found 93.9% of the same faults and missed 476; example tests found 73.2%.
            </p>
          </>,
        ],
        [
          "Repair experiment",
          <>
            <p className="lead">
              I published the programs as <a href="https://huggingface.co/datasets/apandoh2/MarginBench">MarginBench</a>:
              6,712 Python billing functions across 992 synthetic contracts. Then I gave a 3B model (Qwen2.5-Coder) 327
              faulty ones and different kinds of feedback. Pick a row to compare it.
            </p>
            <div className="repair" role="group" aria-label="Programs repaired, by kind of feedback">
              {REPAIR.map((r, i) => (
                <button key={r.name} type="button" aria-pressed={i === row} onClick={() => setRow(i)}>
                  <span>{r.name}</span>
                  <i aria-hidden>
                    <b style={{ width: `${(r.n / 327) * 200}%` }} />
                  </i>
                  <em>{r.pct}</em>
                </button>
              ))}
            </div>
            <p className="repair-read" aria-live="polite">
              <b>
                {REPAIR[row].name}: {REPAIR[row].n} of 327.
              </b>{" "}
              {REPAIR[row].read}
            </p>
            <p className="note">
              One small model, greedy decoding, synthetic programs; bars are drawn on a 0 to 50% scale. The report is not
              peer reviewed.
            </p>
          </>,
        ],
        [
          "Design decisions",
          <>
            <dl className="choices">
              {CHOICES.map(([what, why]) => (
                <div key={what}>
                  <dt>{what}</dt>
                  <dd>{why}</dd>
                </div>
              ))}
            </dl>
          </>,
        ],
      ]}
    />
  );
}
