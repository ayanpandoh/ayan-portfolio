import type { Work } from "@/lib/brand";
import { Showcase } from "../showcase/Showcase";
import { FlowstateStudy } from "./FlowstateStudy";
import { ListedStudy } from "./ListedStudy";
import { MarginStudy } from "./MarginStudy";
import { RouteStudy } from "./RouteStudy";

const GITHUB = "https://github.com/ayanpandoh/";

const MORE: Record<Work["slug"], { problem: string; stack: string; links: [string, string][] }> = {
  marginguard: {
    problem:
      "A pricing contract and the code that bills it can disagree at a single quantity, and tests usually step right over it. MarginGuard checks the code against the contract at every quantity and hands back the exact wrong invoice.",
    stack: "Python, Z3, FastAPI, Next.js, pytest, GitHub Actions",
    links: [
      ["Live demo", "https://marginguard-seven.vercel.app"],
      ["GitHub", GITHUB + "MarginGuard"],
      ["Hugging Face", "https://huggingface.co/datasets/apandoh2/MarginBench"],
      ["Research methodology", GITHUB + "MarginGuard/blob/main/docs/REPORT.md"],
    ],
  },
  routevision: {
    problem:
      "Game film shows how a receiver gets open, but none of it is data. RouteVision finds the players, follows them from frame to frame and places them on the field, so a route can be measured and named.",
    stack: "Python, PyTorch, YOLO11, BoT-SORT, OpenCV, FastAPI, React",
    links: [
      ["routevision.dev", "https://routevision.dev"],
      ["GitHub", GITHUB + "RouteVision"],
      ["Tracking validation", GITHUB + "RouteVision/blob/main/docs/TRACKING_VALIDATION.md"],
      ["Case study", "/work/routevision"],
    ],
  },
  listed: {
    problem:
      "I can tell you which of two movies I’d rather watch again far more easily than whether one is a 7 or an 8. Listed builds your ranking from that easier question, then uses friends’ lists to find what to watch next. It’s my passion project, and I’m working on it for the long term.",
    stack: "SwiftUI, TypeScript, AWS CDK, Lambda, DynamoDB, Cognito, API Gateway",
    links: [["How it works", "/work/listed"]],
  },
  flowstate: {
    problem:
      "A study timer knows how long you sat down for. It doesn’t know when you picked up your phone. Flowstate is a Mac study timer, and an experiment in whether a camera can tell the difference without recording anything.",
    stack: "Swift, SwiftUI, SwiftData, AVFoundation, AppKit",
    links: [["The design", "/work/flowstate"]],
  },
};

export function Project({ work }: { work: Work }) {
  const { slug, name } = work;
  const { problem, stack, links } = MORE[slug];
  const Study = { marginguard: MarginStudy, routevision: RouteStudy, listed: ListedStudy, flowstate: FlowstateStudy }[slug];
  return (
    <article className="project" id={slug}>
      <div className="project-head">
        <h3>{name}</h3>
        <p>{problem}</p>
      </div>
      <p className="project-links">
        {links.map(([label, href]) => (
          <a key={href} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
            {label} {href.startsWith("http") ? "↗" : "→"}
          </a>
        ))}
      </p>
      <Showcase slug={slug} />
      <Study />
      <p className="project-stack">Built with {stack}</p>
    </article>
  );
}
