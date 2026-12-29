export type Role = {
  id: string;
  company: string;
  /** short name under its thumper */
  mark: string;
  logo: string;
  role: string;
  dates: string;
  location?: string;
  /** the problem, in a sentence */
  summary: string;
  points: string[];
  stack?: string[];
  links?: { label: string; href: string }[];
};

/** Most recent first. */
export const roles: Role[] = [
  {
    id: "blockhouse",
    company: "Blockhouse Capital",
    mark: "Blockhouse",
    logo: "/logos/blockhouse.jpg",
    role: "AI Model Evaluation Analyst",
    dates: "Sep – Nov 2026",
    location: "Remote",
    summary: "Finding out where AI agents go wrong on the accounting work a small business actually does.",
    points: [
      "Evaluated 40+ AI agent deployments a week, using test cases derived from small-business accounting workflows.",
      "Traced failures across financial tools to ambiguous instructions, incorrect tool calls and model reasoning errors.",
    ],
  },
  {
    id: "knowt",
    company: "Knowt",
    mark: "Knowt",
    logo: "/logos/knowt.jpg",
    role: "Software Engineering Intern",
    dates: "May – Aug 2026",
    location: "New York, NY",
    summary: "AP and SAT practice needed one frontend that could take new exam formats, and a pipeline to prepare the questions behind it.",
    points: [
      "Led the migration of AP and SAT exam interfaces to a shared React and Next.js frontend.",
      "Built a serverless exam processing pipeline with AWS Lambda and DynamoDB for a platform serving over one million AP students.",
      "Integrated GraphQL APIs through AWS AppSync.",
      "Developed reusable components for multiple-choice drills, free-response practice and 98-question SAT mock exams.",
    ],
    stack: ["React", "Next.js", "AWS Lambda", "DynamoDB", "AWS AppSync", "GraphQL"],
    links: [
      { label: "Knowt AP exams", href: "https://knowt.com/exams/AP" },
      { label: "Knowt SAT exams", href: "https://knowt.com/exams/SAT" },
    ],
  },
  {
    id: "blueprint",
    company: "Rutgers Blueprint",
    mark: "Blueprint",
    logo: "/logos/blueprint.jpg",
    role: "UI/UX Design Fellow",
    dates: "Oct 2026 – present",
    summary: "A campus design fellowship, spent on how people find things on Pinterest.",
    points: [
      "Analyzed more than 50 survey responses to identify user experience opportunities.",
      "Designed Pinterest feature wireframes in Figma.",
    ],
  },
];
export const school = "Rutgers University–New Brunswick";
export const degree =
  "B.S. in Computer Science and Finance · Expected May 2028";
export const favorites = [
  ["Films", "Good Will Hunting"],
  ["Christopher Nolan", "Memento, The Prestige, Interstellar"],
  ["Series and universes", "Dune, Star Wars, Marvel, DC"],
];
export const expertise = [
  [
    "Computer vision",
    "RouteVision",
    "Detection, multi-object tracking and field calibration with YOLO, OpenCV and PyTorch.",
  ],
  [
    "Financial software",
    "MarginGuard",
    "Exact verification of billing code, reproducible counterexamples and a benchmark for language model repair.",
  ],
  [
    "Consumer products",
    "Listed",
    "Pairwise ranking, social graphs and serverless APIs built with TypeScript and AWS.",
  ],
  [
    "Native apps",
    "Flowstate",
    "SwiftUI, local persistence with SwiftData and camera permission handling on macOS.",
  ],
];
