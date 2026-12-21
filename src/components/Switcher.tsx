import Link from "next/link";
import "./switcher.css";

/** Prototype chrome only: jump between the three directions. */
export function Switcher({ current }: { current: "a" | "b" | "c" }) {
  return (
    <nav className="proto-switch" aria-label="Prototype directions">
      {(["a", "b", "c"] as const).map((k) => (
        <Link key={k} href={`/${k}`} data-on={k === current} aria-current={k === current ? "page" : undefined}>
          {k.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
