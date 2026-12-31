"use client";
import { useState } from "react";

type Place = "marginguard" | "routevision" | "listed" | "flowstate" | "knowt" | "blockhouse" | "blueprint";

/** Where each place sits in the little constellation. */
const PLACES: Record<Place, { name: string; at: [number, number] }> = {
  knowt: { name: "Knowt", at: [44, 26] },
  blockhouse: { name: "Blockhouse", at: [128, 14] },
  blueprint: { name: "Blueprint", at: [216, 34] },
  marginguard: { name: "MarginGuard", at: [176, 82] },
  routevision: { name: "RouteVision", at: [236, 126] },
  listed: { name: "Listed", at: [70, 96] },
  flowstate: { name: "Flowstate", at: [134, 138] },
};

type Skill = { name: string; uses?: Partial<Record<Place, string>> };

const GROUPS: [string, Skill[]][] = [
  [
    "Languages",
    [
      {
        name: "Python",
        uses: {
          marginguard: "The verifier, command line tool, API and benchmark scripts.",
          routevision: "The video pipeline, route models and API.",
        },
      },
      {
        name: "TypeScript",
        uses: {
          knowt: "A shared package of 22 screens and 20 reusable components.",
          listed: "The Lambda handlers and the CDK infrastructure.",
          marginguard: "The web app around the verifier.",
          routevision: "The React front end.",
        },
      },
      {
        name: "Swift",
        uses: { listed: "The iOS app.", flowstate: "The whole Mac app." },
      },
      {
        name: "SQL",
        uses: {
          routevision: "Postgres tables that track video processing jobs.",
          marginguard: "SQLite storage behind the verification service.",
        },
      },
      { name: "C" },
      { name: "C++" },
      { name: "Java" },
      { name: "JavaScript" },
      { name: "HTML/CSS" },
    ],
  ],
  [
    "Frontend and mobile",
    [
      {
        name: "React",
        uses: {
          knowt: "The shared screens for AP, SAT and CPA exam practice.",
          marginguard: "The web app that runs a check and shows the counterexample.",
          routevision: "The interface for uploading and reviewing plays.",
        },
      },
      {
        name: "Next.js",
        uses: {
          marginguard: "The live demo.",
        },
      },
      {
        name: "SwiftUI",
        uses: { listed: "Logging, head-to-head ranking and the friends feed.", flowstate: "Timer, history and camera screens." },
      },
      { name: "Tailwind CSS", uses: { marginguard: "Styling for the web app.", routevision: "Styling for the front end." } },
    ],
  ],
  [
    "Backend and APIs",
    [
      { name: "FastAPI", uses: { marginguard: "The verification API.", routevision: "Upload and analysis endpoints." } },
      { name: "Node.js", uses: { listed: "The runtime for one Lambda per API route." } },
      { name: "GraphQL", uses: { knowt: "The exam interface retrieves questions through a GraphQL API." } },
      { name: "AppSync", uses: { knowt: "Served that GraphQL API between the interface and DynamoDB." } },
      { name: "API Gateway", uses: { listed: "50 routes, with Cognito tokens checked at the gateway." } },
    ],
  ],
  [
    "Cloud and databases",
    [
      {
        name: "AWS Lambda",
        uses: { knowt: "Processed the generated exam questions.", listed: "The backend for every API route." },
      },
      {
        name: "DynamoDB",
        uses: { knowt: "Stores the questions the exam interface reads.", listed: "8 tables, with a feed that avoids full scans." },
      },
      { name: "Cognito", uses: { listed: "Sign in and request authorization." } },
      { name: "AWS CDK", uses: { listed: "All of the infrastructure, defined in code." } },
      { name: "PostgreSQL", uses: { routevision: "Job records, through Supabase." } },
      { name: "MySQL" },
    ],
  ],
  [
    "Machine learning and computer vision",
    [
      {
        name: "PyTorch",
        uses: { routevision: "The GRU route classifier and the detector.", marginguard: "Running the 3B model in the repair study." },
      },
      { name: "YOLO11", uses: { routevision: "A football fine-tuned detector for players in each frame." } },
      { name: "BoT-SORT", uses: { routevision: "Tracking with camera motion compensation." } },
      { name: "OpenCV", uses: { routevision: "Optical flow, homography and video handling." } },
      { name: "NumPy and Pandas", uses: { routevision: "Turning tracking coordinates into route features." } },
      { name: "AVFoundation", uses: { flowstate: "The camera session for the phone visibility experiment." } },
      {
        name: "LLM evaluation",
        uses: {
          marginguard: "Comparing kinds of feedback on 327 faulty programs.",
          blockhouse: "Evaluating 40+ agent deployments a week against accounting tasks.",
        },
      },
    ],
  ],
  [
    "Testing and verification",
    [
      { name: "Z3", uses: { marginguard: "Fallback and cross-check for my own decision procedure." } },
      { name: "pytest", uses: { marginguard: "The test suite, and the regression tests it exports.", routevision: "Pipeline and API tests." } },
      { name: "Hypothesis", uses: { marginguard: "Property tests of the verifier on generated contracts." } },
      { name: "Test case design", uses: { blockhouse: "Cases drawn from small-business accounting work, used to trace agent failures." } },
    ],
  ],
  [
    "Developer tools",
    [
      {
        name: "Git and GitHub",
        uses: { marginguard: "Public repository with its history.", routevision: "Public repository.", listed: "Version control.", flowstate: "Version control." },
      },
      { name: "GitHub Actions", uses: { marginguard: "CI, and an action that checks billing code in a pull request." } },
      { name: "Figma", uses: { blueprint: "The seven myCloset screens." } },
    ],
  ],
];

const SKILLS = GROUPS.flatMap(([, skills]) => skills);
const href = (p: Place) => "#" + p;

export function Atlas() {
  const [name, setName] = useState("Python");
  const skill = SKILLS.find((s) => s.name === name)!;
  const uses = Object.entries(skill.uses ?? {}) as [Place, string][];
  const lit = new Set(uses.map(([p]) => p));

  return (
    <div className="atlas">
      <p>Choose a technology to see where I’ve used it.</p>
      <div className="atlas-body">
        <div>
          {GROUPS.map(([group, skills]) => (
            <div key={group} className="atlas-group">
              <h3>{group}</h3>
              <div role="group" aria-label={group}>
                {skills.map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    aria-pressed={s.name === name}
                    data-bare={s.uses ? undefined : true}
                    onClick={() => setName(s.name)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside className="sighting">
          <svg viewBox="0 0 290 158" aria-hidden>
            {uses.map(([p], i) =>
              uses.slice(i + 1).map(([q]) => (
                <line key={p + q} x1={PLACES[p].at[0]} y1={PLACES[p].at[1]} x2={PLACES[q].at[0]} y2={PLACES[q].at[1]} />
              )),
            )}
            {(Object.keys(PLACES) as Place[]).map((p) => {
              const [x, y] = PLACES[p].at;
              return (
                <g key={p} data-lit={lit.has(p) || undefined}>
                  <circle cx={x} cy={y} r={lit.has(p) ? 4.5 : 2} />
                  <text x={x} y={y + 16}>
                    {PLACES[p].name}
                  </text>
                </g>
              );
            })}
          </svg>
          <div aria-live="polite">
            <h3>{name}</h3>
            {uses.length === 0 ? (
              <p>On my resume. None of the work on this page is built on it.</p>
            ) : (
              <ul>
                {uses.map(([p, what]) => (
                  <li key={p}>
                    <a href={href(p)}>{PLACES[p].name}</a> {what}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
