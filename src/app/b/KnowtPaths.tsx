"use client";
import { useState } from "react";

const VIEWS = ["Shared frontend", "Exam processing"];

const PIPELINE = [
  ["Generation", "AI drafts questions"],
  ["Validation", "checked before use"],
  ["AWS Lambda", "processing"],
  ["DynamoDB", "storage"],
  ["AWS AppSync", "GraphQL API"],
  ["Frontend", "exam screens"],
];

export function KnowtPaths() {
  const [view, pick] = useState(0);
  return (
    <figure className="paths">
      <div className="paths-pick" role="group" aria-label="Architecture view">
        {VIEWS.map((name, i) => (
          <button key={name} type="button" aria-pressed={view === i} onClick={() => pick(i)}>
            {name}
          </button>
        ))}
      </div>
      {view === 0 ? (
        <div className="merge">
          <div>
            <h4>Before</h4>
            <ul>
              <li>AP frontend</li>
              <li>SAT frontend</li>
            </ul>
          </div>
          <div className="shared">
            <h4>After</h4>
            <p>
              <b>One React and TypeScript package</b>
              22 screens, 20 reusable components
            </p>
          </div>
          <div>
            <h4>Configured per exam</h4>
            <ul>
              <li>AP</li>
              <li>SAT</li>
              <li>CPA</li>
              <li>Later exams</li>
            </ul>
          </div>
        </div>
      ) : (
        <ol className="flow">
          {PIPELINE.map(([name, what]) => (
            <li key={name}>
              <b>{name}</b>
              <span>{what}</span>
            </li>
          ))}
        </ol>
      )}
      <figcaption>A conceptual sketch of how the pieces relate, not Knowt’s actual architecture.</figcaption>
    </figure>
  );
}
