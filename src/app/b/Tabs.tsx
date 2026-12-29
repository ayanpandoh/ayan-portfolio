"use client";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export function Tabs({ label, tabs }: { label: string; tabs: [name: string, panel: ReactNode][] }) {
  const [on, setOn] = useState(0);
  const id = useId();
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (on + step + tabs.length) % tabs.length;
    setOn(next);
    e.currentTarget.querySelectorAll("button")[next].focus();
  };
  return (
    <div className="study">
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={key}>
        {tabs.map(([name], i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`${id}-t${i}`}
            aria-controls={`${id}-p${i}`}
            aria-selected={i === on}
            tabIndex={i === on ? 0 : -1}
            onClick={() => setOn(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {tabs.map(([name, panel], i) => (
        <div key={name} className="panel" role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== on}>
          {panel}
        </div>
      ))}
    </div>
  );
}
