"use client";
import { useRef, useState } from "react";
import { school, degree, gpa, coursework } from "@/lib/profile";

const FILMS = [
  {
    id: "hunting",
    title: "Good Will Hunting",
    by: "Gus Van Sant",
    year: 1997,
    note: "One of my all-time favorites.",
    light: "#e8913f",
    alt: "Drawing of an empty bench beside an autumn lake at sunset",
  },
  {
    id: "memento",
    title: "Memento",
    by: "Christopher Nolan",
    year: 2000,
    note: "The kind of movie I’m still thinking about after the credits.",
    light: "#9fb6cc",
    alt: "Drawing of instant photographs and handwritten scraps on a desk under window blinds",
  },
  {
    id: "prestige",
    title: "The Prestige",
    by: "Christopher Nolan",
    year: 2006,
    note: "More Nolan. I’m a big fan.",
    light: "#c2453a",
    alt: "Drawing of a candlelit Victorian stage with red curtains and a brass machine",
  },
  {
    id: "interstellar",
    title: "Interstellar",
    by: "Christopher Nolan",
    year: 2014,
    note: "Nolan and science fiction in one film.",
    light: "#7f8fd8",
    alt: "Drawing of a ringed planet and light bending around a dark sphere",
  },
];

export function About() {
  const [film, setFilm] = useState(0);
  const [changed, setChanged] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<number | null>(null);

  const pick = (i: number) => {
    const next = (i + FILMS.length) % FILMS.length;
    setFilm(next);
    setChanged(true);
    return next;
  };

  return (
    <section id="about" className="ch ch-interests" aria-labelledby="about-title">
      <div className="cine" style={{ "--light": FILMS[film].light } as React.CSSProperties}>
        <div className="cine-stage">
          <div
            className="cine-world"
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerCancel={() => (swipe.current = null)}
            onPointerUp={(e) => {
              const moved = swipe.current === null ? 0 : e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(moved) > 40) pick(film + (moved < 0 ? 1 : -1));
            }}
          >
            <img
              className="cine-scene"
              src="/cinema/scene.svg"
              alt="An outdoor movie screen in the desert at night, with two camp chairs, a lantern, takeout, a pickleball paddle and a football in the sand"
              width={1536}
              height={864}
              loading="lazy"
              draggable={false}
            />
            <div className="cine-spill" aria-hidden />
            <div className="cine-screen" id="cine-screen" role="tabpanel" aria-labelledby={`film-${FILMS[film].id}`}>
              {FILMS.map((f, i) => (
                <img
                  key={f.id}
                  src={`/cinema/${f.id}.svg`}
                  alt={f.alt}
                  aria-hidden={i !== film}
                  data-on={i === film || undefined}
                  width={1280}
                  height={632}
                  loading="lazy"
                  draggable={false}
                />
              ))}
              {changed && <i className="cine-gate" key={film} aria-hidden />}
            </div>
            <div className="cine-beam" aria-hidden>
              <div>
                {Array.from({ length: 12 }, (_, i) => (
                  <span
                    key={i}
                    style={{
                      left: `${54.6 + ((i * 7) % 30) / 10}%`,
                      top: `${48 + ((i * 23) % 14)}%`,
                      animationDelay: `${-i * 1.7}s`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="cine-captions" aria-live="polite">
            {FILMS.map((f, i) => (
              <div key={f.id} data-on={i === film || undefined} aria-hidden={i !== film}>
                <p className="cine-title">{f.title}</p>
                <p className="cine-meta">
                  {f.by}, {f.year}
                </p>
                <p className="cine-note">{f.note}</p>
              </div>
            ))}
          </div>

          <div
            className="cine-strip"
            role="tablist"
            aria-label="Favorite films"
            onKeyDown={(e) => {
              const to = { ArrowRight: film + 1, ArrowLeft: film - 1, Home: 0, End: FILMS.length - 1 }[e.key];
              if (to === undefined) return;
              e.preventDefault();
              tabs.current[pick(to)]?.focus();
            }}
          >
            {FILMS.map((f, i) => (
              <button
                key={f.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`film-${f.id}`}
                type="button"
                role="tab"
                aria-selected={i === film}
                aria-controls="cine-screen"
                aria-label={f.title}
                title={f.title}
                tabIndex={i === film ? 0 : -1}
                onClick={() => pick(i)}
              >
                <img src={`/cinema/${f.id}.svg`} alt="" width={320} height={180} loading="lazy" />
              </button>
            ))}
          </div>

          <div className="cine-words">
            <h2 className="chapter-title" id="about-title">
              Beyond the keyboard
            </h2>
            <p>
              Outside of code I’m usually watching a movie, playing pickleball, trying a new restaurant or
              hanging out with friends. Football, sports analytics and finance get plenty of my attention too.
            </p>
            <p>
              I’m a big fan of Christopher Nolan, science fiction and movies that stay with you after the
              credits. Good Will Hunting is an all-time favorite, and I could probably talk about Dune for hours.
            </p>
            <p>
              Wanting a better way to keep track of everything I watch is how <a href="#listed">Listed</a>{" "}
              started.
            </p>
          </div>

          <div className="cine-school">
            <p className="cine-uni">{school}</p>
            <p>{degree}</p>
            <p>GPA {gpa}</p>
            <details>
              <summary>Coursework</summary>
              <p>{coursework}</p>
            </details>
            <a href="/Ayan_Pandoh.pdf">Full resume →</a>
          </div>
        </div>
      </div>
    </section>
  );
}
