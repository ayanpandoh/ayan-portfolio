const POINTS = [
  ["Ranking by comparison", "A new title takes at most 10 comparisons to place among 1,000 when none are skipped. Ties, skips and undo are handled, and devices merge choices the same way."],
  ["Recommendations on the phone", "TF-IDF and cosine similarity over plot summaries, plus genres. Liked and disliked titles both count, and each pick says why it’s there."],
  ["Offline and in sync", "Diary entries queue on the phone and are written once. Conflicting saves are rejected by the server and merged by the app."],
  ["One rule for visibility", "Every read goes through one access check covering friends, followers, private accounts and blocks."],
];

export function ListedStudy() {
  return (
    <div className="study">
      <section>
        <h4>What’s under the app</h4>
        <dl className="choices two">
          {POINTS.map(([what, how]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{how}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
