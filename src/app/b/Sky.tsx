"use client";
import { useEffect, useRef } from "react";
import { useStill } from "../showcase/useStill";

const rand = (i: number, k: number) => Math.abs(Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;

/** One four-winged flyer, original to this site. Wings beat as two blurred poses. */
function flyer(g: CanvasRenderingContext2D, x: number, y: number, s: number, t: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.rotate(-0.05 + Math.sin(t) * 0.02);
  g.fillStyle = "#96694a";
  g.strokeStyle = "#96694a";
  for (const [root, lean] of [[6, -0.45], [-6, 0.5]]) {
    for (const side of [-1, 1]) {
      for (const lag of [0, 0.7]) {
        const beat = Math.sin(t * 38 + lag) * 0.32 * side + lean * side * 0.35;
        g.globalAlpha = lag ? 0.3 : 0.8;
        g.save();
        g.translate(root, -2);
        g.rotate(beat + (side < 0 ? Math.PI + 0.2 : -0.2));
        g.beginPath();
        g.moveTo(0, -1.4);
        g.lineTo(54, -1);
        g.lineTo(46, 3.4);
        g.lineTo(6, 2.4);
        g.fill();
        g.restore();
      }
    }
  }
  g.globalAlpha = 1;
  g.beginPath();
  g.ellipse(2, 0, 17, 6, 0, 0, 7);
  g.moveTo(-12, -3);
  g.lineTo(-38, -1);
  g.lineTo(-44, -9);
  g.lineTo(-37, 2);
  g.lineTo(-12, 3);
  g.fill();
  g.fillStyle = "#e1a54d";
  g.fillRect(11, -3, 6, 2);
  g.restore();
}

export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const still = useStill();

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d");
    if (!g) return;
    let w = 0, h = 0, raf = 0, last = 0;
    const pointer = { x: -999, y: -999 };
    const motes = Array.from({ length: 70 }, (_, i) => ({ x: rand(i, 1), y: rand(i, 2), vx: 0, vy: 0 }));

    const size = () => {
      const k = Math.min(1.5, devicePixelRatio);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * k;
      canvas.height = h * k;
      g.setTransform(k, 0, 0, k, 0, 0);
      draw(0);
    };
    function draw(t: number) {
      g!.clearRect(0, 0, w, h);
      g!.fillStyle = "#f5e5cb";
      for (let i = 0; i < 80; i++) {
        g!.globalAlpha = 0.14 + rand(i, 3) * 0.34 + (still ? 0 : Math.sin(t * 1.3 + i) * 0.08);
        const r = rand(i, 4) > 0.92 ? 2 : 1;
        g!.fillRect(rand(i, 5) * w, rand(i, 6) * h, r, r);
      }
      if (still) return void (g!.globalAlpha = 1);
      g!.fillStyle = "#e1a54d";
      motes.forEach((m, i) => {
        const dx = m.x * w - pointer.x, dy = m.y * h - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < 130 && d > 1) {
          m.vx += ((dx / d) * (130 - d)) / 90000;
          m.vy += ((dy / d) * (130 - d)) / 60000;
        }
        m.vx *= 0.94;
        m.vy *= 0.94;
        m.x = (m.x + 0.0004 + rand(i, 7) * 0.0009 + m.vx + 1) % 1;
        m.y = (m.y + Math.sin(t * 0.7 + i) * 0.0003 + m.vy + 1) % 1;
        g!.globalAlpha = 0.2 + rand(i, 8) * 0.45;
        g!.fillRect(m.x * w, m.y * h, 2 + rand(i, 9) * 3, 1.4);
      });
      g!.globalAlpha = 1;
      // Crosses once every 34 seconds, taking 15.
      const pass = (t + 26) % 34;
      if (pass < 15) flyer(g!, -80 + (pass / 15) * (w + 160), h * 0.15 - pass * 2 + Math.sin(pass) * 8, w < 700 ? 0.55 : 0.85, t);
    }
    function frame(ms: number) {
      raf = requestAnimationFrame(frame);
      // The cover paints over the sky, so skip the work while it fills the screen.
      if (ms - last < 33 || scrollY < 40) return;
      last = ms;
      draw(ms / 1000);
    }
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    size();
    addEventListener("resize", size);
    addEventListener("pointermove", move, { passive: true });
    if (!still) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
    };
  }, [still]);

  return <canvas ref={ref} className="sky" aria-hidden />;
}
