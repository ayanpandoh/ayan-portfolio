"use client";
import { useState } from "react";

// Each flow is taken from the app (Stores/) and the Lambdas (infra/lambda).
const NODES = {
  phone: ["iPhone", "SwiftUI app"],
  cognito: ["Cognito", "Sign in, tokens"],
  api: ["API Gateway", "Checks every token"],
  lambda: ["Lambda", "One function per route"],
  data: ["DynamoDB", "8 on-demand tables"],
  files: ["S3", "Profile photos"],
  tmdb: ["TMDB", "Titles and posters"],
} as const;
type Node = keyof typeof NODES;

const FLOWS: { name: string; lit: Node[]; steps: string[]; why: string }[] = [
  {
    name: "Save a ranking",
    lit: ["phone", "api", "lambda", "data"],
    steps: [
      "The phone writes the change to disk first, with the version of the library it started from.",
      "PUT /app-state names the revision it is replacing.",
      "A conditional write rejects a stale revision with 409.",
      "The app merges its changes into the newer library and sends again.",
    ],
    why: "Two devices editing at once can’t silently overwrite each other.",
  },
  {
    name: "Log while offline",
    lit: ["phone", "api", "lambda", "data"],
    steps: [
      "The entry gets an id on the device and waits in an outbox.",
      "It is sent again on launch, on reconnect and with the next entry.",
      "One transaction writes the entry, its activity, the profile counters and a marker row.",
      "A repeat of the same id finds the marker and changes nothing.",
    ],
    why: "A retry after a lost response can’t create a duplicate.",
  },
  {
    name: "Open the feed",
    lit: ["phone", "cognito", "api", "lambda", "data"],
    steps: [
      "The request carries a Cognito token; the account comes from the token, never the request body.",
      "Lambda reads who you follow and queries each of those activity partitions.",
      "Results are merged by time.",
      "Visibility and blocks are checked by one shared module, after the data is read.",
    ],
    why: "Unfollowing, blocking or going private takes effect on the next request.",
  },
  {
    name: "Pick a film together",
    lit: ["phone", "tmdb", "api", "lambda", "data"],
    steps: [
      "Each phone sends films it would suggest.",
      "The server builds one shared deck, leaving out anything either person has watched.",
      "Votes are stored as they arrive.",
      "Only films both people chose are ever sent back.",
    ],
    why: "Your friend’s private history and votes never reach your phone. Built and tested; switched off in production.",
  },
  {
    name: "Delete an account",
    lit: ["phone", "api", "lambda", "data", "files", "cognito"],
    steps: [
      "A deleted marker is written first, so every other route starts refusing the account.",
      "Rows are removed across all eight tables, including what other people hold because of them.",
      "A second pass catches writes that were already in flight.",
      "The sign-in is removed last, and an interrupted run can be resumed.",
    ],
    why: "Deletion stays correct even when it is cut off halfway.",
  },
];

export function Architecture() {
  const [at, setAt] = useState(0);
  const flow = FLOWS[at];
  const node = (id: Node) => (
    <div className="ar-node" data-lit={flow.lit.includes(id) || undefined}>
      <b>{NODES[id][0]}</b>
      <span>{NODES[id][1]}</span>
    </div>
  );
  return (
    <div className="ar">
      <div className="ar-tabs" role="group" aria-label="Choose a request to follow">
        {FLOWS.map((f, i) => (
          <button key={f.name} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {f.name}
          </button>
        ))}
      </div>
      <div className="ar-map" key={at}>
        <div className="ar-line">
          {node("phone")}
          <i data-lit={flow.lit.includes("api") || undefined} />
          {node("api")}
          <i data-lit={flow.lit.includes("lambda") || undefined} />
          {node("lambda")}
          <i data-lit={flow.lit.includes("data") || undefined} />
          {node("data")}
        </div>
        <div className="ar-side">
          {node("tmdb")}
          {node("cognito")}
          <span />
          {node("files")}
        </div>
      </div>
      <ol className="ar-steps" aria-live="polite">
        {flow.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="ar-why">{flow.why}</p>
    </div>
  );
}
