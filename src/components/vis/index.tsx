"use client";

import type { CSSProperties } from "react";
import type { Work } from "@/lib/brand";
import { RouteVis } from "./RouteVis";
import { ProofVis } from "./ProofVis";
import { ListedVis } from "./ListedVis";
import { ContextVis } from "./ContextVis";

/** Theme with --vis-ink / --vis-bg / --vis-accent on a parent (or via `style`). */
export function Vis({ slug, style }: { slug: Work["slug"]; style?: CSSProperties }) {
  return (
    <div style={style}>
      {slug === "routevision" && <RouteVis />}
      {slug === "marginguard" && <ProofVis />}
      {slug === "listed" && <ListedVis />}
      {slug === "flowstate" && <ContextVis />}
    </div>
  );
}
