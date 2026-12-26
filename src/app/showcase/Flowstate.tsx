"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useInView } from "@/lib/hooks";
import { useStill } from "./useStill";

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/** A simulation of the pickup design. The Mac app has no phone detection yet. */
export function Flowstate() {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box);
  const still = useStill();
  const [lift, setLift] = useState(0); // 0 on the desk, 1 in hand
  const [covered, setCovered] = useState(false);
  const [seconds, setSeconds] = useState(1500);
  const drag = useRef<{ y: number; from: number; moved: boolean } | null>(null);

  const up = lift > 0.6;
  const paused = up && !covered;
  const confidence = covered ? "Low" : "High";

  useEffect(() => {
    if (!seen || still || paused) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 1500)), 1000);
    return () => clearInterval(t);
  }, [seen, still, paused]);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    drag.current = { y: e.clientY, from: lift, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const by = (d.y - e.clientY) / 110;
    if (Math.abs(by) > 0.05) d.moved = true;
    if (d.moved) setLift(Math.min(1, Math.max(0, d.from + by)));
  };
  const release = () => {
    if (drag.current?.moved) setLift((l) => (l > 0.6 ? 1 : 0));
  };
  const toggle = () => {
    if (!drag.current?.moved) setLift((l) => (l ? 0 : 1));
    drag.current = null;
  };

  const steps: [string, string][] = [
    ["Camera sees", covered ? "A dark frame" : up ? "A phone in hand" : "Phone on the desk"],
    ["Confidence", confidence],
    ["Session", paused ? "Paused" : "Running"],
    ["Phone", paused ? "Holds distracting apps" : "Behaves normally"],
  ];

  return (
    <div className="fs" ref={box} data-paused={paused || undefined}>
      <div className="fs-desk">
        <div className="fs-mac">
          <div className="fs-screen">
            <span>{paused ? "Paused. Your notes stay put." : "Linear algebra, chapter 4"}</span>
            <b>{clock(seconds)}</b>
            <i /><i /><i />
          </div>
        </div>
        <button
          type="button"
          className="fs-phone"
          aria-pressed={up}
          style={{ translate: `0 ${-lift * 108}px`, rotate: `${-12 + lift * 12}deg` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onClick={toggle}
        >
          <span>{paused ? "Held until you put it down" : up ? "In your hand" : "Lift me"}</span>
        </button>
      </div>
      <ol className="fs-chain">
        {steps.map(([name, value]) => (
          <li key={name}>
            <span>{name}</span>
            <b>{value}</b>
          </li>
        ))}
      </ol>
      <p className="fs-say" aria-live="polite">
        {covered && up
          ? "The camera can’t tell, so the session is left alone."
          : paused
            ? "Pickup seen. The session pauses and resumes when the phone goes down."
            : "Drag the phone up, or press it."}
      </p>
      <label className="fs-cover">
        <input type="checkbox" checked={covered} onChange={(e) => setCovered(e.target.checked)} />
        Cover the camera
      </label>
      <p className="small">
        Concept simulation. Pickup detection is not built yet. The Mac app today runs study sessions and keeps their history on the device.
      </p>
    </div>
  );
}
