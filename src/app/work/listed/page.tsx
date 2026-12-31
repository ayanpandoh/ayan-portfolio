import { Header } from "../../b/Header";
import { Footer } from "../../b/portfolio";
import { Architecture } from "../../listed/Architecture";
import { FILMS } from "../../listed/films";
import { RankDemo } from "../../listed/RankDemo";
import { RecsDemo } from "../../listed/RecsDemo";
import { Screens } from "../../listed/Screens";
import "../../b/b.css";
import "../../listed/listed.css";

export const metadata = {
  title: "Listed · Ayan Pandoh",
  description: "A social iOS app that ranks films and TV from head-to-head picks, on a serverless AWS backend.",
  alternates: { canonical: "/work/listed" },
};

const NUMBERS = [
  ["50", "API routes deployed on AWS"],
  ["≤10", "picks to place a title among 1,000"],
  ["677", "automated tests passing"],
  ["8", "DynamoDB tables behind it"],
];

const HARD = [
  [
    "Films and series share numbers",
    "TMDB numbers them separately, so a saved 1399 could be either. New ids carry their type. Old libraries are upgraded on load, and where both exist the app asks instead of guessing.",
  ],
  [
    "Who is allowed to see what",
    "One shared module answers it for every read: owner, friend, follower, stranger or blocked. Nothing is cached, so a block or a switch to private applies on the next request.",
  ],
  [
    "Choosing a film without exposing anyone",
    "In group voting the server builds one deck from both people’s suggestions and removes what either has seen, without saying which. Only mutual yeses leave the server.",
  ],
  [
    "Finding friends without collecting contacts",
    "The phone sends hashes of numbers and emails, the server keeps none of them, and it only answers with people who chose to be findable.",
  ],
  [
    "Trusting a fake database",
    "Backend tests run against a small in-memory DynamoDB. The same suite can replay every command against DynamoDB Local and fail wherever the two would answer differently.",
  ],
  [
    "Arriving with a history",
    "Letterboxd and IMDb exports can be imported. The app previews what it will add, converts ratings and asks about titles it can’t tell apart.",
  ],
];

// Posters for the backdrop wall, three rows.
const WALL = [0, 1, 2].map((row) => FILMS.filter((f) => f.poster.startsWith("/")).filter((_, i) => i % 3 === row));

export default function ListedPage() {
  return (
    <main className="folio" id="top">
      <Header />
      <div className="lp">
        <div className="lp-hero">
          <div className="lp-wall" aria-hidden>
            {WALL.map((row, i) => (
              <div key={i}>
                {[...row, ...row].map((f, j) => (
                  <img key={j} src={f.poster} alt="" width={342} height={513} />
                ))}
              </div>
            ))}
          </div>
          <div className="lp-title">
            <a href="/#listed" className="lp-back">
              ← All work
            </a>
            <img src="/listed/icon.webp" alt="" width={76} height={76} />
            <h1>Listed</h1>
            <p>
              Rank films and TV by choosing between two at a time. Listed turns those picks into your own scores, suggests
              what to watch next and shows you what friends thought.
            </p>
            <p className="lp-status">
              My long-term project: a native iOS app and AWS backend, designed and built by me. The API is deployed; the app isn’t on the App Store.
            </p>
          </div>
        </div>

        <dl className="lp-numbers">
          {NUMBERS.map(([n, what]) => (
            <div key={what}>
              <dt>{n}</dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="rank">
          <h2 id="rank">Your taste, without picking a number</h2>
          <p>
            Asked whether a film is a 7 or an 8, most people hesitate. Asked which of two they preferred, they answer.
            Try it below. This demo runs a port of the app’s ranking code.
          </p>
          <RankDemo />
          <dl className="lp-notes">
            <div>
              <dt>Few questions</dt>
              <dd>Placing a new title among 1,000 ranked ones takes at most 10 comparisons when none are skipped.</dd>
            </div>
            <div>
              <dt>Scores that agree with the order</dt>
              <dd>A score is set between its two neighbors, so the list and the numbers can never contradict each other.</dd>
            </div>
            <div>
              <dt>The same answer on every device</dt>
              <dd>The latest choice about each pair is kept with its time, and devices merge them the same way.</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="app">
          <h2 id="app">The app</h2>
          <p>SwiftUI, built around posters. These screens are the app running in the iOS simulator with sample data.</p>
          <Screens />
        </section>

        <section aria-labelledby="recs">
          <h2 id="recs">What to watch next</h2>
          <p>
            A recommender written in Swift that runs on the phone. It compares plot summaries with TF-IDF and cosine
            similarity, adds genre overlap, pushes away from what you disliked and keeps near-duplicates from filling the
            row. Change the votes and watch the picks move.
          </p>
          <RecsDemo />
          <p className="lp-fine">
            The demo ports the same scoring and weights to the browser, over {FILMS.length} TMDB titles. An offline replay
            in the repo compares it with trending and an older genre score. It runs on made-up viewers, so I treat it as a
            guard against regressions, not proof that people like the picks.
          </p>
        </section>

        <section aria-labelledby="backend">
          <h2 id="backend">Behind the app</h2>
          <p>
            TypeScript Lambdas behind API Gateway and Cognito, with DynamoDB and S3, all defined in AWS CDK. Follow a
            request through it.
          </p>
          <Architecture />
        </section>

        <section aria-labelledby="hard">
          <h2 id="hard">Problems worth asking me about</h2>
          <dl className="lp-hard">
            {HARD.map(([what, how]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{how}</dd>
              </div>
            ))}
          </dl>
          <p className="lp-fine">
            Deployed: all 50 routes. Built and tested but switched off: group voting. Posters, titles and synopses come
            from TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </section>
      </div>
      <Footer />
    </main>
  );
}
