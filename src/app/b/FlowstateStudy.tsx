const BUILT = [
  "A native Mac study timer in SwiftUI, with pause and resume. Session data stays on the Mac.",
  "Session history in SwiftData, kept for 1, 7 or 30 days, or not at all.",
  "Recovery after sleep, quit or relaunch, including a shutdown race between the app closing and a save finishing.",
  "A camera experiment with a preview, where you label whether your phone is visible during ten-second holds. Nothing is recorded.",
  "A scenario simulator with a virtual clock, so timing rules are tested without waiting.",
  "73 automated tests across 13 suites, covering session recovery, camera cleanup and reminder timing.",
];

const DESIGNED = [
  "Noticing a phone pickup from the camera.",
  "Pausing the session on its own.",
  "Holding distracting apps on your iPhone.",
];

export function FlowstateStudy() {
  return (
    <div className="study">
      <section className="built">
        <div>
          <h4>Built</h4>
          <ul>
            {BUILT.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Designed, not built</h4>
          <ul>
            {DESIGNED.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
          <p className="note">The phone simulation below shows this part. It is a concept, not a feature.</p>
        </div>
      </section>
    </div>
  );
}
