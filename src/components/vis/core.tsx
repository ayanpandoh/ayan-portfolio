"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";

/** Renders children on a fixed 400x300 stage and scales it to the parent's width. */
export function ScaleBox({ children, w = 400, h = 300 }: { children: ReactNode; w?: number; h?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / w));
    ro.observe(el);
    setS(el.getBoundingClientRect().width / w);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} style={{ width: "100%", aspectRatio: `${w} / ${h}`, position: "relative", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: w,
          height: h,
          transform: `scale(${s})`,
          transformOrigin: "0 0",
          visibility: s ? "visible" : "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** 0..1 loop clock that only runs while on screen and honours reduced motion. */
export function useClock(ref: RefObject<Element | null>, period = 7000, still = 0.82, run = true) {
  const inView = useInView(ref, "80px");
  const reduced = useReducedMotion();
  const [t, setT] = useState(still);
  useEffect(() => {
    if (!run || !inView || reduced) {
      setT(still);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setT(((now - start) % period) / period);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, inView, reduced, period, still]);
  return t;
}

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Eases toward a target the visitor chose; jumps there when motion is reduced. */
export function useTween(target: number, ms = 900) {
  const reduced = useReducedMotion();
  const [value, set] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    const a = from.current;
    let raf = requestAnimationFrame(function tick(now) {
      const k = clamp01((now - start) / ms);
      from.current = lerp(a, target, k);
      set(from.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, ms, reduced]);
  return reduced ? target : value;
}
