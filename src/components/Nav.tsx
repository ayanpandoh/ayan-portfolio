"use client";

import { useEffect } from "react";
import { site } from "@/lib/projects";

/** Keeps the fixed nav legible: reads the tone of whatever section sits under it. */
export function Nav() {
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            document.body.dataset.tone = el.dataset.tone;
            const bg = getComputedStyle(el).backgroundColor;
            const solid = bg && !/rgba?\(0, 0, 0, 0\)|transparent/.test(bg);
            document.body.style.setProperty("--nav-bg", solid ? bg : "var(--ground)");
          }
        }
      },
      { rootMargin: "0px 0px -94% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <header className="nav">
      <a href="#top" className="nav-mark" aria-label={`${site.name}, back to top`}>
        {site.name}
      </a>
      <nav className="nav-links" aria-label="Primary">
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href={`mailto:${site.email}`}>Contact</a>
      </nav>
    </header>
  );
}
