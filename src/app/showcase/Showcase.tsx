import type { Work } from "@/lib/brand";
import { Flowstate } from "./Flowstate";
import { Listed } from "./Listed";
import { MarginGuard } from "./MarginGuard";
import { RouteVision } from "./RouteVision";
import "./showcase.css";

const DEMOS = { listed: Listed, routevision: RouteVision, marginguard: MarginGuard, flowstate: Flowstate };

export function Showcase({ slug }: { slug: Work["slug"] }) {
  const Demo = DEMOS[slug];
  return (
    <div className={"show show-" + slug} style={{ viewTransitionName: slug }}>
      <Demo />
    </div>
  );
}
