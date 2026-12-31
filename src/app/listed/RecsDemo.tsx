"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { film, FILMS } from "./films";
import { index, recommend } from "./recs";

const SHELF = [
  "interstellar",
  "dune",
  "the-dark-knight",
  "the-godfather",
  "the-martian",
  "the-prestige",
  "breaking-bad",
  "la-la-land",
];
const ROW = 92;
const at = (id: string) => FILMS.findIndex((f) => f.id === id);

export function RecsDemo() {
  const similarity = useMemo(() => index(FILMS), []);
  const [votes, setVotes] = useState<Record<string, 1 | -1>>({ interstellar: 1, "the-dark-knight": 1 });
  const [open, setOpen] = useState(0);

  const liked = SHELF.filter((id) => votes[id] === 1);
  const disliked = SHELF.filter((id) => votes[id] === -1);
  const seeds = [...liked, ...disliked];
  const picks = recommend(similarity, FILMS.length, liked.map(at), disliked.map(at));
  const why = picks[open] ?? picks[0];
  const height = Math.max(seeds.length, picks.length, 1) * ROW;

  const vote = (id: string, v: 1 | -1) => {
    setVotes(({ [id]: old, ...rest }) => (old === v ? rest : { ...rest, [id]: v }));
    setOpen(0);
  };
  const y = (row: number, rows: number) => (height - rows * ROW) / 2 + row * ROW + ROW / 2;

  return (
    <MotionConfig reducedMotion="user">
      <div className="rc">
        <ul className="rc-shelf" aria-label="Say what you like">
          {SHELF.map((id) => (
            <li key={id} data-vote={votes[id]}>
              <img src={film(id).poster} alt={film(id).title} width={342} height={513} loading="lazy" />
              <div>
                <button type="button" aria-pressed={votes[id] === 1} onClick={() => vote(id, 1)} aria-label={`Liked ${film(id).title}`}>
                  Liked
                </button>
                <button type="button" aria-pressed={votes[id] === -1} onClick={() => vote(id, -1)} aria-label={`Not for me: ${film(id).title}`}>
                  No
                </button>
              </div>
            </li>
          ))}
        </ul>

        {picks.length === 0 ? (
          <p className="rc-none">
            {liked.length ? "Nothing in this catalog is close enough to suggest. The app falls back to what’s trending." : "Mark something as liked to get picks."}
          </p>
        ) : (
          <>
            <div className="rc-flow" style={{ height }}>
              <ul>
                {seeds.map((id, i) => (
                  <motion.li key={id} animate={{ top: y(i, seeds.length) - ROW / 2 }} initial={false} data-vote={votes[id]}>
                    <img src={film(id).poster} alt="" width={50} height={75} />
                    <span>
                      {film(id).title}
                      <small>{votes[id] === 1 ? "You liked it" : "Not for you"}</small>
                    </span>
                  </motion.li>
                ))}
              </ul>
              <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden>
                <AnimatePresence>
                  {picks.flatMap((p, j) =>
                    p.evidence.map((e) => {
                      const from = y(seeds.indexOf(FILMS[e.seed].id), seeds.length);
                      const to = y(j, picks.length);
                      return (
                        <motion.path
                          key={`${e.seed}-${p.at}`}
                          d={`M0 ${from} C50 ${from} 50 ${to} 100 ${to}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: why === p ? 1 : 0.28 }}
                          exit={{ opacity: 0 }}
                          data-against={e.contribution < 0 || undefined}
                          strokeWidth={1 + Math.abs(e.contribution) * 16}
                          vectorEffect="non-scaling-stroke"
                        />
                      );
                    }),
                  )}
                </AnimatePresence>
              </svg>
              <ol>
                {picks.map((p, j) => (
                  <motion.li key={FILMS[p.at].id} initial={{ opacity: 0 }} animate={{ opacity: 1, top: y(j, picks.length) - ROW / 2 }}>
                    <button type="button" aria-pressed={why === p} onClick={() => setOpen(j)}>
                      <img src={FILMS[p.at].poster} alt="" width={50} height={75} />
                      <span>
                        {FILMS[p.at].title}
                        <small>Because you liked {FILMS[p.evidence[0].seed].title}</small>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ol>
            </div>
            <div className="rc-why" aria-live="polite">
              <p>
                <strong>Why {FILMS[why.at].title}:</strong> words its synopsis shares with{" "}
                {FILMS[why.evidence[0].seed].title}, weighted by how rare each is.
              </p>
              <ul>
                {why.evidence[0].similarity.shared.slice(0, 5).map(([term, weight]) => (
                  <li key={term}>
                    <span>{term}</span>
                    <motion.i initial={{ width: 0 }} animate={{ width: `${(weight / why.evidence[0].similarity.shared[0][1]) * 100}%` }} />
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </MotionConfig>
  );
}
