"use client";
import { Fragment, useState } from "react";
import { portfolioOrder } from "@/lib/brand";

type Slug = (typeof portfolioOrder)[number]["slug"];
type Skill = { name: string; at: [number, number]; in: Slug[]; note?: string; knowt?: boolean };

const L: Slug = "listed", R: Slug = "routevision", M: Slug = "marginguard", F: Slug = "flowstate";
const ALL = [L, R, M, F];
const NONE = "On my résumé. None of the four projects here is built on it.";

/** Where each project sits on the chart, in percent. */
const HUBS: Record<Slug, [number, number]> = {
  listed: [38, 45],
  routevision: [62, 45],
  marginguard: [62, 63],
  flowstate: [38, 63],
};

const REGIONS: { name: string; at: [number, number]; skills: Skill[] }[] = [
  {
    name: "Languages",
    at: [50, 4],
    skills: [
      { name: "Java", at: [17, 14], in: [], note: NONE },
      { name: "Swift", at: [27, 23], in: [L, F] },
      { name: "TypeScript", at: [38, 14], in: [L, R] },
      { name: "Python", at: [50, 24], in: [R, M] },
      { name: "JavaScript", at: [62, 14], in: [], note: NONE },
      { name: "SQL", at: [73, 23], in: [R, M] },
      { name: "C", at: [83, 14], in: [], note: NONE },
      { name: "C++", at: [92, 23], in: [], note: NONE },
    ],
  },
  {
    name: "Interfaces",
    at: [12, 33],
    skills: [
      { name: "SwiftUI", at: [17, 42], in: [L, F] },
      { name: "React", at: [9, 52], in: [R], knowt: true },
      { name: "Next.js", at: [18, 61], in: [], note: "This portfolio is built with it.", knowt: true },
      { name: "Tailwind CSS", at: [10, 70], in: [R] },
    ],
  },
  {
    name: "Cloud and data",
    at: [13, 79],
    skills: [
      { name: "AWS", at: [25, 80], in: [L], knowt: true },
      { name: "Supabase", at: [36, 76], in: [L, R] },
      { name: "Lambda", at: [20, 89], in: [L], knowt: true },
      { name: "DynamoDB", at: [31, 94], in: [L], knowt: true },
      { name: "GraphQL", at: [41, 95], in: [], knowt: true },
      { name: "AppSync", at: [31, 85], in: [], knowt: true },
      { name: "API Gateway", at: [41, 86], in: [L] },
      { name: "Cognito", at: [10, 94], in: [L] },
    ],
  },
  {
    name: "Vision and verification",
    at: [85, 33],
    skills: [
      { name: "PyTorch", at: [82, 41], in: [R, M] },
      { name: "OpenCV", at: [92, 50], in: [R] },
      { name: "YOLO", at: [80, 57], in: [R] },
      { name: "BoT-SORT", at: [90, 65], in: [R] },
      { name: "Z3", at: [79, 73], in: [M] },
      { name: "Hypothesis", at: [91, 80], in: [M] },
      { name: "LLM evaluation", at: [81, 89], in: [M] },
    ],
  },
  {
    name: "Tools",
    at: [58, 78],
    skills: [
      { name: "Git", at: [53, 87], in: ALL },
      { name: "GitHub", at: [61, 93], in: ALL },
      { name: "Figma", at: [66, 85], in: [], note: "My design fellowship at Rutgers Blueprint runs on it." },
    ],
  },
];

const SKILLS = REGIONS.flatMap((r) => r.skills);
const nameOf = (slug: Slug) => portfolioOrder.find((w) => w.slug === slug)!.name;
const pos = ([x, y]: [number, number]) => ({ left: x + "%", top: y + "%" });

export function Atlas() {
  const [picked, pick] = useState<{ skill: string } | { project: Slug }>({ skill: "Python" });
  const skill = "skill" in picked ? SKILLS.find((s) => s.name === picked.skill)! : null;
  const project = "project" in picked ? picked.project : null;
  const used = project ? SKILLS.filter((s) => s.in.includes(project)) : [];
  const lit = (s: Skill) => (skill ? s === skill : used.includes(s));
  const hubLit = (slug: Slug) => (skill ? skill.in.includes(slug) : slug === project);
  const lines = skill ? skill.in.map((slug) => [skill, slug] as const) : used.map((s) => [s, project!] as const);

  return (
    <div className="atlas">
      <p>Choose a technology to see where I’ve used it, or a project to see what it’s made of.</p>
      <div className="atlas-chart">
        <svg className="atlas-ground" viewBox="0 0 1200 720" preserveAspectRatio="none" aria-hidden>
          <g fill="none" stroke="#91d7e8" strokeOpacity=".16" vectorEffect="non-scaling-stroke">
            {[110, 210, 330, 470].map((r) => (
              <ellipse key={r} cx="600" cy="390" rx={r * 1.25} ry={r * 0.72} />
            ))}
            <path d="M600 20V700M40 390H1160" strokeDasharray="2 9" />
            <path d="M40 610C260 520 340 700 560 640S900 700 1160 560M60 650C280 570 380 730 590 680S940 720 1150 620" />
            <path d="M60 120C240 60 330 160 520 90S900 40 1140 140" />
          </g>
          <g stroke="#e1a54d" strokeOpacity=".5">
            {Array.from({ length: 61 }, (_, i) => (
              <path key={i} d={`M${i * 20} 0v${i % 5 ? 5 : 10}M${i * 20} 720v${i % 5 ? -5 : -10}`} />
            ))}
          </g>
        </svg>
        <svg className="atlas-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          {lines.map(([s, slug]) => (
            <line key={s.name + slug} x1={s.at[0]} y1={s.at[1]} x2={HUBS[slug][0]} y2={HUBS[slug][1]} pathLength="1" />
          ))}
        </svg>
        <div className="atlas-hubs" role="group" aria-label="Projects">
          {portfolioOrder.map((w) => (
            <button
              key={w.slug}
              type="button"
              className="hub"
              style={pos(HUBS[w.slug])}
              aria-pressed={project === w.slug}
              data-lit={hubLit(w.slug) || undefined}
              onClick={() => pick({ project: w.slug })}
            >
              {w.name}
            </button>
          ))}
        </div>
        {REGIONS.map((r) => (
          <div key={r.name} className="region" role="group" aria-label={r.name}>
            <h3 style={pos(r.at)}>{r.name}</h3>
            {r.skills.map((s) => (
              <button
                key={s.name}
                type="button"
                className="star"
                style={pos(s.at)}
                aria-pressed={skill === s}
                data-lit={lit(s) || undefined}
                onClick={() => pick({ skill: s.name })}
              >
                {s.name}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="atlas-read" aria-live="polite">
        {skill ? (
          <>
            <b>{skill.name}.</b>{" "}
            {skill.in.length === 0 ? (
              skill.note
            ) : (
              <>
                Used in{" "}
                {skill.in.map((slug, i) => (
                  <Fragment key={slug}>
                    {i > 0 && (i === skill.in.length - 1 ? " and " : ", ")}
                    <a href={"#" + slug}>{nameOf(slug)}</a>
                  </Fragment>
                ))}
                .
              </>
            )}
            {skill.knowt && (
              <>
                {" "}
                Part of my software engineering internship at <a href="#experience">Knowt</a>.
              </>
            )}
          </>
        ) : (
          <>
            <b>
              <a href={"#" + project}>{nameOf(project!)}</a>.
            </b>{" "}
            {used.map((s) => s.name).join(", ")}.
          </>
        )}
      </p>
    </div>
  );
}
