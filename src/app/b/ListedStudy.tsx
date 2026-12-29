const POINTS = [
  ["Ranking by comparison", "Each new title is placed by binary insertion: a handful of head-to-head picks instead of a star rating."],
  ["Predicted scores", "Works from as few as 3 rated logs, blending your average with your genre averages and trusting the genre more when it covers more of the title."],
  ["Friends’ activity without scans", "The feed looks up who you follow, queries each of those activity partitions and merges by time. Posting stays cheap; reading grows with the number of people followed."],
  ["Signed requests", "17 API routes on API Gateway, each behind a Cognito token check and backed by its own Lambda."],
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
        <details className="arch">
          <summary>Show the backend architecture</summary>
          <ol>
            <li>
              <b>SwiftUI app</b>
              <span>iOS client</span>
            </li>
            <li>
              <b>Cognito</b>
              <span>sign in, issues the token</span>
            </li>
            <li>
              <b>API Gateway</b>
              <span>HTTP API, rejects requests without it</span>
            </li>
            <li>
              <b>Lambda</b>
              <span>one function per route, TypeScript</span>
            </li>
            <li>
              <b>DynamoDB and S3</b>
              <span>7 tables; avatars in S3</span>
            </li>
          </ol>
          <p>All of it is defined with AWS CDK.</p>
        </details>
      </section>
    </div>
  );
}
