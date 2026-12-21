import type { Work } from "@/lib/brand";

export function Facts({ work }: { work: Work }) {
  return (
    <dl className="facts">
      {work.details.map(([label, detail]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
