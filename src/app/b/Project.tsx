import type { Work } from "@/lib/brand";
import { Showcase } from "../showcase/Showcase";
import { FlowstateStudy } from "./FlowstateStudy";
import { ListedStudy } from "./ListedStudy";
import { MarginStudy } from "./MarginStudy";
import { Proof } from "./Proof";
import { RouteStudy } from "./RouteStudy";

const GITHUB = "https://github.com/ayanpandoh/";

type Detail = {
  problem: string;
  stack: string;
  links: [string, string][];
  /** what the expandable part holds */
  open: string;
  proof?: [string, string][];
  note?: string;
};

const MORE: Record<Work["slug"], Detail> = {
  marginguard: {
    problem:
      "MarginGuard checks whether billing software charges exactly what a pricing contract specifies. When it finds a discrepancy, it produces the incorrect invoice and generates a regression test.",
    open: "How it works, benchmarks and the repair study",
    proof: [
      ["7,824 / 7,824", "faulty programs caught"],
      ["0", "false positives in 12,176 correct ones"],
      ["476", "faults that boundary tests missed"],
      ["2.9 ms", "median check"],
    ],
    note: "Measured on 20,000 synthetic programs, which is not the same as real billing code.",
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
      "Game film shows how a receiver gets open, but none of it is data. RouteVision finds the players, follows them from frame to frame and estimates where they are on the field. A separate classifier names routes from NFL tracking data.",
    open: "Tracker comparison and route classifier",
    proof: [
      ["10 → 17", "frames in the median track"],
      ["63.1%", "accuracy on 5,309 held-out routes"],
      ["12", "route types"],
    ],
    note: "Tracking was measured on one video clip. The classifier was evaluated separately, on NFL tracking data rather than video. The baseline is ByteTrack with its low-score pass on; with it off, 7.",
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
      "My long-term project: a social app for film and television. Pick between two titles and Listed builds your ranking, scores it, suggests what to watch next and shows what friends thought.",
    open: "Ranking, recommendations and sync",
    proof: [
      ["50", "API routes live on AWS"],
      ["≤10", "picks to place a title among 1,000"],
      ["677", "automated tests passing"],
    ],
    note: "The backend is deployed. The iOS app isn’t on the App Store.",
    stack: "SwiftUI, TypeScript, AWS CDK, Lambda, DynamoDB, Cognito, API Gateway",
    links: [["Try the full demo and see the app", "/work/listed"]],
  },
  flowstate: {
    problem:
      "A study timer knows how long you sat down for. It doesn’t know when you picked up your phone. Flowstate is a Mac study timer, and an experiment in whether a camera can tell the difference without recording anything.",
    open: "Try the pickup concept (simulated, not built yet)",
    stack: "Swift, SwiftUI, SwiftData, AVFoundation, AppKit",
    links: [["The design", "/work/flowstate"]],
  },
};

export function Project({ work }: { work: Work }) {
  const { slug, name } = work;
  const { problem, stack, links, open, proof, note } = MORE[slug];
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
      {proof && <Proof items={proof} note={note} />}
      {slug === "flowstate" ? (
        // The app that exists comes first; the idea that doesn't is opt-in.
        <>
          <Study />
          <p className="project-stack">Built with {stack}</p>
          <details className="deep">
            <summary>{open}</summary>
            <Showcase slug={slug} />
          </details>
        </>
      ) : (
        <>
          <Showcase slug={slug} />
          <p className="project-stack">Built with {stack}</p>
          <details className="deep">
            <summary>{open}</summary>
            <Study />
          </details>
        </>
      )}
    </article>
  );
}
