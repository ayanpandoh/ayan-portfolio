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
      "Evaluated 40+ AI agent deployments a week on accounting tasks that required multiple financial tools.",
      "Converted small-business accounting workflows into test cases with defined inputs, rules and expected results.",
      "Reviewed agent actions to trace failures to ambiguous instructions, incorrect tool calls and reasoning errors.",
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
    summary: "AP and SAT ran on separate frontends, and every new exam needed screens to show it and questions to fill it.",
    points: [
      "Led the migration of separate AP and SAT frontends to a shared React and TypeScript package with 22 screens and 20 reusable components, so teams could configure new exams without maintaining separate codebases.",
      "Shipped a study platform for 6 CPA exams in about 30 days by reusing the shared screens and components.",
      "Built an AI pipeline to generate and validate 5,000 questions across 7 exam families, including 32 CTE courses.",
      "Processed questions in AWS Lambda and served them from DynamoDB through a GraphQL API on AppSync.",
    ],
    stack: ["React", "TypeScript", "AWS Lambda", "DynamoDB", "AWS AppSync", "GraphQL"],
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
