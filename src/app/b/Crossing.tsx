"use client";
import { useEffect, useRef, useState } from "react";
import { roles } from "@/lib/profile";
import { loadBurrower, smooth, traverse } from "./burrower";

const tracks = [0.13, 0.42, 0.68];
// A brief surfacing near the first stop, then the full breach.
const arches = [
  { apex: 400, half: 200, peak: 0.55 },
  { apex: 930, half: 315, peak: 2 },
];
// After the last role the wake leaves the ridge and runs for the horizon.
const TURN = 0.76;
function ridge(u: number) {
  return 794 - 98 * u + 35 * Math.sin(u * 12) - Math.max(0, u - 0.7) * 170;
}
// A track seen in perspective: it narrows, fades and throws less dust with distance.
function recede(g: CanvasRenderingContext2D, far: number, t: number) {
  if (far <= 0) return;
  const x0 = TURN * 1600,
    y0 = ridge(TURN);
  const at = (s: number) => {
    const n = 1 - s;
    const bend = (a: number, b: number, c: number, d: number) =>
      n * n * n * a + 3 * n * n * s * b + 3 * n * s * s * c + s * s * s * d;
    return {
      x: bend(x0, 1600, 1250, 1480),
      y: bend(y0, y0 - 14, 650, 603),
      w: 30 * n ** 1.5 + 2.5,
    };
  };
  g.save();
  // Separate slumped ridges, not one stroke, so it reads as churned sand.
  for (let k = 0; k < 30; k++) {
    const s = 1 - (1 - k / 30) ** 1.35;
    if (s > far) break;
    const p = at(s),
      w = p.w * (1 + 0.25 * Math.sin(k * 2.4)),
      lift = w * (0.34 + 0.16 * Math.sin(k * 1.7));
    const x = p.x + Math.sin(k * 3.1) * w * 0.3,
      y = p.y;
    g.fillStyle = "#5d1c10";
    g.globalAlpha = 0.55;
    g.beginPath();
    g.ellipse(x + w * 0.2, y + w * 0.14, w * 1.15, w * 0.22, -0.08, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.95;
    g.fillStyle = "#c4501f";
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.15, y - lift * 1.7, x + w, y);
    g.quadraticCurveTo(x, y + w * 0.12, x - w, y);
    g.fill();
    g.strokeStyle = "#ffcd7a";
    g.lineWidth = Math.max(1, w * 0.09);
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.15, y - lift * 1.7, x + w, y);
    g.stroke();
  }
  g.globalAlpha = 1;
  const tip = at(far);
  for (let i = 0; i < 9; i++) {
    const age = (t * 0.45 + i * 0.618) % 1,
      size = tip.w * (0.5 + age * 1.1) + 4;
    const x = tip.x - age * tip.w * 1.4 + ((i % 3) - 1) * tip.w * 0.5,
      y = tip.y - age * (tip.w * 1.5 + 12);
    const dust = g.createRadialGradient(x, y, 0, x, y, size);
    dust.addColorStop(0, "#ffc271");
    dust.addColorStop(1, "#ffc27100");
    g.globalAlpha = (1 - age) * 0.6;
    g.fillStyle = dust;
    g.fillRect(x - size, y - size, size * 2, size * 2);
  }
  g.restore();
}
/** The crossing: a strip of desert whose worm moves as the page does. */
export function Crossing() {
  const root = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [egg, show] = useState(false);

  useEffect(() => {
    const el = root.current!,
      canvas = surface.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const lite = navigator.hardwareConcurrency <= 4;
    const planes = loadBurrower();
    let raf = 0,
      last = 0,
      inView = false,
      cursor = 0.62;
    const still = () => reduce.matches || document.documentElement.hasAttribute("data-still");

    function paint(time: number) {
      const head = cursor,
        t = time / 1000;
      const aspect = canvas.clientWidth / canvas.clientHeight / 1.6;
      const radius = Math.min(85, 78 / aspect);
      ctx!.clearRect(0, 0, 1600, 1000);
      for (let j = 0; j < 5; j++) {
        ctx!.beginPath();
        for (let x = 0; x <= Math.min(head, TURN) * 1600; x += 3) {
          const u = x / 1600;
          ctx!.lineTo(x, ridge(u) + j * (6 + Math.sin(u * 37) * 2) * (1 - u));
        }
        ctx!.strokeStyle = j === 0 ? "#ffcd7a" : "rgba(255,167,78,.36)";
        ctx!.lineWidth = j === 0 ? 2.5 : 1.4;
        ctx!.stroke();
      }
      recede(ctx!, Math.min(1, Math.max(0, (head - TURN) / 0.36)), t);
      // The body drains out of the last arch as the wake takes over.
      traverse(ctx!, planes, {
        head: head * 1600 + Math.max(0, head - TURN) * 1700,
        apex: 930,
        half: 315,
        arches,
        joints: lite ? 48 : 60,
        step: lite ? 0.27 : 0.216,
        supple: 1,
        bulge: 1 - smooth((head - TURN) / 0.08),
        aspect,
        radius,
        surface: (x) => ridge(x / 1600),
      }, t, lite);
    }
    function frame(time: number) {
      if (!inView || document.hidden || still()) return;
      raf = requestAnimationFrame(frame);
      if (time - last < (lite ? 55 : 32)) return;
      const dt = Math.min(64, time - last);
      last = time;
      const r = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      const target = tracks[0] + progress * 1.02;
      cursor += (target - cursor) * (1 - Math.exp(-dt / 110));
      paint(time);
    }
    function restart() {
      cancelAnimationFrame(raf);
      if (!inView || document.hidden) return;
      if (!still()) raf = requestAnimationFrame(frame);
      else {
        // One still frame, mid-breach.
        cursor = 0.62;
        Promise.all(planes.map((p) => p.decode().catch(() => {}))).then(() => paint(0));
      }
    }
    const watcher = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      restart();
    });
    watcher.observe(el);
    reduce.addEventListener("change", restart);
    addEventListener("motionchange", restart);
    addEventListener("resize", restart);
    document.addEventListener("visibilitychange", restart);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(raf);
      reduce.removeEventListener("change", restart);
      removeEventListener("motionchange", restart);
      removeEventListener("resize", restart);
      document.removeEventListener("visibilitychange", restart);
    };
  }, []);

  return (
    <div className="crossing" ref={root}>
      <div className="vista">
        <div className="near" aria-hidden />
        <canvas width={1600} height={1000} ref={surface} aria-hidden />
        {roles.map((r, i) => (
          <a
            key={r.id}
            className="mark"
            href={"#" + r.id}
            style={{ left: `${tracks[i] * 100}%`, top: `${ridge(tracks[i]) / 10}%` }}
          >
            <span className="rig" aria-hidden>
              <img src="/desert/thumper-body.svg" alt="" width={300} height={600} />
              <img className="weight" src="/desert/thumper-weight.svg" alt="" width={300} height={600} />
            </span>
            <span className="name">{r.mark}</span>
          </a>
        ))}
      </div>
      <button
        type="button"
        className="eclipse"
        aria-label="Look closer at the sun"
        aria-expanded={egg}
        onClick={() => show(!egg)}
      >
        {egg && <span>Lisan al-Gaib</span>}
      </button>
    </div>
  );
}
