export type Role = {
  company: string;
  logo: string;
  role: string;
  dates: string;
  points: string[];
  location?: string;
  summary?: string;
  stack?: string[];
  stats?: { value: number; suffix?: string; label: string }[];
  links?: { label: string; href: string }[];
  /** ordered from the interface down to storage */
  layers?: { name: string; does: string }[];
};

export const roles: Role[] = [
  {
    company: "Knowt",
    logo: "/logos/knowt.jpg",
    role: "Software Engineering Intern",
    location: "New York, NY",
    dates: "May 2026 – Aug 2026",
    summary:
      "Built the infrastructure behind Knowt's standardized exam preparation platform, enabling scalable content delivery and a unified experience across AP and SAT exams.",
    points: [
      "Engineered a serverless exam processing pipeline using AWS Lambda, GraphQL and DynamoDB, powering AP and SAT preparation for a platform serving 1M+ AP students.",
      "Led the unification of 2 exam platforms into a shared React and Next.js frontend, enabling component reuse and accelerating the development of new exam experiences.",
      "Developed reusable assessment components supporting 3 practice modes across multiple-choice questions, free-response exercises and full-length mock exams, including 98-question digital SAT simulations.",
    ],
    stack: ["React", "Next.js", "AWS Lambda", "AWS AppSync", "GraphQL", "DynamoDB", "AWS"],
    stats: [
      { value: 1, suffix: "M+", label: "AP students on Knowt" },
      { value: 2, label: "exam platforms unified" },
      { value: 3, label: "practice modes" },
      { value: 98, label: "questions per SAT mock" },
    ],
    links: [
      { label: "AP Exam Hub", href: "https://knowt.com/exams/AP" },
      { label: "SAT Exam Hub", href: "https://knowt.com/exams/SAT" },
      { label: "knowt.com", href: "https://knowt.com" },
    ],
    layers: [
      { name: "React and Next.js", does: "One shared frontend for AP and SAT, built from reusable assessment components." },
      { name: "GraphQL on AppSync", does: "The API between the exam interface and the services behind it." },
      { name: "AWS Lambda", does: "Serverless compute that runs the exam processing pipeline." },
      { name: "DynamoDB", does: "The database the pipeline is built on." },
    ],
  },
  {
    company: "Blockhouse Capital",
    logo: "/logos/blockhouse.jpg",
    role: "AI Model Evaluation Analyst",
    dates: "Sep – Nov 2026",
    points: [
      "Turned small-business accounting tasks into workflows with outcomes that can be checked.",
      "Across 40+ agent deployments a week, traced failures to the instructions, the tools or the model’s reasoning.",
    ],
  },
  {
    company: "Rutgers Blueprint",
    logo: "/logos/blueprint.jpg",
    role: "UI/UX Design Fellow",
    dates: "Oct 2026 – present",
    points: [
      "Analyzed 50+ survey responses about Pinterest and compared other discovery tools.",
      "Turned the patterns into wireframes and Figma prototypes for finding content.",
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
    "Typed pricing rules, symbolic verification with Z3 and reproducible counterexamples.",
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
