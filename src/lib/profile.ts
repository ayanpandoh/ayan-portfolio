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
  summary?: string;
  /** headline numbers, each with what it counts */
  proof?: [string, string][];
  points: string[];
  stack?: string[];
  links?: { label: string; href: string }[];
};

/** Oldest first, the order the page tells them in. */
export const roles: Role[] = [
  {
    id: "knowt",
    company: "Knowt",
    mark: "Knowt",
    logo: "/logos/knowt.jpg",
    role: "Software Engineering Intern",
    dates: "May – Aug 2026",
    location: "New York, NY",
    proof: [
      ["22", "shared screens"],
      ["20", "reusable components"],
      ["7", "exam families"],
      ["30-day", "CPA launch"],
    ],
    points: [
      "Led the migration of separate AP and SAT frontends to a shared React and TypeScript package containing 22 screens and 20 reusable components, enabling teams to configure new exam platforms without maintaining separate codebases.",
      "Shipped a study platform for six CPA exams in approximately 30 days by reusing the shared frontend architecture.",
      "Built an AI pipeline that generated and validated 5,000+ questions for seven exam families, including 32 CTE courses and six CPA exams.",
      "Processed exam questions through AWS Lambda and served them from DynamoDB through a GraphQL API on AWS AppSync.",
    ],
    stack: ["React", "TypeScript", "AWS Lambda", "DynamoDB", "AWS AppSync", "GraphQL"],
    links: [
      { label: "Knowt AP exams", href: "https://knowt.com/exams/AP" },
      { label: "Knowt SAT exams", href: "https://knowt.com/exams/SAT" },
    ],
  },
  {
    id: "blockhouse",
    company: "Blockhouse Capital",
    mark: "Blockhouse",
    logo: "/logos/blockhouse.jpg",
    role: "AI Model Evaluation Analyst",
    dates: "Sep – Nov 2026",
    location: "Remote",
    summary:
      "I evaluated how reliably AI agents completed accounting workflows across multiple financial tools and investigated why they failed.",
    points: [
      "Evaluated 40+ agent deployments a week.",
      "Wrote test cases from small-business accounting workflows, each with defined inputs, rules and expected outcomes.",
      "Traced failures to ambiguous instructions, incorrect tool calls and reasoning errors.",
    ],
  },
  {
    id: "blueprint",
    company: "Rutgers Blueprint",
    mark: "Blueprint",
    logo: "/logos/blueprint.jpg",
    role: "UI/UX Design Fellow",
    dates: "Oct – Dec 2026",
    summary:
      "People save hundreds of outfits on Pinterest but still struggle to decide what to wear. I designed myCloset to connect the inspiration people save with the clothes they already own.",
    points: [
      "Analyzed 50+ survey responses and conducted competitive research to identify gaps in fashion discovery and outfit planning.",
      "Designed seven high-fidelity Figma screens spanning digital wardrobe management, personalized outfit inspiration and contextual clothing search.",
      "Developed interaction flows connecting wardrobe uploads, saved outfits, natural-language searches and shoppable outfit breakdowns.",
    ],
  },
];
export const school = "Rutgers University–New Brunswick";
export const degree =
  "B.S. in Computer Science and Finance · Expected May 2028";
export const gpa = "3.8/4.0";
export const coursework =
  "Data Structures, Computer Architecture, Discrete Structures I and II, Linear Algebra, Statistics";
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
    "A native iOS app with pairwise ranking, on-device recommendations and a serverless AWS backend.",
  ],
  [
    "Native apps",
    "Flowstate",
    "SwiftUI, local persistence with SwiftData and camera permission handling on macOS.",
  ],
];
