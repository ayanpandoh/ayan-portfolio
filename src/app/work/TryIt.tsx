"use client";

import { useState, type MouseEvent, type PointerEvent } from "react";
import type { Work } from "@/lib/brand";
import { spec, impl } from "@/lib/invoice";
import { ContextVis } from "@/components/vis/ContextVis";
import { ListedVis } from "@/components/vis/ListedVis";
import { ProofVis } from "@/components/vis/ProofVis";
import { RouteVis, frame } from "@/components/vis/RouteVis";
import { clamp01 } from "@/components/vis/core";

/** A project's picture, which loops until the visitor takes hold of it. */
const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export function TryIt({ work, film = false }: { work: Work; film?: boolean }) {
  const { slug, caption } = work;
  const [footage, setFootage] = useState(false);
  const [touched, setTouched] = useState(false);
  const [round, setRound] = useState(0);
  const [units, setUnits] = useState(43600);
  const [position, setPosition] = useState(1);
  const [pickedUp, setPickedUp] = useState(false);
  const [result, setResult] = useState("");

  const scrubUnits = (v: number) => {
    setUnits(Math.round(v / 100) * 100);
    setTouched(true);
  };
  const scrubPlay = (v: number) => {
    setPosition(v);
    setTouched(true);
  };
  // Dragging across the picture moves the same value as the slider beneath it.
  const across = (e: MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    if (slug === "marginguard") scrubUnits(clamp01((x - 0.1) / 0.84) * 80000);
    if (slug === "routevision") scrubPlay(clamp01((x - 0.1) / 0.8));
  };
  const draggable = slug === "marginguard" || (slug === "routevision" && !footage);
  const replay = () => {
    setTouched(false);
    setUnits(43600);
    setPosition(1);
    setPickedUp(false);
    setResult("");
    setRound(round + 1);
  };

  const contract = spec(units);
  const actual = impl(units);

  return (
    <figure className="try">
      <div
        className={"art art-" + slug}
        style={{ viewTransitionName: slug }}
        data-drag={draggable || undefined}
        onClick={draggable ? across : undefined}
        onPointerMove={
          draggable
            ? (e: PointerEvent<HTMLDivElement>) => e.buttons === 1 && across(e)
            : undefined
        }
      >
        <div>
          {footage && (
            <img
              src="/tracking.webp"
              alt="Receiver marked by a tracking box and trajectory on football footage"
            />
          )}
          {slug === "marginguard" && <ProofVis units={touched ? units : undefined} />}
          {slug === "routevision" && !footage && <RouteVis position={touched ? position : undefined} />}
          {slug === "flowstate" && <ContextVis pickedUp={touched ? pickedUp : undefined} />}
          {slug === "listed" && (
            <ListedVis
              key={round}
              interactive
              onPick={(text) => {
                setTouched(true);
                setResult(text);
              }}
            />
          )}
        </div>
      </div>
      <figcaption>
        {footage ? "RouteVision tracking a receiver on game footage." : caption}
      </figcaption>
      {film && (
        <div className="views" role="group" aria-label="What to show">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={footage === v}
              onClick={() => setFootage(v)}
            >
              {v ? "Game film" : "Interactive play"}
            </button>
          ))}
        </div>
      )}

      <div className="controls" hidden={footage}>
        {slug === "marginguard" && (
          <>
            <label htmlFor="units">
              Monthly usage · {units.toLocaleString("en-US")} units
            </label>
            <input
              id="units"
              type="range"
              min={0}
              max={80000}
              step={100}
              value={units}
              onChange={(e) => scrubUnits(+e.target.value)}
            />
            <output htmlFor="units" className="bill">
              <span>
                Contract <b>{usd(contract)}</b>
              </span>
              <span>
                Generated code <b>{usd(actual)}</b>
              </span>
              <span>
                Undercharge <b>{usd((contract - actual))}</b>
              </span>
            </output>
          </>
        )}
        {slug === "routevision" && (
          <>
            <label htmlFor="play">Drag through the play</label>
            <input
              id="play"
              type="range"
              min={0}
              max={100}
              value={Math.round(position * 100)}
              onChange={(e) => scrubPlay(+e.target.value / 100)}
            />
            <output htmlFor="play">
              {touched
                ? `Receiver to defender: ${frame(position, clamp01(position / 0.15)).sep.toFixed(1)} yd`
                : "Watch the gap open at the break."}
            </output>
          </>
        )}
        {slug === "listed" && (
          <p aria-live="polite">{result || "Pick the one you would watch again."}</p>
        )}
        {slug === "flowstate" && (
          <>
            <button
              type="button"
              role="switch"
              aria-checked={pickedUp}
              className="switch"
              onClick={() => {
                setPickedUp(!pickedUp);
                setTouched(true);
              }}
            >
              <i aria-hidden />
              Pick up the phone
            </button>
            <p aria-live="polite">
              {touched ? (pickedUp ? "Session paused." : "Session running.") : ""}
            </p>
          </>
        )}
        {touched && (
          <button type="button" className="replay" onClick={replay}>
            Play again
          </button>
        )}
      </div>
    </figure>
  );
}
