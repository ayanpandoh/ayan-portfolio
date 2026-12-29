"use client";
import { useEffect, useRef, useState } from "react";

type Stop = [id: string, label: string];
const PLACES: [id: string, label: string, x: number, y: number, within?: Stop[]][] = [
  ["top", "Introduction", 9, 83],
  [
    "experience",
    "Experience",
    20,
    7,
    [
      ["knowt", "Knowt"],
      ["blockhouse", "Blockhouse Capital"],
      ["blueprint", "Rutgers Blueprint"],
    ],
  ],
  [
    "work",
    "Projects",
    47,
    7,
    [
      ["marginguard", "MarginGuard"],
      ["routevision", "RouteVision"],
      ["listed", "Listed"],
      ["flowstate", "Flowstate"],
    ],
  ],
  ["research", "Research", 71, 30],
  ["skills", "Technical Skills", 49, 79],
  ["about", "About", 75, 62],
  ["contact", "Contact", 91, 83],
];
/** Every stop in reading order, for marking where you are. */
const ORDER = [
  "top",
  "experience",
  "knowt",
  "blockhouse",
  "blueprint",
  "work",
  "marginguard",
  "routevision",
  "listed",
  "flowstate",
  "research",
  "skills",
  "about",
  "contact",
];

/** An illustrated map of the page: every place on it is a real link. */
export function DesertMap() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [away, setAway] = useState(false);
  const [here, setHere] = useState("top");

  useEffect(() => {
    const on = () => setAway(scrollY > innerHeight * 0.7);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  const open = () => {
    const passed = ORDER.filter((id) => {
      const el = document.getElementById(id);
      return el && el.getBoundingClientRect().top < innerHeight * 0.5;
    });
    setHere(passed.at(-1) ?? "top");
    dialog.current!.showModal();
  };

  const link = (id: string, label: string) => (
    <a href={"#" + id} aria-current={here === id ? "location" : undefined} onClick={() => dialog.current!.close()}>
      {label}
    </a>
  );

  return (
    <>
      <button type="button" className="map-open" data-away={away || undefined} onClick={open}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M1.5 4.5 7 2.5l6 2.5 5.500-2v13L13 18l-6-2.500-5.5 2ZM7 2.5v13M13 5v13" />
        </svg>
        Map
      </button>
      <dialog
        ref={dialog}
        className="map"
        aria-label="Map of this page"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="map-sheet">
          <div className="map-art">
            <svg viewBox="0 0 1000 540" aria-hidden>
              <rect width="1000" height="540" fill="#241512" />
              <circle cx="850" cy="92" r="46" fill="#e1a54d" />
              <circle cx="836" cy="80" r="44" fill="#241512" />
              <path d="M0 190C160 140 260 230 420 180S700 130 1000 200V540H0Z" fill="#3a1d16" />
              <path d="M0 330C180 280 300 390 500 330S820 300 1000 360V540H0Z" fill="#4d2418" />
              <path d="M0 450C200 400 380 500 620 440S880 450 1000 430V540H0Z" fill="#2c1712" />
              {/* canyon gate, ring, worm, cliff dwellings */}
              <path d="M205 236l10-66h24l5 66Zm58 0l6-66h24l10 66ZM204 170l4-14h92l4 14Z" fill="#140c0a" />
              <path d="M396 120a34 34 0 1 1 52 14" fill="none" stroke="#c9784a" strokeWidth="5" />
              <path d="M420 165V90" stroke="#140c0a" strokeWidth="5" />
              <path d="M520 352q26-58 54-4M588 356q20-34 40-2M642 358q12-16 24-1" fill="none" stroke="#140c0a" strokeWidth="13" strokeLinecap="round" />
              <path d="M704 240l24-92 34-8 12-40 46 6 10 44 30 12 14 78Z" fill="#14202a" />
              {[[742, 190], [768, 170], [790, 205], [816, 178], [752, 220], [830, 214]].map(([x, y]) => (
                <path key={x} d={`M${x} ${y}v-6a4 4 0 0 1 8 0v6Z`} fill="#ffc36b" />
              ))}
              {[[880, 300], [930, 262], [958, 322], [902, 240], [972, 236]].map(([x, y]) => (
                <path key={x} d={`M${x} ${y - 7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z`} fill="#f5e5cb" />
              ))}
              <path
                d="M90 400C130 330 190 290 250 250S350 140 420 130S540 300 580 330S700 220 760 195S880 300 910 356"
                fill="none"
                stroke="#f5e5cb"
                strokeWidth="3"
                strokeDasharray="2 11"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <ul>
            {PLACES.map(([id, label, x, y, within]) => (
              <li key={id} style={{ left: x + "%", top: y + "%" }} data-group={within && true}>
                {link(id, label)}
                {within && (
                  <ul>
                    {within.map(([sid, name]) => (
                      <li key={sid}>{link(sid, name)}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className="map-close" onClick={() => dialog.current!.close()}>
            Close map
          </button>
        </div>
      </dialog>
    </>
  );
}
