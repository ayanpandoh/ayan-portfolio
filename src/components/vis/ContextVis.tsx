"use client";

import { useRef } from "react";
import { ScaleBox, useClock, useTween, seg, ease, lerp } from "./core";

/** A phone is picked up, a camera notices on-device, and the Mac adapts. */
export function ContextVis({ pickedUp }: { pickedUp?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const held = pickedUp !== undefined;
  const clock = useClock(ref, 8600, 0.9, !held);
  // Held by the visitor, the switch plays the same timeline forwards or back.
  const chosen = useTween(pickedUp ? 0.8 : 0.15, 1100);
  const t = held ? chosen : clock;

  const lift = ease(seg(t, 0.2, 0.34));
  const ring = seg(t, 0.34, 0.6);
  const sig = ease(seg(t, 0.4, 0.62));
  const adapt = ease(seg(t, 0.58, 0.72));
  const fade = 1 - seg(t, 0.95, 1);
  const phone = { x: lerp(312, 296, lift), y: lerp(126, 96, lift), r: lerp(0, -14, lift) };

  const rows = [
    { name: "Docs", y: 0, locked: false },
    { name: "Messages", y: 1, locked: true },
    { name: "Video", y: 2, locked: true },
  ];

  return (
    <div ref={ref} style={{ opacity: fade }}>
      <ScaleBox>
        <svg viewBox="0 0 400 300" width="400" height="300" style={{ display: "block", color: "var(--vis-ink)" }} aria-hidden="true">
          {/* camera cone */}
          <polygon points="200,18 74,214 326,214" fill="currentColor" fillOpacity="0.05" />
          <line x1="200" y1="18" x2="74" y2="214" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 5" />
          <line x1="200" y1="18" x2="326" y2="214" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 5" />
          <rect x="188" y="8" width="24" height="12" rx="4" fill="currentColor" />
          <circle cx="200" cy="14" r="3" fill="var(--vis-bg)" />
          <text x="222" y="18" fontSize="9.5" fill="currentColor" fillOpacity="0.62" fontFamily="var(--font-mono), monospace">
            on-device
          </text>

          {/* laptop */}
          <g transform="translate(96 150)">
            <rect width="170" height="108" rx="9" fill="var(--vis-bg)" stroke="currentColor" strokeWidth="1.8" />
            <rect x="0" y="0" width="170" height="18" rx="9" fill="currentColor" fillOpacity="0.08" />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={12 + i * 9} cy="9" r="2.4" fill="currentColor" fillOpacity="0.35" />
            ))}
            {rows.map((r) => {
              const dim = r.locked ? adapt : 0;
              return (
                <g key={r.name} transform={`translate(14 ${32 + r.y * 24})`} opacity={1 - dim * 0.62}>
                  <rect width="142" height="18" rx="5" fill="currentColor" fillOpacity={0.07} />
                  <text x="9" y="12.5" fontSize="10.5" fontWeight="600" fill="currentColor" fontFamily="var(--font-sans), sans-serif">
                    {r.name}
                  </text>
                  {r.locked && (
                    <g opacity={dim} transform="translate(120 4)">
                      <rect x="0" y="5" width="10" height="7.5" rx="2" fill="var(--vis-accent)" />
                      <path d="M2.2 5V3.6a2.8 2.8 0 0 1 5.6 0V5" fill="none" stroke="var(--vis-accent)" strokeWidth="1.5" />
                    </g>
                  )}
                </g>
              );
            })}
            <g transform="translate(118 84)" opacity={0.35 + adapt * 0.65}>
              <circle cx="14" cy="10" r="9" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
              <circle cx="14" cy="10" r="9" fill="none" stroke="var(--vis-accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${lerp(28, 45, adapt)} 60`} transform="rotate(-90 14 10)" />
            </g>
            <path d="M-18 112h206l-10 8H-8z" fill="currentColor" fillOpacity="0.16" />
          </g>

          {/* phone */}
          <g transform={`translate(${phone.x} ${phone.y}) rotate(${phone.r})`}>
            <rect width="36" height="68" rx="8" fill="var(--vis-bg)" stroke={lift > 0.5 ? "var(--vis-accent)" : "currentColor"} strokeWidth="2" />
            <rect x="12" y="5" width="12" height="3" rx="1.5" fill="currentColor" fillOpacity="0.3" />
            <rect x="7" y="16" width="22" height="3" rx="1.5" fill="currentColor" fillOpacity="0.14" />
            <rect x="7" y="24" width="16" height="3" rx="1.5" fill="currentColor" fillOpacity="0.14" />
          </g>
          {ring > 0 && ring < 1 && (
            <circle cx={phone.x + 18} cy={phone.y + 34} r={20 + ring * 36} fill="none" stroke="var(--vis-accent)" strokeWidth="1.6" strokeOpacity={1 - ring} />
          )}

          {/* signal from phone to laptop */}
          <path
            d={`M${phone.x + 6} ${phone.y + 60} C ${phone.x - 30} ${phone.y + 110}, 250 ${210}, 246 188`}
            fill="none"
            stroke="var(--vis-accent)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="4 6"
            strokeDashoffset={-t * 220}
            opacity={sig}
          />
          <g opacity={adapt} transform="translate(20 270)">
            <rect width="156" height="22" rx="11" fill="var(--vis-ink)" />
            <text x="78" y="14.8" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--vis-bg)" fontFamily="var(--font-sans), sans-serif">
              Session paused
            </text>
          </g>
        </svg>
      </ScaleBox>
    </div>
  );
}
