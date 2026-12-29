export type Entry = {
  /** Dataset, Report, Benchmark, Repository, Documentation; later: Pull request, Paper, Article */
  kind: string;
  title: string;
  note: string;
  href: string;
};

const MG = "https://github.com/ayanpandoh/MarginGuard";

/** Only things that are public today. */
export const research: Entry[] = [
  { kind: "Dataset", title: "MarginBench", note: "6,712 Python billing functions, faulty and correct, across 992 synthetic contracts. MIT licensed, with labels checked three ways.", href: "https://huggingface.co/datasets/apandoh2/MarginBench" },
  { kind: "Report", title: "Counterexamples as repair feedback", note: "The LLM repair study: method, results by fault type and where the effect disappears. Not peer reviewed.", href: MG + "/blob/main/docs/REPORT.md" },
  { kind: "Benchmark", title: "Verification benchmarks", note: "How the verifier was tested against brute-force pricing on 20,000 programs, and how to rerun it.", href: MG + "/blob/main/docs/BENCHMARKS.md" },
  { kind: "Repository", title: "MarginGuard", note: "The verifier, command line tool, GitHub Action, API and the scripts behind every number above.", href: MG },
  { kind: "Repository", title: "RouteVision", note: "The video pipeline, tracker comparison and route classifier.", href: "https://github.com/ayanpandoh/RouteVision" },
  { kind: "Documentation", title: "RouteVision tracking validation", note: "What changed in the tracker, what was measured and what the measurements can’t show.", href: "https://github.com/ayanpandoh/RouteVision/blob/main/docs/TRACKING_VALIDATION.md" },
];
