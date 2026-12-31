// A port of Listed's on-device engine (CatalogIndex.swift and RecommendationRanker),
// with the same tuning values. Keywords and friend tie-breaks are left out.

export type Title = { id: string; title: string; genres: string[]; synopsis: string };

const FILLER = new Set(
  `a about after again against all also although always among an and another any are around as at away back be because been
before begin behind being between both but by can come could day did do does down during each every face few film find
first follow for force from get give go had has have he her here him his how however if in into is it its itself just
keep know last life like make man many more most movie much must named new no nobody not now of off on once one only or
other our out over own people record season series set she show so some soon still story such take tell than that the
their them then there these they this those three through time to together too try turn two until up us very was way we
were what when where which while who whom whose why will with within without woman world would year yet you young your`.split(/\s+/),
);

const fold = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
const words = (s: string) =>
  fold(s)
    .replace(/’/g, "'")
    .split(/[^\p{L}\p{N}']+/u)
    .filter(Boolean)
    .map((w) => (w.endsWith("'s") ? w.slice(0, -2) : w).replace(/'/g, ""));

function singular(w: string) {
  if (w.length <= 3 || !w.endsWith("s") || /(ss|us|is)$/.test(w)) return w;
  return w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.slice(0, -1);
}

function terms(text: string, title: string) {
  const all = words(text);
  const name = words(title);
  for (let i = 0; name.length && i + name.length <= all.length; )
    if (name.every((w, j) => all[i + j] === w)) all.splice(i, name.length);
    else i++;
  return all
    .filter((w) => !FILLER.has(w))
    .map(singular)
    .filter((w) => w.length > 2 && !FILLER.has(w));
}

const genresOf = (names: string[]) => [
  ...new Set(
    names
      .flatMap((n) => fold(n).split("&"))
      .map((g) => g.trim())
      .filter((g) => g && g !== "tv movie")
      .map((g) => (g === "sci-fi" || g === "scifi" ? "science fiction" : g)),
  ),
];

type Vector = Map<string, number>;

/** L2-normalized, sublinear TF, smoothed IDF: ln((1+n)/(1+df)) + 1. */
function vectors(docs: string[][], maximumShare: number): Vector[] {
  const counts = docs.map((d) => d.reduce((m, t) => m.set(t, (m.get(t) ?? 0) + 1), new Map<string, number>()));
  const df = new Map<string, number>();
  for (const d of counts) for (const t of d.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const n = docs.length;
  return counts.map((d) => {
    const v: Vector = new Map();
    for (const [t, c] of d)
      if (df.get(t)! <= maximumShare * n) v.set(t, (1 + Math.log(c)) * (Math.log((1 + n) / (1 + df.get(t)!)) + 1));
    const length = Math.hypot(...v.values());
    for (const [t, w] of v) v.set(t, w / length);
    return v;
  });
}

export type Similarity = { value: number; text: number; shared: [string, number][] };

export function index(catalog: Title[]) {
  const text = vectors(catalog.map((t) => terms(t.synopsis, t.title)), catalog.length >= 10 ? 0.5 : 1);
  const genre = vectors(catalog.map((t) => genresOf(t.genres)), 1);
  const cache = new Map<string, Similarity>();
  return (a: number, b: number): Similarity => {
    const key = a + "-" + b;
    let found = cache.get(key);
    if (!found) {
      const shared: [string, number][] = [];
      for (const [t, w] of text[a]) if (text[b].has(t)) shared.push([t, w * text[b].get(t)!]);
      let g = 0;
      for (const [t, w] of genre[a]) g += w * (genre[b].get(t) ?? 0);
      const t = shared.reduce((s, [, w]) => s + w, 0);
      found = { value: Math.min(1, 0.75 * t + 0.25 * g), text: t, shared: shared.sort((x, y) => y[1] - x[1]) };
      cache.set(key, found);
    }
    return found;
  };
}

/** Two titles are related only with two shared terms: one word is usually chance. */
const convincing = (s: Similarity) => s.shared.length >= 2 && s.text >= 0.06;

export type Evidence = { seed: number; similarity: Similarity; contribution: number };
export type Pick = { at: number; score: number; evidence: Evidence[] };

/** Strongest liked match, plus a share of the next two, minus a share of the strongest disliked one. */
export function recommend(
  similarity: ReturnType<typeof index>,
  count: number,
  liked: number[],
  disliked: number[],
  limit = 4,
): Pick[] {
  const excluded = new Set([...liked, ...disliked]);
  const found: Pick[] = [];
  for (let i = 0; i < count; i++) {
    if (excluded.has(i)) continue;
    const matches = (seeds: number[]) =>
      seeds
        .map((seed) => ({ seed, similarity: similarity(seed, i) }))
        .filter((m) => convincing(m.similarity))
        .sort((a, b) => b.similarity.value - a.similarity.value);
    const [first, ...rest] = matches(liked);
    if (!first) continue;
    const evidence: Evidence[] = [
      { ...first, contribution: first.similarity.value },
      ...rest.slice(0, 2).map((m) => ({ ...m, contribution: m.similarity.value * 0.25 })),
    ];
    const against = matches(disliked)[0];
    if (against) evidence.push({ ...against, contribution: -against.similarity.value * 0.6 });
    const score = evidence.reduce((s, e) => s + e.contribution, 0);
    if (score > 0) found.push({ at: i, score, evidence });
  }
  found.sort((a, b) => b.score - a.score || a.at - b.at);
  // Near-duplicates of a higher pick move down.
  const placed: Pick[] = [];
  const closest = new Map<number, number>();
  while (found.length && placed.length < limit) {
    const value = (p: Pick) => p.score * (1 - 0.6 * (closest.get(p.at) ?? 0));
    let best = 0;
    for (let i = 1; i < found.length; i++) if (value(found[i]) > value(found[best])) best = i;
    const [next] = found.splice(best, 1);
    placed.push(next);
    for (const p of found) closest.set(p.at, Math.max(closest.get(p.at) ?? 0, similarity(next.at, p.at).value));
  }
  return placed;
}
