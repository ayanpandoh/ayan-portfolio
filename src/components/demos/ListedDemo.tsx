"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FILMS, Poster, type Film } from "./Poster";
import { useInView, useReducedMotion } from "@/lib/hooks";

const byId = (id: string) => FILMS.find((f) => f.id === id) as Film;
const INITIAL = ["harbor", "meridian", "bus", "suns", "salt", "orchard"];

function pairFor(order: string[], step: number): [string, string] {
  const n = order.length;
  const a = (step * 2 + 1) % n;
  let b = (a + 1 + (step % 3)) % n;
  if (b === a) b = (a + 1) % n;
  return step % 2 ? [order[a], order[b]] : [order[b], order[a]];
}

const score = (rank: number) => (9.6 - rank * 0.55).toFixed(1);

export function ListedDemo() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, "-10% 0px");
  const reduced = useReducedMotion();

  const [order, setOrder] = useState(INITIAL);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [touched, setTouched] = useState(false);
  const toastId = useRef(0);

  const [left, right] = pairFor(order, step);

  const choose = useCallback(
    (winner: string, loser: string) => {
      if (picked) return;
      setPicked(winner);
      window.setTimeout(() => {
        setOrder((cur) => {
          const wi = cur.indexOf(winner);
          const li = cur.indexOf(loser);
          if (wi < li) return cur;
          const next = cur.filter((id) => id !== winner);
          next.splice(li, 0, winner);
          const rank = next.indexOf(winner) + 1;
          toastId.current += 1;
          setToast({ id: toastId.current, text: `${byId(winner).title} moved to #${rank}` });
          return next;
        });
        setPicked(null);
        setStep((s) => s + 1);
      }, 520);
    },
    [picked],
  );

  // Gentle autoplay until the visitor takes over.
  useEffect(() => {
    if (!inView || touched || reduced) return;
    const t = window.setTimeout(() => {
      const [l, r] = pairFor(order, step);
      // prefer the lower-ranked film so the list visibly reorders
      const winner = order.indexOf(l) > order.indexOf(r) ? l : r;
      choose(winner, winner === l ? r : l);
    }, 2600);
    return () => window.clearTimeout(t);
  }, [inView, touched, reduced, order, step, choose]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const onPick = (winner: string, loser: string) => {
    setTouched(true);
    choose(winner, loser);
  };

  const shown = order.slice(0, 4);

  return (
    <div ref={root} className="listed">
      <div className="phone" role="group" aria-label="Interactive demo of Listed's head-to-head ranking">
        <div className="phone-island" aria-hidden="true" />
        <div className="phone-screen">
          <div className="ph-status" aria-hidden="true">
            <span>9:41</span>
            <span className="ph-battery" />
          </div>
          <div className="ph-head">
            <h3>Rank</h3>
            <span className="ph-round">Round {step + 1}</span>
          </div>
          <p className="ph-prompt">Which did you like more?</p>
          <div className="ph-pair">
            {[
              { id: left, other: right },
              { id: right, other: left },
            ].map(({ id, other }) => {
              const film = byId(id);
              return (
                <motion.button
                  key={`${step}-${id}`}
                  type="button"
                  className="ph-choice"
                  data-state={picked ? (picked === id ? "won" : "lost") : "idle"}
                  onClick={() => onPick(id, other)}
                  initial={reduced ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  aria-label={`${film.title}, ${film.year}. Choose as the one you liked more`}
                >
                  <Poster film={film} className="ph-poster" />
                  <span className="ph-ctitle">{film.title}</span>
                  <span className="ph-cyear">{film.year}</span>
                </motion.button>
              );
            })}
          </div>
          <div className="ph-listhead">
            <span>Your ranking</span>
            <span>{order.length} films</span>
          </div>
          <ol className="ph-list">
            {shown.map((id, i) => {
              const f = byId(id);
              return (
                <motion.li
                  key={id}
                  layout={!reduced}
                  transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  className="ph-row"
                  data-top={i === 0}
                >
                  <span className="ph-rank">{i + 1}</span>
                  <Poster film={f} className="ph-mini" />
                  <span className="ph-rtitle">{f.title}</span>
                  <span className="ph-score">{score(i)}</span>
                </motion.li>
              );
            })}
          </ol>
          <nav className="ph-tabs" aria-hidden="true">
            {["Feed", "Search", "Rank", "You"].map((t) => (
              <span key={t} data-active={t === "Rank"}>
                <i />
                {t}
              </span>
            ))}
          </nav>
        </div>
      </div>

      <div className="listed-toast" aria-live="polite">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="toast-dot" />
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="demo-hint">{touched ? "Pick the one you liked more." : "Tap a poster to settle a close call."}</p>
    </div>
  );
}
