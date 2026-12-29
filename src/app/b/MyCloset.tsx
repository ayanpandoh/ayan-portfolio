"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Role } from "@/lib/profile";
import { useInView } from "@/lib/hooks";
import { Proof } from "./Proof";

const FIGMA = "https://www.figma.com/design/xdCJbeYKlNyo1bbMXM6BVz/UI-UX-HI-FI-Wireframes?node-id=0-1";

// Geometry is in the Figma file's points: 402 wide, one screen is 874 tall.
type Spot = [to: number, label: string, x: number, y: number, w: number, h: number];
type Screen = {
  file: string;
  name: string;
  says: string;
  alt: string;
  height: number;
  /** in the order the walkthrough points at them */
  spots: Spot[];
  /** controls that stay put while a long screen scrolls */
  pinned?: Spot[];
};

const SCREENS: Screen[] = [
  {
    file: "home",
    name: "Discover",
    says: "The Pinterest home feed, with a hanger in the navigation that opens your closet.",
    alt: "Pinterest-style home feed with a closet button in the bottom navigation",
    height: 874,
    spots: [[1, "Open My Closet", 267, 785, 54, 54]],
  },
  {
    file: "closet",
    name: "Digitize",
    says: "My Closet holds the clothes you own, sorted by type.",
    alt: "My Closet screen showing six wardrobe items in a grid",
    height: 874,
    spots: [
      [2, "Add an item", 340, 49, 44, 44],
      [3, "Saved outfits tab", 128, 104, 134, 45],
      [4, "Style inspo tab", 265, 104, 125, 45],
    ],
  },
  {
    file: "add",
    name: "Add",
    says: "Photograph a piece, or import one from your gallery.",
    alt: "Add to your closet screen with a dress in the camera preview and an import button",
    height: 874,
    spots: [
      [1, "Take the photo", 164, 656, 74, 74],
      [1, "Import from gallery", 20, 754, 362, 48],
      [1, "Back to My Closet", 8, 44, 44, 44],
    ],
  },
  {
    file: "saved",
    name: "Save",
    says: "Outfits you liked, kept beside the clothes they could be made from.",
    alt: "Saved outfits screen with flat-lay outfit collages",
    height: 874,
    spots: [
      [4, "Style inspo tab", 265, 104, 125, 45],
      [6, "Open the work outfit", 207, 376, 183, 243],
      [1, "My clothes tab", 12, 104, 113, 45],
      [1, "Back to My Closet", 8, 48, 44, 44],
    ],
  },
  {
    file: "inspo",
    name: "Get inspired",
    says: "A feed of looks drawn from your Pins and the pieces you own. Search it in plain words.",
    alt: "Style inspo feed with a search field and outfit photographs",
    height: 874,
    spots: [
      [5, "Search for outfits with a cream sweater", 12, 108, 378, 48],
      [1, "Back to My Closet", 8, 48, 44, 44],
    ],
  },
  {
    file: "search",
    name: "Search",
    says: "“Outfits with a cream sweater” returns ten ways to wear the knit already in your closet. Scroll the results.",
    alt: "Search results titled Cream sweater, styled, showing ten outfit ideas",
    height: 1757,
    spots: [[6, "Open Soft layers for work", 12, 573, 183, 256]],
    pinned: [[4, "Back to Style inspo", 8, 48, 44, 44]],
  },
  {
    file: "detail",
    name: "Explore",
    says: "“Soft layers for work”, broken into five numbered pieces with similar items to shop. Scroll the list.",
    alt: "Outfit details for Soft layers for work, with numbered clothing pieces and shopping links",
    height: 1840,
    spots: [],
    pinned: [[5, "Back to search results", 8, 48, 44, 44]],
  },
];

const PINNED_HEIGHT = 100;
const src = (s: Screen) => `/mycloset/${s.file}.webp`;
const at = ([, , x, y, w, h]: Spot, height: number) => ({
  left: `${x / 4.02}%`,
  top: `${(y / height) * 100}%`,
  width: `${w / 4.02}%`,
  height: `${(h / height) * 100}%`,
});

