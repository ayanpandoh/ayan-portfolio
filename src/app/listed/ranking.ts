// A line-for-line port of Listed's RankingSession (Models/Ranking.swift).

export type Ranked = { id: string; score: number };
export type Choice = "new" | "other" | "tie" | "skip";
export type Made = { index: number; choice: Choice };
export type Result = { position: number; score: number; uncertain: boolean };

const half = (n: number) => Math.round(n * 2) / 2;

/** Where the title can still go, and the title it tied with. */
function state(count: number, choices: Made[]) {
  let lo = 0;
  let hi = count;
  for (const { index, choice } of choices) {
    if (choice === "new") hi = index;
    else if (choice === "other") lo = index + 1;
    else if (choice === "tie") return { lo, hi, tie: index };
  }
  return { lo, hi, tie: null };
}

/** Who to compare with next: the closest to the middle that wasn't skipped. */
export function opponent(candidates: Ranked[], choices: Made[]): number | null {
  const { lo, hi, tie } = state(candidates.length, choices);
  if (tie !== null) return null;
  const skipped = new Set(choices.filter((c) => c.choice === "skip").map((c) => c.index));
  const middle = Math.floor((lo + hi) / 2);
  let best: number | null = null;
  for (let i = lo; i < hi; i++)
    if (!skipped.has(i) && (best === null || Math.abs(i - middle) < Math.abs(best - middle))) best = i;
  return best;
}

/** Comparisons left if none is skipped. */
export function remaining(candidates: Ranked[], choices: Made[]): number {
  const { lo, hi, tie } = state(candidates.length, choices);
  return tie !== null || hi <= lo ? 0 : Math.floor(Math.log2(hi - lo)) + 1;
}

function scoreAt(candidates: Ranked[], position: number): number {
  const above = candidates[position - 1]?.score;
  const below = candidates[position]?.score;
  if (above === undefined) return below === undefined ? 7 : Math.min(10, below + 0.5);
  if (below === undefined) return Math.max(0, above - 0.5);
  return Math.min(above, Math.max(below, half((above + below) / 2)));
}

/** null until the place is settled, or if every comparison was skipped. */
export function result(candidates: Ranked[], choices: Made[]): Result | null {
  if (opponent(candidates, choices) !== null) return null;
  const { lo, hi, tie } = state(candidates.length, choices);
  if (tie !== null) return { position: tie + 1, score: candidates[tie].score, uncertain: false };
  if (candidates.length && !choices.some((c) => c.choice !== "skip")) return null;
  const position = Math.floor((lo + hi) / 2);
  return { position, score: scoreAt(candidates, position), uncertain: hi > lo };
}
