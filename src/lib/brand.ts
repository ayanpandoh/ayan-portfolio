export type Work = {
  slug: "routevision" | "marginguard" | "listed" | "flowstate";
  name: string;
  /** inline phrase used in the homepage sentence */
  phrase: string;
  title: string;
  desc: string;
  facts: string[];
  question: string;
  /** label and detail pairs shown under the description */
  details: [string, string][];
  /** says what the demo beside it is */
  caption: string;
  /** the project's own website, used for "read more" when it has one */
  site?: string;
  /** a running app to try, linked beside the written page */
  live?: string;
};

export const brand = {
  name: "Ayan Pandoh",
  role: "Full-stack software engineer",
  line: "Intelligent systems, consumer software and computer vision.",
  email: "ayanpandoh@gmail.com",
  linkedin: "https://www.linkedin.com/in/ayan-pandoh/",
  github: "https://github.com/ayanpandoh",
};

export const works: Work[] = [
  {
    slug: "routevision",
    name: "RouteVision",
    site: "https://routevision.dev",
    phrase: "computer vision that turns football film into spatial data",
    title: "Football film, reconstructed as space.",
    desc: "Turns football game film into player paths, so you can see how a receiver gets open.",
    facts: ["Computer vision", "Multi-object tracking"],
    question: "How do you turn football film into field coordinates?",
    details: [
      ["How it works", "Detects players in each frame, links the detections into tracks and maps them onto the field to estimate separation."],
      ["Built with", "YOLO, OpenCV, PyTorch"],
    ],
    caption: "The interactive play is illustrative, with simulated distances.",
  },
  {
    slug: "marginguard",
    name: "MarginGuard",
    live: "https://marginguard-seven.vercel.app",
    phrase: "pricing logic with mathematical guarantees",
    title: "Billing code, checked at every quantity.",
    desc: "Proves that billing code charges what the contract says, or gives you the exact invoice where it doesn’t.",
    facts: ["Formal verification", "Z3"],
    question: "Can AI-written pricing logic be proven correct?",
    details: [
      ["How it works", "Reads the contract and the billing code as pricing functions, compares them over every quantity and proves a suggested fix before showing it."],
      ["Result", "Found all 7,824 wrong programs and raised no false alarm on 12,176 correct ones, in a test on generated contracts."],
      ["Built with", "Python, Z3, FastAPI, Next.js"],
    ],
    caption: "Example contract. The code is wrong at exactly one quantity.",
  },
  {
    slug: "listed",
    name: "Listed",
    phrase: "a social film and TV app on serverless AWS",
    title: "Rank what you watch. Find what’s next.",
    desc: "A social iOS app that ranks films and TV from head-to-head picks and suggests what to watch next.",
    facts: ["iOS", "AWS"],
    question: "What does a ranking built from head-to-head choices look like?",
    details: [
      ["How it works", "Each pick places one title above another. Scores, recommendations and a friends feed follow from your list."],
      ["Built with", "SwiftUI, TypeScript, AWS Lambda, DynamoDB"],
    ],
    caption: "A demo library with real films.",
  },
  {
    slug: "flowstate",
    name: "Flowstate",
    phrase: "focus tools that sense the room around them",
    title: "Focus that understands the room.",
    desc: "A Mac study timer with session history, designed to notice when you pick up your phone.",
    facts: ["macOS", "Interaction concept"],
    question: "Can your Mac tell when you pick up your phone?",
    details: [
      ["How it works", "You set a goal and run a session. The pickup design pauses it and resumes when the phone goes down."],
      ["Built with", "SwiftUI, SwiftData"],
    ],
    caption: "A concept of the phone pickup design.",
  },
];

export const portfolioOrder = [works[1], works[0], works[2], works[3]];
