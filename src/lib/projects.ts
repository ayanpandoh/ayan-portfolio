export type ProjectSlug = "listed" | "routevision" | "marginguard" | "flowstate";

export type Project = {
  slug: ProjectSlug;
  name: string;
  /** one short line, used in the index under the headline */
  descriptor: string;
  title: string;
  body: string;
  tags: string[];
  tone: "dark" | "light";
};

export const projects: Project[] = [
  {
    slug: "listed",
    name: "Listed",
    descriptor: "A film and TV diary with friends",
    title: "A film and TV diary that ranks itself.",
    body: "Log what you watch, rate it, and settle close calls with head-to-head comparisons. Friends' activity sits next to your own, so the next thing you watch comes from someone you trust.",
    tags: ["SwiftUI", "React", "TMDB", "AWS"],
    tone: "dark",
  },
  {
    slug: "routevision",
    name: "RouteVision",
    descriptor: "Football analytics from video",
    title: "Game film, measured in yards.",
    body: "A computer vision pipeline that finds every player in football film, tracks them across frames and places them on the field, so routes and separation can be read straight from video.",
    tags: ["YOLO11", "ByteTrack", "Homography", "FastAPI", "React"],
    tone: "dark",
  },
  {
    slug: "marginguard",
    name: "MarginGuard",
    descriptor: "Verified billing logic for AI",
    title: "Billing logic that proves itself.",
    body: "Compiles a pricing agreement into a typed DSL, checks it against an independent specification with Z3, and hands the model back the counterexample that costs the most money.",
    tags: ["Z3", "Python", "Typed DSL", "FastAPI"],
    tone: "dark",
  },
  {
    slug: "flowstate",
    name: "Flowstate",
    descriptor: "A private focus companion for macOS",
    title: "Focus that stays on your Mac.",
    body: "A native study companion with a real focus timer, session history you control, and an opt-in camera experiment that keeps frames in memory and never uploads them.",
    tags: ["SwiftUI", "SwiftData", "Vision", "Core ML"],
    tone: "light",
  },
];

export const site = {
  name: "Ayan Pandoh",
  email: "ayanpandoh@gmail.com",
  github: "https://github.com/ayanpandoh",
};
