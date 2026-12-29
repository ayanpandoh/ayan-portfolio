const PROJECTS = [
  ["marginguard", "MarginGuard", "Formal verification and AI code repair"],
  ["routevision", "RouteVision", "Computer vision and football analytics"],
  ["listed", "Listed", "Full-stack iOS and recommendation systems"],
  ["flowstate", "Flowstate", "Native macOS development and computer vision"],
];

/** The trail markers: every project, one click away. */
export function Directory() {
  return (
    <nav className="directory" aria-label="Projects">
      <ol>
        {PROJECTS.map(([id, name, field], i) => (
          <li key={id}>
            <a href={"#" + id}>
              <span>0{i + 1}</span>
              <b>{name}</b>
              <em>{field}</em>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