export function MyCloset({ role }: { role: Role }) {
  const [step, setStep] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const near = useInView(root, "400px");
  const screen = SCREENS[step];
  // Once Add has been seen, the closet points onward instead of back to it.
  const [added, setAdded] = useState(false);
  if (step === 2 && !added) setAdded(true);
  const next = step === 1 && added ? 1 : 0;
  const long = screen.height > 874;

  const go = (to: number) => setStep((to + SCREENS.length) % SCREENS.length);
  // A tapped hotspot disappears with its screen, so focus moves to the new one.
  const tap = (to: number) => {
    go(to);
    phone.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (near) new Image().src = src(SCREENS[(step + 1) % SCREENS.length]);
  }, [near, step]);

  const key = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    // A focused hotspot leaves with its screen.
    if ((e.target as Element).matches(".mc-spot")) phone.current?.focus({ preventScroll: true });
    go(step + by);
  };
  const down = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const up = (e: PointerEvent) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from) return;
    const x = e.clientX - from.x;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(e.clientY - from.y) * 1.5) go(step + (x < 0 ? 1 : -1));
  };

  const hotspot = (spot: Spot, height: number, first: boolean) => (
    <button
      key={spot[1]}
      type="button"
      className="mc-spot"
      data-next={first || undefined}
      aria-label={spot[1]}
      title={spot[1]}
      style={at(spot, height)}
      onClick={() => tap(spot[0])}
    />
  );

  return (
    <article className="closet" id={role.id}>
      <div className="closet-story">
        <p className="closet-when">
          <img src={role.logo} alt="" width={200} height={200} loading="lazy" />
          <span>
            {role.company} · {role.role}
            <span>{role.dates}</span>
          </span>
        </p>
        <h3>myCloset</h3>
        <p className="role-title">A Pinterest feature concept</p>
        <p className="role-summary">{role.summary}</p>
        <Proof
          items={[
            ["50+", "survey responses"],
            ["7", "high-fidelity screens"],
            ["1", "end-to-end product concept"],
          ]}
        />
      </div>

      <div className="mc" ref={root} onKeyDown={key} role="group" aria-label="myCloset walkthrough, seven screens">
        <div className="mc-phone">
          <div
            className="mc-screen"
            ref={phone}
            tabIndex={0}
            role="group"
            aria-label={`Screen ${step + 1} of 7: ${screen.name}. Use the arrow keys to move between screens.`}
            onPointerDown={down}
            onPointerUp={up}
            onPointerCancel={() => (swipe.current = null)}
          >
            <div className="mc-slide" key={screen.file} data-long={long || undefined} {...(long && { tabIndex: 0, role: "region", "aria-label": `${screen.name}, scrollable` })}>
              <div className="mc-page">
                <img src={src(screen)} alt={screen.alt} width={804} height={screen.height * 2} loading="lazy" draggable={false} />
                {screen.spots.map((s, i) => hotspot(s, screen.height, i === next))}
              </div>
            </div>
            {screen.pinned && (
              <div className="mc-pinned">
                <img src={src(screen)} alt="" draggable={false} />
                {screen.pinned.map((s) => hotspot(s, PINNED_HEIGHT, false))}
              </div>
            )}
          </div>
          <i className="mc-island" aria-hidden />
        </div>

        <div className="mc-guide">
          <ol className="mc-steps">
            {SCREENS.map((s, i) => (
              <li key={s.file}>
                <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                  <span>0{i + 1}</span> {s.name}
                </button>
              </li>
            ))}
          </ol>
          <p className="mc-says" aria-live="polite">
            <b>{screen.name}. </b>
            {screen.says}
          </p>
          <div className="mc-arrows">
            <button type="button" onClick={() => go(step - 1)} aria-label="Previous screen">
              ←
            </button>
            <span>
              {step + 1} / {SCREENS.length}
            </span>
            <button type="button" onClick={() => go(step + 1)} aria-label="Next screen">
              →
            </button>
          </div>
        </div>
      </div>

      <div className="closet-more">
        <ul className="role-points">
          {role.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="closet-label">
          An independent design concept from my Rutgers Blueprint fellowship. It is not a Pinterest product and has not
          been built.
        </p>
        <p className="role-links">
          <a href={FIGMA} target="_blank" rel="noreferrer">
            View original Figma designs ↗
          </a>
        </p>
      </div>
    </article>
  );
}
