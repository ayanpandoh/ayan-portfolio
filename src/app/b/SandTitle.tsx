"use client";
import { useEffect, useRef } from "react";

// Wrong guesses first, then the name. The last one is the real heading.
const WORDS = ["Paul Atreides", "Lisan al-Gaib", "Ayan Pandoh"];
const COLORS = ["#a8917a", "#c39a68", "#f8e8cc"];
// Milliseconds at which grains set off for each word, and when the type takes over.
const LEAVE = [0, 1300, 2500];
const DONE = 3900;

function Letters({ word }: { word: string }) {
  return word.split(" ").map((part) => (
    <span className="word" key={part}>
      {[...part].map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  ));
}

export function SandTitle() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!,
      canvas = el.querySelector("canvas")!,
      ctx = canvas.getContext("2d");
    if (!ctx || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let frame = 0,
      cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const area = canvas.getBoundingClientRect();
      const lite = navigator.hardwareConcurrency <= 4;
      const gap = lite ? 4 : 3;
      // Read each word's grain positions from its own laid out letters.
      const shapes = [...el.querySelectorAll<HTMLElement>("[data-word]")].map((line) => {
        const sheet = document.createElement("canvas");
        sheet.width = Math.round(area.width);
        sheet.height = Math.round(area.height);
        const pen = sheet.getContext("2d", { willReadFrequently: true })!;
        const style = getComputedStyle(line);
        pen.font = `${style.fontWeight} ${style.fontSize} Hanken, sans-serif`;
        pen.textBaseline = "middle";
        line.querySelectorAll<HTMLElement>(".word > span").forEach((s) => {
          const r = s.getBoundingClientRect();
          pen.fillText(s.textContent!.toUpperCase(), r.left - area.left, r.top - area.top + r.height / 2);
        });
        const data = pen.getImageData(0, 0, sheet.width, sheet.height).data;
        const points: [number, number][] = [];
        for (let y = 0; y < sheet.height; y += gap)
          for (let x = 0; x < sheet.width; x += gap)
            if (data[(y * sheet.width + x) * 4 + 3] > 120) points.push([x, y]);
        // Left to right, so the wind carries grains across to their next letter.
        return points.sort((a, b) => a[0] - b[0]);
      });
      // The heading comes first in the page but is the last word shown.
      shapes.push(shapes.shift()!);
      const count = Math.max(...shapes.map((s) => s.length));
      if (!count) return;
      const ratio = Math.min(2, devicePixelRatio);
      canvas.width = area.width * ratio;
      canvas.height = area.height * ratio;
      ctx.scale(ratio, ratio);
      const grains = Array.from({ length: count }, (_, i) => {
        const at = shapes.map((s) => s[Math.floor((i / count) * s.length)]);
        return {
          path: [[at[0][0] - 180 - Math.random() * 380, at[0][1] + (Math.random() - 0.3) * 130], ...at],
          lag: Math.random() * 260,
          lift: (Math.random() - 0.65) * 90,
          size: 1.3 + Math.random() * 1.3,
        };
      });
      // Line up with the CSS clock that reveals the real heading.
      const elapsed = () =>
        (el.querySelector("h1 .word > span")!.getAnimations()[0]?.currentTime as number | undefined) ?? DONE + 500;
      const draw = () => {
        const t = elapsed();
        ctx.clearRect(0, 0, area.width, area.height);
        if (t >= DONE + 500) return;
        const word = t < LEAVE[1] ? 0 : t < LEAVE[2] ? 1 : 2;
        ctx.fillStyle = COLORS[word];
        ctx.globalAlpha = Math.max(0, Math.min(1, t / 250, (DONE + 500 - t) / 500));
        for (const g of grains) {
          const p = Math.min(1, Math.max(0, (t - LEAVE[word] - g.lag) / 760));
          const e = 1 - (1 - p) ** 4;
          const [ax, ay] = g.path[word],
            [bx, by] = g.path[word + 1];
          const gust = Math.sin(p * Math.PI);
          ctx.fillRect(ax + (bx - ax) * e + gust * 34, ay + (by - ay) * e + gust * g.lift, g.size, g.size);
        }
        frame = requestAnimationFrame(draw);
      };
      draw();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="title" ref={box}>
      <h1 aria-label="Ayan Pandoh">
        <span aria-hidden data-word>
          <Letters word={WORDS[2]} />
        </span>
      </h1>
      {WORDS.slice(0, 2).map((w) => (
        <span className="ghost" aria-hidden data-word key={w}>
          <Letters word={w} />
        </span>
      ))}
      <canvas aria-hidden />
    </div>
  );
}
