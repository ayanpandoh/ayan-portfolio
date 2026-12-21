import { useId } from "react";

export type Film = {
  id: string;
  title: string;
  year: number;
  kind: "sun" | "city" | "wave" | "orchard" | "bus" | "road";
  a: string; // top colour
  b: string; // bottom colour
  c: string; // accent
};

/** Original poster art for fictional titles, drawn in SVG. No third-party artwork. */
export const FILMS: Film[] = [
  { id: "harbor", title: "Harbor Light", year: 2023, kind: "sun", a: "oklch(0.78 0.12 60)", b: "oklch(0.36 0.1 20)", c: "oklch(0.97 0.05 90)" },
  { id: "meridian", title: "The Quiet Meridian", year: 2021, kind: "city", a: "oklch(0.3 0.08 265)", b: "oklch(0.18 0.05 280)", c: "oklch(0.92 0.06 95)" },
  { id: "bus", title: "Night Bus", year: 2024, kind: "bus", a: "oklch(0.2 0.04 250)", b: "oklch(0.12 0.03 260)", c: "oklch(0.88 0.14 95)" },
  { id: "suns", title: "Paper Suns", year: 2019, kind: "orchard", a: "oklch(0.86 0.09 25)", b: "oklch(0.58 0.15 15)", c: "oklch(0.97 0.03 80)" },
  { id: "salt", title: "Salt Road", year: 2022, kind: "road", a: "oklch(0.84 0.05 220)", b: "oklch(0.5 0.08 235)", c: "oklch(0.98 0.02 100)" },
  { id: "orchard", title: "Glass Orchard", year: 2020, kind: "wave", a: "oklch(0.72 0.12 160)", b: "oklch(0.3 0.07 190)", c: "oklch(0.95 0.07 120)" },
];

export function Poster({ film, className }: { film: Film; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const g = `g${uid}`;
  const { a, b, c, kind } = film;
  return (
    <svg
      viewBox="0 0 120 180"
      className={className}
      role="img"
      aria-label={`Poster for ${film.title}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="120" height="180" fill={`url(#${g})`} />
      {kind === "sun" && (
        <>
          <circle cx="60" cy="86" r="30" fill={c} opacity="0.95" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x="0" y={100 + i * 7} width="120" height={2 + i * 0.9} fill={b} opacity={0.35 + i * 0.1} />
          ))}
          <path d="M0 132 L26 112 L48 128 L70 106 L120 134 V180 H0Z" fill={b} opacity="0.9" />
        </>
      )}
      {kind === "city" && (
        <>
          <circle cx="82" cy="48" r="14" fill={c} />
          <circle cx="88" cy="44" r="12" fill={a} />
          {[
            [6, 98, 16], [24, 82, 14], [40, 108, 12], [54, 70, 18], [74, 94, 14], [90, 78, 12], [104, 104, 14],
          ].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height={180 - y} fill="oklch(0.1 0.03 265)" />
          ))}
          {[[28, 90], [58, 80], [58, 90], [94, 86], [10, 108], [78, 102]].map(([x, y], i) => (
            <rect key={i} x={x} y={y} width="3" height="4" fill={c} opacity="0.85" />
          ))}
        </>
      )}
      {kind === "bus" && (
        <>
          <polygon points="38,112 -6,170 96,170" fill={c} opacity="0.2" />
          <polygon points="52,112 24,170 130,170" fill={c} opacity="0.14" />
          <rect x="30" y="92" width="62" height="28" rx="6" fill="oklch(0.09 0.02 255)" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={35 + i * 11} y="98" width="8" height="9" rx="1.5" fill={c} opacity="0.9" />
          ))}
          <circle cx="44" cy="121" r="5" fill="oklch(0.06 0.02 255)" />
          <circle cx="78" cy="121" r="5" fill="oklch(0.06 0.02 255)" />
          <rect x="0" y="126" width="120" height="54" fill="oklch(0.07 0.02 255)" />
        </>
      )}
      {kind === "orchard" && (
        <>
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3].map((q) => (
              <circle key={`${r}-${q}`} cx={22 + q * 26 + (r % 2) * 13} cy={42 + r * 24} r={9 - r * 0.6} fill={c} opacity={0.9 - r * 0.12} />
            )),
          )}
          <rect x="0" y="136" width="120" height="44" fill={b} opacity="0.85" />
        </>
      )}
      {kind === "road" && (
        <>
          <circle cx="60" cy="74" r="16" fill={c} />
          <polygon points="60,84 0,180 120,180" fill="oklch(0.28 0.04 240)" opacity="0.92" />
          <polygon points="60,84 58,180 62,180" fill={c} opacity="0.9" />
          <polygon points="60,84 30,180 38,180" fill={c} opacity="0.35" />
          <polygon points="60,84 82,180 90,180" fill={c} opacity="0.35" />
        </>
      )}
      {kind === "wave" && (
        <>
          <circle cx="40" cy="52" r="18" fill={c} opacity="0.9" />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M0 ${96 + i * 18} Q 30 ${80 + i * 18} 60 ${96 + i * 18} T 120 ${96 + i * 18} V180 H0Z`}
              fill={b}
              opacity={0.3 + i * 0.2}
            />
          ))}
        </>
      )}
      <text
        x="60"
        y="164"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="700"
        letterSpacing="1.2"
        fill="oklch(0.99 0 0)"
        opacity="0.92"
        style={{ textTransform: "uppercase" }}
      >
        {film.title.length > 15 ? film.title.replace("The ", "") : film.title}
      </text>
    </svg>
  );
}
