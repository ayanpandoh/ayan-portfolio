/** A chapter's skyline, drawn by scripts/world.mjs. */
export function Horizon({ name }: { name: "canyon" | "plateau" | "front" | "cliff" | "rest" }) {
  return (
    <div className="horizon" aria-hidden>
      <img src={`/world/${name}.webp`} alt="" width={2000} height={550} loading="lazy" />
    </div>
  );
}
