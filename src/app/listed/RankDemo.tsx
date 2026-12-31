"use client";
import { useEffect, useState } from "react";
import { animate, AnimatePresence, motion, MotionConfig } from "motion/react";
import { film } from "./films";
import { opponent, remaining, result, type Choice, type Made, type Ranked } from "./ranking";
import "./listed.css";

// A made-up starting library. The visitor's picks change it.
const START: Ranked[] = [
  { id: "interstellar", score: 9.5 },
  { id: "the-dark-knight", score: 9 },
  { id: "whiplash", score: 9 },
  { id: "parasite", score: 8.5 },
  { id: "arrival", score: 8 },
  { id: "la-la-land", score: 7.5 },
  { id: "moneyball", score: 7 },
];
const QUEUE = ["good-will-hunting", "dune-part-two", "the-prestige", "memento", "severance"];

export const tone = (s: number) => (s >= 8 ? "great" : s >= 6 ? "good" : s >= 4 ? "ok" : "bad");

function Score({ value }: { value: number }) {
  return (
    <b className="lx-score" data-tone={tone(value)}>
      {value.toFixed(1)}
    </b>
  );
}

function CountUp({ to }: { to: number }) {
  const [shown, setShown] = useState(to);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(to);
    const run = animate(0, to, { duration: 0.8, ease: [0.22, 1, 0.36, 1], onUpdate: setShown });
    return () => run.stop();
  }, [to]);
  return (
    <b className="rk-big" data-tone={tone(to)}>
      {shown.toFixed(1)}
    </b>
  );
}

export function RankDemo({ compact = false }: { compact?: boolean }) {
  const [list, setList] = useState(START);
  const [target, setTarget] = useState(QUEUE[0]);
  const [choices, setChoices] = useState<Made[]>([]);

  const candidates = list.filter((r) => r.id !== target);
  const was = list.findIndex((r) => r.id === target);
  const at = opponent(candidates, choices);
  const found = result(candidates, choices);
  const shown = found
    ? [...candidates.slice(0, found.position), { id: target, score: found.score }, ...candidates.slice(found.position)]
    : list;
  const queue = QUEUE.filter((id) => id !== target && !list.some((r) => r.id === id));

  const choose = (choice: Choice) => at !== null && setChoices([...choices, { index: at, choice }]);
  const rank = (id: string) => {
    setList(shown);
    setTarget(id);
    setChoices([]);
  };
  const reset = () => {
    setList(START);
    setTarget(QUEUE[0]);
    setChoices([]);
  };

  const card = (id: string, sub: string, choice: Choice, score?: number) => (
    <motion.button
      key={id}
      type="button"
      className="rk-card"
      onClick={() => choose(choice)}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.96 }}
      aria-label={`I prefer ${film(id).title}`}
    >
      <img src={film(id).poster} alt="" width={342} height={513} />
      {score !== undefined && <Score value={score} />}
      <span>
        <strong>{film(id).title}</strong>
        <small>{sub}</small>
      </span>
    </motion.button>
  );

  const place = found && (
    <motion.div className="rk-reveal" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <img src={film(target).poster} alt="" width={342} height={513} />
      <div>
        <p className="rk-place">
          #{found.position + 1} <small>of {shown.length}</small>
        </p>
        <CountUp to={found.score} />
        <p>
          {film(target).title}
          {was < 0 && (found.position ? ` lands just below ${film(shown[found.position - 1].id).title}.` : " is your new number one.")}
          {was >= 0 && (was === found.position ? " keeps its place." : ` moves ${was > found.position ? "up" : "down"} from #${was + 1}.`)}
          {found.uncertain && " You skipped a comparison, so this place is rough."}
        </p>
        <div className="rk-actions">
          {queue.length > 0 && (
            <button type="button" className="lx-go" onClick={() => rank(queue[0])}>
              Rank {film(queue[0]).title}
            </button>
          )}
          <button type="button" onClick={() => setChoices(choices.slice(0, -1))}>
            Undo last pick
          </button>
          <button type="button" onClick={reset}>
            Start over
          </button>
        </div>
      </div>
    </motion.div>
  );

  const skipped = at === null && !found;
  const stage = (
    <div className="rk-stage" aria-live="polite">
      {at !== null ? (
        <>
          <p className="rk-ask">
            Which do you prefer?
            <small>
              Pick {choices.length + 1} of about {choices.length + remaining(candidates, choices)}
            </small>
          </p>
          <div className="rk-pair">
            <AnimatePresence mode="popLayout" initial={false}>
              {card(target, was >= 0 ? `Now #${was + 1}` : "Not ranked yet", "new")}
              {card(candidates[at].id, `#${at + 1} in this list`, "other", candidates[at].score)}
            </AnimatePresence>
          </div>
          <div className="rk-actions">
            <button type="button" disabled={!choices.length} onClick={() => setChoices(choices.slice(0, -1))}>
              Undo
            </button>
            <button type="button" onClick={() => choose("tie")}>
              Tie
            </button>
            <button type="button" onClick={() => choose("skip")}>
              Skip
            </button>
          </div>
        </>
      ) : skipped ? (
        <>
          <p className="rk-ask">Every comparison was skipped, so there is nothing to save.</p>
          <div className="rk-actions">
            <button type="button" className="lx-go" onClick={() => setChoices([])}>
              Try again
            </button>
          </div>
        </>
      ) : (
        place
      )}
    </div>
  );

  if (compact) return <MotionConfig reducedMotion="user">{stage}</MotionConfig>;

  return (
    <MotionConfig reducedMotion="user">
      <div className="rk">
        {stage}
        <div className="rk-list">
          <h3>Your ranking</h3>
          <ol>
            {shown.map((r, i) => (
              <motion.li key={r.id} layout data-new={(found && r.id === target) || undefined}>
                <button type="button" onClick={() => rank(r.id)} aria-label={`Compare ${film(r.id).title} again`}>
                  <i>{i + 1}</i>
                  <img src={film(r.id).poster} alt="" width={34} height={51} />
                  <span>{film(r.id).title}</span>
                  <Score value={r.score} />
                </button>
              </motion.li>
            ))}
          </ol>
          <p>Tap a title to compare it again.</p>
        </div>
      </div>
    </MotionConfig>
  );
}
