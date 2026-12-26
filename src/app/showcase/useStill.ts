"use client";
import { useEffect, useState } from "react";

/** True when the visitor has paused the site or asked their system for less motion. */
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(query.matches || document.documentElement.hasAttribute("data-still"));
    read();
    query.addEventListener("change", read);
    window.addEventListener("motionchange", read);
    return () => {
      query.removeEventListener("change", read);
      window.removeEventListener("motionchange", read);
    };
  }, []);
  return still;
}
