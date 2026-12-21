import { TryIt } from "../TryIt";
import { Facts } from "../Facts";
import { Header } from "../../b/Header";
import { Trail } from "../../b/Trail";
import { notFound } from "next/navigation";
import { portfolioOrder as works, type Work } from "@/lib/brand";
import { Footer } from "../../b/portfolio";
import "../../b/b.css";

const stories: Record<Work["slug"], string[][]> = {
    listed: [
        [
          "Why pick between two",
          "I can usually tell you which of two movies I’d rather see again. Ask me for the difference between a 7 and an 8 and I’m less sure. Listed builds a list out of the easier question. Each choice places one movie above another.",
        ],
        [
          "Finding things through friends",
          "A recommendation means more when you know who made it. A friend who puts your favorite film at the top of their list gives you a reason to look at their second pick. That overlap is the signal I’m interested in for personalized recommendations.",
        ],
        [
          "How the activity feed loads",
          "The activity endpoint takes the user’s identity from the authenticated request. Lambda looks up the accounts they follow in DynamoDB, fetches those activity streams and profiles in parallel, then merges the results by time. This keeps each post cheap to write. The cost of opening a feed grows with the number of people followed.",
        ],
        [
          "Supporting two backends",
          "The Swift client has separate Supabase and AWS implementations behind a shared backend interface. That lets the app keep the same calls for profiles and social activity while the storage and authentication code changes.",
        ],
    ],
    routevision: [
        [
          "Tracking each player",
          "A detector draws a box around each player in every frame. Multi-object tracking connects those boxes into one path per player, even when two players cross. Jersey color helps separate the teams.",
        ],
        [
          "Correcting for camera angle",
          "A receiver near the camera can travel more pixels than a player on the far sideline covering the same distance. In Route Builder, field landmarks anchor a perspective transform called a homography. That gives both tracks a common plane for estimating separation.",
        ],
        [
          "Comparing two trackers",
          "I cached the detector output so ByteTrack and BoT-SORT could work from the same boxes. That isolates the effect of association thresholds, track buffers and camera motion compensation. A smaller number of tracks can mean fewer broken paths, but two players merged into one track can also reduce the count.",
        ],
        [
          "Finding when a receiver gets open",
          "Plot the receiver and defender together and the useful question becomes when the gap opens. A sharp change of direction can create a window that disappears by the catch. The field projection is experimental, so the tracking frame below shows the path in image space.",
        ],
    ],
    marginguard: [
        [
          "An example bug",
          "Suppose a contract gives you 1,000 free units, then charges two cents per unit through 50,000. An AI-generated implementation drops the rate to 1.5 cents at 30,000 instead. At 43,600 units the contract says $852. The code says $784. That $68 difference is a reproducible counterexample.",
        ],
        [
          "How the solver finds it",
          "MarginGuard represents pricing rules in a typed language. It asks a symbolic solver whether any allowed usage produces a different bill under the implementation and the independent specification. A satisfying assignment gives the exact usage to replay. An unsatisfiable result establishes agreement within the modeled domain.",
        ],
        [
          "Changes that don’t affect the bill",
          "A changed rule can still produce the right invoice for every permitted input. MarginBench includes those equivalent variants so that a verifier has to distinguish a textual change from a financial error.",
        ],
    ],
    flowstate: [
        [
          "What it does",
          "Flowstate is a native Mac study timer with session history. A timer can tell you how long you sat down to study. It can’t tell you when you reached for your phone.",
        ],
        [
          "Sessions and history",
          "FocusRun holds the timing rules. A coordinator handles actions like pause and finish, as well as interruptions from sleep or quitting. SwiftData stores the goal, timing and status locally. You can keep sessions for one, seven or thirty days, or turn saving off.",
        ],
        [
          "Testing without a camera",
          "A virtual clock lets me replay study scenarios without waiting through a real session. The camera experiment runs separately, with an explicit permission request and manual visibility labels. It keeps the experiment in memory.",
        ],
        [
          "The phone pickup design",
          "In this design, a pickup during a session triggers a brief pause. Your iPhone holds distracting apps while your Mac keeps the study material in view. Put the phone down and the session resumes without making you start over.",
        ],
        [
          "What would sync between devices",
          "The proposed vision system interprets camera frames on the Mac. The phone only needs a change in session state, never a video stream. A moment of uncertain visibility should leave the session alone. That distinction matters when the same gesture could be a reach for a notebook.",
        ],
    ],
};
export function generateStaticParams() {
  return works.map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: works.find((w) => w.slug === slug)?.name + " · Ayan Pandoh" };
}
export default async function Project({ params }: Props) {
  const { slug } = await params;
  const w = works.find((x) => x.slug === slug);
  if (!w) notFound();
  const story = stories[w.slug];
  return (
    <main className="folio" id="top">
      <Header />
      <article>
        <a href={"/#" + slug}>← All work</a>
        <h1>{w.name}</h1>
        <p>{w.desc}</p>
        <Trail index={works.indexOf(w)} />
        <Facts work={w} />
        <TryIt work={w} />
        {story.map(([title, body], index) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
        {slug === "routevision" && (
          <figure>
            <img
              width="100%"
              src="/tracking.webp"
              alt="Tracked receiver at the catch"
            />
            <figcaption>
              RouteVision tracking overlay on game footage.
            </figcaption>
          </figure>
        )}
        {slug === "routevision" && (
          <figure>
            <a href="/route-lab.webp">
              <img
                loading="lazy"
                width="100%"
                src="/route-lab.webp"
                alt="Route Lab showing a selected post route, play data and its trajectory"
              />
            </a>
            <figcaption>
              Route Lab · Exploring a recorded player trajectory from the NFL
              library. Open full size ↗
            </figcaption>
          </figure>
        )}
        {slug === "marginguard" && (
          <section>
            <h2>Results</h2>
          <p>
            In the{" "}
            <a href="/verifier-summary.json">
              <u>oracle verifier run</u>
            </a>
            , MarginGuard caught all 805 incorrect variants and flagged none of
            the 75 equivalent ones. One decision required exhaustive evaluation.
          </p>
          </section>
        )}
      </article>
      <Footer />
    </main>
  );
}
