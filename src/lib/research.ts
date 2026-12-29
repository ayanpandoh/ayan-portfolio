export type Entry = {
  title: string;
  /** Who stands behind it: released by me, peer reviewed, merged upstream */
  status: string;
  note: string;
  links: [label: string, href: string][];
};

const MG = "https://github.com/ayanpandoh/MarginGuard";
const RV = "https://github.com/ayanpandoh/RouteVision";

/** One entry per piece of work, not per link. Only things that are public today. */
export const research: Entry[] = [
  {
    title: "MarginBench",
    status: "Public dataset, MIT licensed",
    note: "6,712 Python billing functions, faulty and correct, across 992 synthetic contracts, with labels checked three ways.",
    links: [
      ["Dataset", "https://huggingface.co/datasets/apandoh2/MarginBench"],
      ["Verifier benchmarks", MG + "/blob/main/docs/BENCHMARKS.md"],
    ],
  },
  {
    title: "MarginGuard repair study",
    status: "Self-published, not peer reviewed",
    note: "Do counterexamples help an LLM fix billing code? Compared with boundary tests, example tests and self-review, by fault type, including where the effect disappears.",
    links: [
      ["Report", MG + "/blob/main/docs/REPORT.md"],
      ["Code and scripts", MG],
    ],
  },
  {
    title: "RouteVision tracking evaluation",
    status: "Self-published, one clip",
    note: "How tracker settings change fragmentation and continuity, what was measured and what those measurements can’t show.",
    links: [
      ["Write-up", RV + "/blob/main/docs/TRACKING_VALIDATION.md"],
      ["Code", RV],
    ],
  },
];
