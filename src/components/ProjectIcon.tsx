import type { ProjectSlug } from "@/lib/projects";

/** App-style marks. Each is drawn on a 48 grid and carries its own world colour. */
export function ProjectIcon({ slug, className }: { slug: ProjectSlug; className?: string }) {
  switch (slug) {
    case "listed":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="oklch(0.2 0.045 335)" />
          <rect x="11" y="13" width="26" height="6.5" rx="3.25" fill="oklch(0.76 0.16 45)" />
          <rect x="11" y="22" width="19" height="6.5" rx="3.25" fill="oklch(0.97 0.008 335)" fillOpacity="0.88" />
          <rect x="11" y="31" width="11" height="6.5" rx="3.25" fill="oklch(0.97 0.008 335)" fillOpacity="0.42" />
        </svg>
      );
    case "routevision":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="oklch(0.4 0.085 152)" />
          <path
            d="M14 36V26.5q0-4.5 4-8L32 12"
            fill="none"
            stroke="oklch(0.9 0.17 100)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="11.5" r="4" fill="oklch(0.9 0.17 100)" />
          <circle cx="14" cy="36" r="2.6" fill="oklch(0.97 0.012 150)" />
        </svg>
      );
    case "marginguard":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="oklch(0.46 0.19 264)" />
          <path
            d="M10.5 35H19V28H27V20H35.5"
            fill="none"
            stroke="oklch(0.985 0.005 264)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="36" cy="13" r="4.2" fill="oklch(0.8 0.16 58)" />
          <path d="M36 15.5v-5" stroke="oklch(0.46 0.19 264)" strokeWidth="0" />
        </svg>
      );
    case "flowstate":
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect width="48" height="48" rx="12" fill="oklch(0.93 0.035 292)" />
          <circle cx="24" cy="24" r="11" fill="none" stroke="oklch(0.48 0.18 292)" strokeOpacity="0.22" strokeWidth="4" />
          <path
            d="M24 13a11 11 0 0 1 9.5 16.5"
            fill="none"
            stroke="oklch(0.48 0.18 292)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2.6" fill="oklch(0.48 0.18 292)" />
        </svg>
      );
  }
}
