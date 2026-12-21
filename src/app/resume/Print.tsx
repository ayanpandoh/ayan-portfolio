"use client";
export function Print() {
  return (
    <button className="jump" onClick={() => window.print()}>
      Print or save as PDF ↗
    </button>
  );
}
