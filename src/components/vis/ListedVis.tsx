"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { FILMS, Poster, type Film } from "@/components/demos/Poster";
import { ScaleBox } from "./core";
import { useInView, useReducedMotion } from "@/lib/hooks";

const byId = (id: string) => FILMS.find((f) => f.id === id) as Film;

/** Two films face off, the winner climbs the ranking. */
export function ListedVis({
  interactive = false,
  onPick,
}: {
  interactive?: boolean;
  onPick?: (result: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, "80px");
  const reduced = useReducedMotion();
  const [order, setOrder] = useState(["harbor", "meridian", "bus", "suns", "salt"]);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [manual, setManual] = useState(false);
  const settle = useRef(0);
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const k = (step % 4) + 1;
  const a = order[k - 1];
  const b = order[k];

  useEffect(() => {
    if (manual || !inView || reduced) return;
    const t1 = window.setTimeout(() => setPicked(1), 1300);
    const t2 = window.setTimeout(() => {
      setOrder((cur) => {
        const next = [...cur];
        [next[k - 1], next[k]] = [next[k], next[k - 1]];
        return next;
      });
      setPicked(null);
      setStep((s) => s + 1);
    }, 2500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [inView, reduced, k, step, manual]);

  const pick = (i: number) => {
    if (manual && picked !== null) return;
    setManual(true);
    setPicked(i);
    const title = byId(i ? b : a).title;
    onPick?.(i ? `${title} moves up to #${k}.` : `${title} stays at #${k}.`);
    settle.current = window.setTimeout(() => {
      if (i)
        setOrder((cur) => {
          const next = [...cur];
          [next[k - 1], next[k]] = [next[k], next[k - 1]];
          return next;
        });
      setPicked(null);
      setStep((s) => s + 1);
    }, 700);
  };

  return (
    <div ref={ref}>
      <ScaleBox>
        <div style={{ position: "absolute", inset: 0, color: "var(--vis-ink)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 20, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
            {[a, b].map((id, i) => {
              const win = picked === i;
              const lose = picked !== null && !win;
              const poster = (
                <motion.div
                  key={`${step}-${id}`}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: lose ? 0.35 : 1, y: win ? -8 : 0, scale: win ? 1.06 : lose ? 0.96 : 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  style={{ width: 96, borderRadius: 9, overflow: "hidden", boxShadow: win ? "0 0 0 3px var(--vis-accent), 0 18px 28px -14px rgb(0 0 0 / .5)" : "0 12px 22px -14px rgb(0 0 0 / .5)" }}
                >
                  <Poster film={byId(id)} />
                </motion.div>
              );
              return interactive ? (
                <button key={i} type="button" className="posterPick" aria-label={`Pick ${byId(id).title}`} onClick={() => pick(i)}>
                  {poster}
                </button>
              ) : (
                <div key={i}>{poster}</div>
              );
            })}
            <span style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", font: "600 11px var(--font-mono), monospace", opacity: 0.55 }}>vs</span>
          </div>
          <div style={{ position: "absolute", left: 24, right: 24, bottom: 18, display: "flex", gap: 10, alignItems: "flex-end" }}>
            {order.map((id, i) => (
              <motion.div key={id} layout={!reduced} transition={{ type: "spring", stiffness: 380, damping: 36 }} style={{ flex: 1, minWidth: 0 }}>
                <div style={{ borderRadius: 6, overflow: "hidden", opacity: i === 0 ? 1 : 0.9 }}>
                  <Poster film={byId(id)} />
                </div>
                <div style={{ marginTop: 5, font: "600 10.5px var(--font-mono), monospace", opacity: i === 0 ? 1 : 0.55, color: i === 0 ? "var(--vis-accent)" : "inherit" }}>
                  #{i + 1}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </ScaleBox>
    </div>
  );
}
