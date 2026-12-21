"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import { brand, works } from "@/lib/brand";
import { Vis } from "@/components/vis";
import { Switcher } from "@/components/Switcher";
import "./a.css";

const themeVars = {
  "--vis-ink": "oklch(0.2 0.02 265)",
  "--vis-bg": "oklch(0.97 0.004 250)",
  "--vis-accent": "oklch(0.5 0.2 262)",
} as CSSProperties;

function Thumb({ i }: { i: number }) {
  const w = works[i];
  return (
    <span className="pa-thumb" aria-hidden="true">
      <span className="pa-thumb-inner">
        <Vis slug={w.slug} style={themeVars} />
      </span>
    </span>
  );
}

export default function PrototypeA() {
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);

  useEffect(() => {
    if (hold) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % works.length), 5600);
    return () => window.clearInterval(id);
  }, [hold]);

  const w = works[active];

  return (
    <div className="pa" style={themeVars}>
      <header className="pa-nav">
        <a href="#" className="pa-mark">{brand.name}</a>
        <nav aria-label="Primary">
          <a href="#">Work</a>
          <a href="#">Writing</a>
          <a href="#">About</a>
          <a href={`mailto:${brand.email}`}>Contact</a>
        </nav>
      </header>

      <main className="pa-main">
        <div className="pa-copy">
          <h1 className="pa-h1">
            I&rsquo;m Ayan, a product-minded engineer. I build{" "}
            {works.map((x, i) => (
              <span key={x.slug}>
                <a
                  href="#"
                  className="pa-phrase"
                  data-active={i === active}
                  onMouseEnter={() => {
                    setActive(i);
                    setHold(true);
                  }}
                  onMouseLeave={() => setHold(false)}
                  onFocus={() => {
                    setActive(i);
                    setHold(true);
                  }}
                  onBlur={() => setHold(false)}
                >
                  <Thumb i={i} />
                  <span className="pa-phrase-text">{x.phrase}</span>
                </a>
                {i < works.length - 2 ? ", " : i === works.length - 2 ? ", and " : "."}
              </span>
            ))}
          </h1>
        </div>

        <aside className="pa-stage" aria-live="polite">
          <div className="pa-stage-vis">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={w.slug}
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Vis slug={w.slug} style={themeVars} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="pa-stage-text">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={w.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="pa-stage-head">
                  <h2>{w.name}</h2>
                  <a href="#" className="pa-open">
                    Open project <span aria-hidden="true">&rarr;</span>
                  </a>
                </div>
                <p>{w.desc}</p>
                <ul>
                  {w.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="pa-dots" aria-hidden="true">
            {works.map((x, i) => (
              <i key={x.slug} data-on={i === active} />
            ))}
          </div>
        </aside>
      </main>

      <footer className="pa-foot">
        <span>Rutgers University &middot; Computer Science and Finance</span>
        <span>
          <a href={brand.github}>GitHub</a>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
        </span>
      </footer>
      <Switcher current="a" />
    </div>
  );
}
