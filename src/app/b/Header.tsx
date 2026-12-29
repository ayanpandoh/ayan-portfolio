"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brand, portfolioOrder } from "@/lib/brand";
import { published } from "@/lib/journal";

const stops = [
  ["experience", "Experience"],
  ["work", "Projects"],
  ["research", "Research"],
  ["skills", "Skills"],
  ["about", "About"],
  ["contact", "Contact"],
] as const;

export function Header() {
  const path = usePathname();
  const home = path === "/" || path === "/b";
  // Case studies walk on from Projects, a quarter of a leg each.
  const project = portfolioOrder.findIndex((w) => path === "/work/" + w.slug);
  const host = home ? 0 : project >= 0 ? 1 : -1;
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  // On the home page the walker waits until the cover has scrolled away.
  const [past, setPast] = useState(false);
  const [section, setSection] = useState("");
  const walking = host >= 0 && (!home || past);

  useEffect(() => {
    const head = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const links = head.querySelectorAll<HTMLElement>(".stops > a");
    let frame = 0;
    function place() {
      frame = 0;
      const root = document.documentElement;
      const end = root.scrollHeight - innerHeight;
      // Scroll position at which the walker reaches each section.
      const marks = home
        ? stops.map(([id]) => {
            const el = document.getElementById(id)!;
            const top = el.getBoundingClientRect().top + scrollY;
            return Math.min(end - 2, top - head.offsetHeight - 40);
          })
        : [];
      const reached = marks.filter((mark) => scrollY >= mark).length - 1;
      setScrolled(scrollY > 8);
      setPast(reached >= 0);
      setSection(reached >= 0 ? stops[reached][0] : "");
      if (host < 0) return;
      const fixed = still.matches || root.hasAttribute("data-still");
      let at = 0;
      if (!home) {
        const read = fixed || end <= 0 ? 0 : Math.min(1, scrollY / end);
        at = host + (project + read) / portfolioOrder.length;
      } else if (reached >= 0) {
        const next = marks[reached + 1];
        at =
          fixed || next === undefined
            ? reached
            : reached + (scrollY - marks[reached]) / (next - marks[reached]);
      }
      // Narrow screens drop some links; the walker waits on the one before.
      const centre = (i: number) => {
        while (i > 0 && !links[i].offsetWidth) i--;
        return links[i].getBoundingClientRect().left + links[i].offsetWidth / 2;
      };
      const from = centre(Math.floor(at));
      const x = from + (centre(Math.ceil(at)) - from) * (at - Math.floor(at));
      head.style.setProperty("--walk", x - centre(host) + "px");
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(place);
    };
    const size = new ResizeObserver(queue);
    size.observe(document.body);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("motionchange", queue);
    still.addEventListener("change", queue);
    document.fonts.ready.then(queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      size.disconnect();
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      removeEventListener("motionchange", queue);
      still.removeEventListener("change", queue);
    };
  }, [home, host, project]);

  return (
    <header
      ref={ref}
      data-solid={scrolled || undefined}
      data-walking={walking || undefined}
    >
      <a href="/#top" aria-label={brand.name}>
        <svg
          width="48"
          height="26"
          viewBox="0 0 48 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M2 24 14 3 26 24M8 15H20M29 25V4H39a6 6 0 0 1 0 12H29" />
        </svg>
      </a>
      <nav aria-label="Main">
        <div className="stops">
          {stops.map(([id, label], i) => (
            <a
              key={id}
              href={"/#" + id}
              aria-current={
                home && section === id
                  ? "location"
                  : id === "work" && project >= 0
                    ? "true"
                    : undefined
              }
            >
              {label}
              {i === host && (
                <svg
                  className="hiker"
                  viewBox="-33 -41 44 46"
                  fill="currentColor"
                  aria-hidden
                >
                  <ellipse cy="-35" rx="4.5" ry="5" />
                  <path d="M-4 -31L5 -31 10 -9 5 -9 6 4 3 4 0 -9 -5 3 -8 2 -6 -12 -13 -9Z" />
                  <path d="M-2 -30Q-18 -28 -32 -32Q-25 -29 -13 -27L-28 -26 -4 -25Z" />
                  <path d="M5 -27L13 -15 10 -15 3 -21Z" />
                </svg>
              )}
            </a>
          ))}
        </div>
        {published.length > 0 && <a href="/journal">Journal</a>}
        <a
          className="toResume"
          href="/Ayan_Pandoh.pdf"
        >
          Resume
        </a>
      </nav>
    </header>
  );
}
