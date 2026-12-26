"use client";
import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { Art } from "./Art";

// A web recreation of the app's ranking flow (binary search insertion),
// using films Ayan lists as favourites. Posters are drawn for this site.
const FILMS = {
  memento: "Memento",
  prestige: "The Prestige",
  interstellar: "Interstellar",
  hunting: "Good Will Hunting",
};
type Id = keyof typeof FILMS;
const START: Id[] = ["memento"];
const QUEUE: Id[] = ["prestige", "interstellar", "hunting"];

const Poster = ({ id }: { id: Id }) => (
  <motion.span layoutId={"film-" + id} className="ls-poster">
    <Art id={id} />
    <em>{FILMS[id]}</em>
  </motion.span>
);

export function Listed() {
  const [list, setList] = useState<Id[]>(START);
  const [search, setSearch] = useState<{ lo: number; hi: number; round: number } | null>(null);
  const [added, setAdded] = useState<Id | null>(null);
  const next = QUEUE.find((id) => !list.includes(id));
  const mid = search ? Math.floor((search.lo + search.hi) / 2) : 0;
  const rounds = Math.max(Math.ceil(Math.log2(Math.max(list.length + 1, 2))), 1);

  const insert = (id: Id, at: number) => {
    setList((l) => [...l.slice(0, at), id, ...l.slice(at)]);
    setAdded(id);
    setSearch(null);
  };
  const prefer = (newer: boolean) => {
    if (!search || !next) return;
    const lo = newer ? search.lo : mid + 1;
    const hi = newer ? mid : search.hi;
    if (hi <= lo) insert(next, lo);
    else setSearch({ lo, hi, round: search.round + 1 });
  };
  const score = (at: number) => Math.round(((list.length - at) / list.length) * 20) / 2;

  return (
    <MotionConfig reducedMotion="user">
      <div className="ls">
        <div className="ls-main" aria-live="polite">
          {search && next ? (
            <>
              <h4>Which do you prefer?</h4>
              <p>Round {search.round} of about {rounds}</p>
              <div className="ls-pair">
                <button type="button" onClick={() => prefer(true)} aria-label={`I prefer ${FILMS[next]}`}>
                  <Poster id={next} />
                </button>
                <button type="button" onClick={() => prefer(false)} aria-label={`I prefer ${FILMS[list[mid]]}`}>
                  <span className="ls-poster"><Art id={list[mid]} /><em>{FILMS[list[mid]]}</em></span>
                </button>
              </div>
              <button type="button" className="ls-tie" onClick={() => insert(next, mid)}>
                It’s a tie, place it here
              </button>
            </>
          ) : next ? (
            <>
              <h4>{added ? "Ranked" : "Rank a film"}</h4>
              <p>{added ? `${FILMS[added]} is #${list.indexOf(added) + 1} of ${list.length}.` : "Pick a side a couple of times and it finds its place."}</p>
              <div className="ls-pair">
                <AnimatePresence mode="popLayout">
                  <motion.span key={next} initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }}>
                    <span className="ls-poster"><Art id={next} /><em>{FILMS[next]}</em></span>
                  </motion.span>
                </AnimatePresence>
              </div>
              <button type="button" className="ls-go" onClick={() => setSearch({ lo: 0, hi: list.length, round: 1 })}>
                Rank {FILMS[next]}
              </button>
            </>
          ) : (
            <>
              <h4>Your ranking is set</h4>
              <p>{FILMS[list[0]]} takes the top spot. Your order, not mine.</p>
              <button type="button" className="ls-go" onClick={() => { setList(START); setAdded(null); }}>
                Rank them again
              </button>
            </>
          )}
        </div>
        <div className="ls-list">
          <h4>Your list</h4>
          <ol>
            {list.map((id, i) => (
              <motion.li key={id} layout>
                <b>{i + 1}</b>
                <span className="ls-thumb"><Art id={id} /></span>
                <span>{FILMS[id]}</span>
                {list.length > 1 && <i>{score(i).toFixed(1)}</i>}
              </motion.li>
            ))}
          </ol>
          <p className="small">A web version of the app’s ranking flow. Posters are drawn for this site.</p>
        </div>
      </div>
    </MotionConfig>
  );
}
