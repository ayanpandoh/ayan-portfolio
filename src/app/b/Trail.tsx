"use client";
import { useEffect, useRef } from "react";

// A long, low relief crossing the gaps between projects. Only redraw on scroll.
export function Trail({ index }: { index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      g = canvas.getContext("2d");
    if (!g) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const r = canvas.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t =
        still.matches || document.documentElement.hasAttribute("data-still")
          ? 0.48
          : Math.min(
              1,
              Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)),
            );
      const center = 1900 * t - 150;
      g.clearRect(0, 0, 1600, 130);
      const terrain = (x: number) =>
        74 +
        13 * Math.sin(x / 156 + index * 2) +
        10 * Math.cos(x / 318 + index);
      for (let i = 0; i < 19; i++) {
        g.beginPath();
        for (let x = 0; x <= 1600; x += 3) {
          const d = x - center + i * 5;
          const height = Math.exp(-(d * d) / 14500);
          const ripple = Math.cos(d * 0.124) * height * 1.8;
          g.lineTo(
            x,
            terrain(x) +
              i * (1.5 + 0.7 * Math.sin(x / 215)) -
              (42 - i * 1.85) * height +
              ripple,
          );
        }
        g.strokeStyle =
          i === 0 ? "#f29548" : `rgba(216,85,35,${0.72 - i * 0.037})`;
        g.lineWidth = i === 0 ? 2 : 1;
        g.stroke();
      }
      for (let i = 1; i < 540; i++) {
        const x = center - ((i * 79) % 258) + 42;
        const y = terrain(x) - Math.exp(-((x - center) ** 2 / 14500)) * 40;
        g.fillStyle = `rgba(248,164,76,${(i % 9) / 12})`;
        g.fillRect(
          x,
          y - ((i * 17) % 31) * Math.sin(i + center * 0.01) ** 2,
          1 + (i % 4),
          1.6,
        );
      }
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        queue();
        window.addEventListener("scroll", queue, { passive: true });
      } else window.removeEventListener("scroll", queue);
    });
    observer.observe(canvas);
    window.addEventListener("resize", queue);
    window.addEventListener("motionchange", queue);
    still.addEventListener("change", queue);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("motionchange", queue);
      still.removeEventListener("change", queue);
    };
  }, [index]);
  return (
    <canvas
      aria-hidden
      className="trail"
      width="1600"
      height="130"
      ref={ref}
      style={{ transform: index % 2 ? "scaleX(-1)" : "none" }}
    />
  );
}
