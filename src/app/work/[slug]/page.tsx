import { Showcase } from "../../showcase/Showcase";
import { Facts } from "../Facts";
import { Header } from "../../b/Header";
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
          "A detector draws a box around each player in every frame. Multi-object tracking connects those boxes into paths, though identities can still switch or split when players cross. Jersey color helps separate the teams.",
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
          "A contract charges $0.10 a request up to and including 1,000 requests, and $0.08 for every request above that. The code switches to the lower rate at 1,000 instead. Every bill is right except one: at exactly 1,000 requests the customer owes $100.00 and pays $80.00. A test that tries 999 and 1,001 passes.",
        ],
        [
          "How it decides",
          "The contract and the code both become pricing functions of one whole number, compared in exact fraction arithmetic. My own decision procedure does the proving, with Z3 as a second opinion. Submitted code is parsed and interpreted, never run. When the two differ, you get the smallest wrong quantity, the largest overcharge or undercharge and how many quantities are affected.",
        ],
        [
          "Five answers, one pass",
          "A check ends as verified, failed, unsupported, timed out or inconclusive. Only verified passes a build. Multiple meters, loops, databases, taxes and floating point are outside what it covers.",
        ],
        [
          "Where it runs",
          "There’s a command line tool, a GitHub Action, a pytest export, an HTTP API, a Python SDK and a web app. The contract side covers graduated, volume, per-unit and package prices, along with allowances, discounts, minimums, recurring fees, rounding and amendments. The code side can be a restricted Python function, a Stripe Price or a rate card.",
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
  const work = works.find((w) => w.slug === slug);
  return {
    title: work?.name + " · Ayan Pandoh",
    description: work?.desc,
    alternates: { canonical: "/work/" + slug },
  };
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
        <Facts work={w} />
        <Showcase slug={w.slug} />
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
          <>
            <section>
              <h2>Testing the engine</h2>
              <p>
                I generated 10,000 contracts with 20,000 programs and compared every answer with brute-force pricing. It found all 7,824 wrong programs and raised no false alarm on the 12,176 correct ones, with a median check of 3 ms. The contracts are synthetic, so this tests the implementation and says nothing about how often real billing code is wrong. Careful boundary tests found 94% of the same faults.
              </p>
            </section>
            <section>
              <h2>Do counterexamples help a model repair code?</h2>
              <p>
                MarginBench 2.0 has 5,834 faulty and 878 correct billing programs. On 327 faulty ones, I gave a 3B model (Qwen2.5-Coder) different kinds of feedback and counted the programs proven correct at the end: 139 with the verifier’s counterexample, 138 with boundary tests, 118 with example tests, 118 with self-review and 59 with one answer and no feedback.
              </p>
              <p>
                Counterexamples beat example tests (corrected p = .002). There was no detectable difference from boundary tests, and the lead over self-review wasn’t significant after correction (p = .059).
              </p>
              <p>
                <a href="https://github.com/ayanpandoh/MarginGuard/blob/main/docs/REPORT.md"><u>Read the report</u></a>
                {" · "}
                <a href="https://huggingface.co/datasets/apandoh2/MarginBench"><u>Dataset</u></a>
                {" · "}
                <a href="https://github.com/ayanpandoh/MarginGuard"><u>Source</u></a>
                {" · "}
                <a href={w.live}><u>Try it live</u></a>
              </p>
            </section>
          </>
        )}
      </article>
      <Footer />
    </main>
  );
}
