"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { brand, works } from "@/lib/brand";
import { Vis } from "@/components/vis";
import { Switcher } from "@/components/Switcher";
import "./c.css";

const themeVars = {
  "--vis-ink": "oklch(0.22 0.02 250)",
  "--vis-bg": "oklch(0.985 0.003 250)",
  "--vis-accent": "oklch(0.64 0.19 42)",
} as CSSProperties;

const PROMPTS = ["Ask how a pricing contract becomes a proof", "Ask how film turns into field coordinates", "Ask what a ranked taste graph looks like", "Ask how a laptop senses a phone"];

export default function PrototypeC() {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [ph, setPh] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return works;
    return works.filter((w) => (w.question + w.name + w.facts.join(" ") + w.desc).toLowerCase().includes(n));
  }, [q]);
  const cur = Math.min(active, Math.max(0, rows.length - 1));

  // typewriter placeholder
  useEffect(() => {
    if (q) return;
    let i = 0;
    let c = 0;
    let dir = 1;
    let hold = 0;
    const id = window.setInterval(() => {
      const full = PROMPTS[i];
      if (hold > 0) {
        hold--;
        return;
      }
      c += dir;
      setPh(full.slice(0, c));
      if (c >= full.length) {
        dir = -1;
        hold = 28;
      }
      if (c <= 0 && dir === -1) {
        dir = 1;
        i = (i + 1) % PROMPTS.length;
        hold = 4;
      }
    }, 42);
    return () => window.clearInterval(id);
  }, [q]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(rows.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    }
  };

  return (
    <div className="pc" style={themeVars}>
      <header className="pc-nav">
        <a href="#" className="pc-mark">{brand.name}</a>
        <nav aria-label="Primary">
          <a href="#">Work</a>
          <a href="#">Writing</a>
          <a href="#">About</a>
          <a href={`mailto:${brand.email}`}>Contact</a>
        </nav>
      </header>

      <main className="pc-main">
        <div className="pc-intro">
          <p className="pc-role">{brand.role}</p>
          <h1>
            Intelligent systems,
            <br />
            built end to end.
          </h1>
        </div>

        <div className="pc-box" data-focus={focused}>
          <div className="pc-input">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="9" cy="9" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m13.2 13.2 3.6 3.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={onKey}
              placeholder={ph || " "}
              aria-label="Ask about a project"
              spellCheck={false}
            />
            <kbd>&#8984;K</kbd>
          </div>

          <LayoutGroup>
            <ul className="pc-list" role="listbox" aria-label="Questions">
              <AnimatePresence initial={false}>
                {rows.map((w, i) => {
                  const open = i === cur;
                  return (
                    <motion.li
                      layout
                      key={w.slug}
                      className="pc-row"
                      data-open={open}
                      role="option"
                      aria-selected={open}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ layout: { type: "spring", stiffness: 380, damping: 40 }, opacity: { duration: 0.25 } }}
                    >
                      <button type="button" className="pc-q" onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}>
                        <span className="pc-qtext">{w.question}</span>
                        <span className="pc-qname">{w.name}</span>
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            className="pc-answer"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <div className="pc-answer-in">
                              <div className="pc-vis">
                                <Vis slug={w.slug} />
                              </div>
                              <div className="pc-text">
                                <h2>{w.title}</h2>
                                <p>{w.desc}</p>
                                <ul>
                                  {w.facts.map((f) => (
                                    <li key={f}>{f}</li>
                                  ))}
                                </ul>
                                <a href="#" className="pc-open">
                                  Open project <span aria-hidden="true">&rarr;</span>
                                </a>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {rows.length === 0 && <li className="pc-empty">Nothing matches that yet. Try &ldquo;vision&rdquo;, &ldquo;solver&rdquo; or &ldquo;ranking&rdquo;.</li>}
            </ul>
          </LayoutGroup>
        </div>
      </main>

      <footer className="pc-foot">
        <span>Rutgers University &middot; Computer Science and Finance</span>
        <span>
          <a href={brand.github}>GitHub</a>
          <a href={`mailto:${brand.email}`}>{brand.email}</a>
        </span>
      </footer>
      <Switcher current="c" />
    </div>
  );
}
