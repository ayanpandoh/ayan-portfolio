"use client";

import { useEffect } from "react";

/**
 * Sheets stick and stack. As the next sheet slides over one, we expose how
 * covered it is (0..1) as --cover, which the CSS turns into a slight scale-down
 * and dim. Pure CSS variables, one rAF-throttled scroll handler.
 */
export function StackController() {
  useEffect(() => {
    const sheets = Array.from(document.querySelectorAll<HTMLElement>(".sheet"));
    if (!sheets.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 1024px) and (min-height: 720px)");
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      sheets.forEach((sheet, i) => {
        const next = sheets[i + 1] ?? document.querySelector<HTMLElement>(".about");
        if (!next || reduce.matches || !wide.matches) {
          sheet.style.setProperty("--cover", "0");
          return;
        }
        const top = next.getBoundingClientRect().top;
        const cover = Math.min(1, Math.max(0, 1 - top / vh));
        sheet.style.setProperty("--cover", cover.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
