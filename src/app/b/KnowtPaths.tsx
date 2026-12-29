"use client";
import { useState } from "react";

const PATHS = [
  {
    key: "prepare",
    name: "Preparing questions",
    nodes: ["AI generation and validation", "AWS Lambda processing"],
    does: "Questions are generated and validated by an AI pipeline, processed in AWS Lambda and stored in DynamoDB.",
  },
  {
    key: "serve",
    name: "Serving an exam",
    nodes: ["Shared React and TypeScript screens", "GraphQL API on AppSync"],
    does: "The shared exam screens ask a GraphQL API on AppSync for questions, which it reads from DynamoDB.",
  },
] as const;

export function KnowtPaths() {
  const [open, pick] = useState(1);
  return (
    <figure className="paths">
      <div className="paths-pick" role="group" aria-label="Choose a path through the system">
        {PATHS.map((p, i) => (
          <button key={p.key} type="button" aria-pressed={open === i} onClick={() => pick(i)}>
            {p.name}
          </button>
        ))}
      </div>
      <div className="paths-map">
        {PATHS.map((p, i) => (
          <ol key={p.key} data-on={open === i || undefined} aria-label={p.name}>
            {p.nodes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ol>
        ))}
        <p className="store">DynamoDB</p>
      </div>
      <p className="paths-does" aria-live="polite">
        {PATHS[open].does}
      </p>
      <figcaption>A conceptual sketch of how the pieces relate, not Knowt’s actual architecture.</figcaption>
    </figure>
  );
}
