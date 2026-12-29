"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "@/lib/hooks";
import { useStill } from "./useStill";

// Ported from RouteVision's landing page demo. One real play, processed offline
// by that project's pipeline; nothing here is computed at view time.
type Row = number[]; // id, x1, y1, x2, y2, team, fieldX, fieldY
type Frame = { p: Row[]; r: number[]; f: [number, number]; v: number; s: number | null };
type Data = {
  meta: { receiver_team: number; calibration: { landmarks: number }; assist: string[] };
  fps: number; n: number; width: number; height: number; snap: number; end: number;
  frames: Frame[];
  trajectory: [number, number, number][];
  prediction: { top: { label: string; confidence: number }[] };
  metrics: Record<string, number>;
  cohort: {
    label: string; n: number; games: number;
    bands: { p10: [number, number]; median: [number, number]; p90: [number, number] }[];
  };
  neighbors: { label: string; position: string; season: number; depth_yd: number; dtw_yd: number }[];
};

const AMBER = "#E1A54D", BLUE = "#91D7E8", IVORY = "#F5E5CB";
const FIELD_W = 53.33;
const fy = (y: number) => FIELD_W - y;

const STAGES = [
  ["all", "Everything", "All the layers at once: boxes, the receiver’s route, the field view and the route ranking."],
  ["film", "Film", "The raw all-22 footage, before the pipeline touches it."],
  ["detect", "Detection", "A fine-tuned YOLO11s draws a box around every player in each frame."],
  ["track", "Tracking", "BoT-SORT links boxes across frames into tracks. Identities can still switch or split."],
  ["field", "Field", "Hand-placed landmarks give a homography that moves each player’s feet onto a top-down field."],
  ["route", "Route", "Following one receiver from the snap leaves a path that can be measured."],
  ["class", "Classification", "A GRU trained on NFL tracking data ranks which route this looks like so far."],
] as const;
type Stage = (typeof STAGES)[number][0];

export function RouteVision() {
  const [stage, setStage] = useState<Stage>("all");
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const near = useInView(box, "600px");
  const seen = useInView(box, "-20% 0px");
  const still = useStill();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [fi, setFi] = useState(0);
  const [playing, setPlaying] = useState(false);
  // null: follow visibility; false: the visitor stopped it.
  const [wants, setWants] = useState<boolean | null>(null);

  useEffect(() => {
    if (!near || data) return;
    fetch("/demo/route/route.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFailed(true));
  }, [near, data]);

  useEffect(() => {
    const v = video.current;
    if (!v || !data) return;
    if (seen && (wants ?? !still)) v.play().catch(() => {});
    else v.pause();
  }, [seen, still, wants, data]);

  // With motion off, rest on the end of the route instead of the first frame.
  useEffect(() => {
    const v = video.current;
    if (!v || !data || !still) return;
    const park = () => {
      v.currentTime = data.end / data.fps;
    };
    if (v.readyState) park();
    else v.addEventListener("loadedmetadata", park, { once: true });
    return () => v.removeEventListener("loadedmetadata", park);
  }, [data, still]);

  useEffect(() => {
    const v = video.current, c = canvas.current;
    if (!v || !c || !data) return;
    const g = c.getContext("2d");
    if (!g) return;
    let frame = 0, last = -1, W = 0, H = 0, dpr = 1;
    const paint = () => {
      const f = Math.max(0, Math.min(data.n - 1, Math.round(v.currentTime * data.fps)));
      if (f === last) return;
      last = f;
      setFi(f);
      const sx = W / data.width, sy = H / data.height, fr = data.frames[f];
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (stage === "film") return;
      for (const r of fr.p) {
        // From tracking onward, each box takes its team's colour and keeps its ID.
        const tracked = stage === "track";
        const colour = r[5] === data.meta.receiver_team ? AMBER : "#ff8a6b";
        g.lineWidth = tracked ? 1.6 : 1;
        g.strokeStyle = tracked ? colour : "rgba(245,229,203,.55)";
        g.strokeRect(r[1] * sx, r[2] * sy, (r[3] - r[1]) * sx, (r[4] - r[2]) * sy);
        if (tracked) {
          g.fillStyle = colour;
          g.font = "600 10px Hanken, sans-serif";
          g.fillText(String(r[0]), r[1] * sx, r[2] * sy - 3);
        }
      }
      if (stage === "detect" || stage === "track") return;
      g.strokeStyle = BLUE;
      g.lineWidth = 2.4;
      g.beginPath();
      for (let k = data.snap; k <= f; k++) {
        const b = data.frames[k].r;
        g.lineTo(((b[0] + b[2]) / 2) * sx, b[3] * sy);
      }
      g.stroke();
      const b = fr.r;
      g.strokeRect(b[0] * sx, b[1] * sy, (b[2] - b[0]) * sx, (b[3] - b[1]) * sy);
      g.font = "600 11px Hanken, sans-serif";
      g.fillStyle = "rgba(20,18,16,.88)";
      g.fillRect(b[0] * sx, b[1] * sy - 18, 76, 17);
      g.fillStyle = BLUE;
      g.fillText("Receiver #18", b[0] * sx + 4, b[1] * sy - 5);
    };
    const size = () => {
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      last = -1;
      paint();
    };
    const tick = () => {
      paint();
      frame = v.paused ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      tick();
      setPlaying(!v.paused);
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const events = ["play", "pause", "seeked", "loadeddata"];
    events.forEach((e) => v.addEventListener(e, run));
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      events.forEach((e) => v.removeEventListener(e, run));
    };
  }, [data, stage]);

  const view = useMemo(() => {
    if (!data) return null;
    const pts = data.frames.flatMap((f) => [...f.p.map((r) => [r[6], r[7]]), f.f]);
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2;
    const y0 = Math.min(...ys) - 2, y1 = Math.max(...ys) + 2;
    const lines: number[] = [];
    for (let x = Math.ceil(x0 / 5) * 5; x <= x1; x += 5) lines.push(x);
    return { x0, x1, y0, y1, lines };
  }, [data]);

  const scrub = (frame: number) => {
    const v = video.current;
    if (!v || !data) return;
    setWants(false);
    v.pause();
    v.currentTime = frame / data.fps;
  };

  if (failed) return <p className="fail">The play data did not load. Reload to try again.</p>;

  const fr = data?.frames[Math.min(fi, data.n - 1)];
  const live = data ? fi >= data.snap && fi <= data.end : false;
  const path = data ? data.frames.slice(data.snap, Math.min(fi, data.end) + 1).map((f) => f.f) : [];
  const t = data ? Math.max(0, (fi - data.snap) / data.fps) : 0;
  const shown = data ? data.trajectory.filter((p) => p[0] <= t + 1e-6) : [];
  const bx = (v: number) => 8 + v * 10.5, by = (v: number) => 34 - v * 5;
  const band = (k: "p10" | "median" | "p90") =>
    data!.cohort.bands.map((b) => `${bx(b[k][0])},${by(b[k][1])}`).join(" ");

  return (
    <div className="rv" ref={box} data-stage={stage}>
      <div className="rv-steps" role="group" aria-label="Pipeline stage">
        {STAGES.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={stage === key} onClick={() => setStage(key)}>
            {label}
          </button>
        ))}
      </div>
      <p className="rv-says" aria-live="polite">
        {STAGES.find(([key]) => key === stage)![2]}
      </p>
      <div className="rv-stage">
        <div className="rv-film">
          <video
            ref={video}
            src={near ? "/demo/route/clip.mp4" : undefined}
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Football play with detected players and the receiver's route drawn over the film"
          />
          <canvas ref={canvas} aria-hidden />
        </div>
        <div className="rv-pitch">
          {view && data && fr ? (
            <svg
              viewBox={`${view.x0} ${fy(view.y1)} ${view.x1 - view.x0} ${view.y1 - view.y0}`}
              role="img"
              aria-label="Top-down reconstruction of the same play"
            >
              {view.lines.map((x) => (
                <line key={x} x1={x} x2={x} y1={fy(view.y1) - 40} y2={fy(view.y0) + 40} stroke={IVORY} strokeOpacity={x % 10 ? 0.12 : 0.26} strokeWidth={0.1} />
              ))}
              {fr.p.map((r) => (
                <circle key={r[0]} cx={r[6]} cy={fy(r[7])} r={0.55} fill={r[5] === data.meta.receiver_team ? AMBER : "#BA4031"} />
              ))}
              {path.length > 1 && (
                <polyline points={path.map((q) => `${q[0]},${fy(q[1])}`).join(" ")} fill="none" stroke={BLUE} strokeWidth={0.4} strokeLinejoin="round" />
              )}
              <circle cx={fr.f[0]} cy={fy(fr.f[1])} r={0.95} fill={BLUE} stroke={IVORY} strokeWidth={0.18} />
            </svg>
          ) : null}
          <p>Field view, from an approximate calibration</p>
        </div>
      </div>

      <div className="rv-bar">
        <button
          type="button"
          onClick={() => {
            setWants(!playing);
            const v = video.current;
            if (v) playing ? v.pause() : v.play().catch(() => {});
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <label>
          <span className="sr">Frame of the play</span>
          <input type="range" min={0} max={data ? data.n - 1 : 1} value={fi} onChange={(e) => scrub(+e.target.value)} />
        </label>
        <output>{!data ? "Loading" : live ? `${t.toFixed(1)} s after snap` : fi < data.snap ? "Before the snap" : "After the route"}</output>
      </div>

      {data && fr && (
        <div className="rv-read">
          <figure>
            <svg viewBox="0 0 120 58" role="img" aria-label="This route drawn over the historical range for hitch routes">
              <polyline points={band("p10")} fill="none" stroke={IVORY} strokeOpacity={0.25} strokeWidth={0.4} />
              <polyline points={band("p90")} fill="none" stroke={IVORY} strokeOpacity={0.25} strokeWidth={0.4} />
              <polyline points={band("median")} fill="none" stroke={IVORY} strokeOpacity={0.65} strokeWidth={0.6} strokeDasharray="1.6 1.2" />
              {shown.length > 1 && (
                <polyline points={shown.map((p) => `${bx(p[1])},${by(p[2])}`).join(" ")} fill="none" stroke={BLUE} strokeWidth={1.3} strokeLinejoin="round" />
              )}
              {shown.length > 0 && <circle cx={bx(shown[shown.length - 1][1])} cy={by(shown[shown.length - 1][2])} r={1.6} fill={BLUE} />}
            </svg>
            <figcaption>
              This route against {data.cohort.n.toLocaleString("en-US")} {data.cohort.label.toLowerCase()} routes from {data.cohort.games} games in 2018. Dashed is the median.
            </figcaption>
          </figure>
          <div>
            <h4>Route ranking</h4>
            <ul className="rv-rank">
              {data.prediction.top.map((p) => (
                <li key={p.label}>
                  <span>{p.label[0] + p.label.slice(1).toLowerCase()}</span>
                  <i style={{ width: `${p.confidence * 100}%` }} />
                  <b>{Math.round(p.confidence * 100)}%</b>
                </li>
              ))}
            </ul>
            <p className="small">Only about 2 seconds of the route are visible, so this is a ranking, not a verdict.</p>
          </div>
          <div>
            <h4>Estimated from this clip</h4>
            <dl>
              <dt>Depth</dt><dd>{data.metrics.depth_yd.toFixed(1)} yd</dd>
              <dt>Break angle</dt><dd>{data.metrics.break_angle_deg.toFixed(0)}°</dd>
              <dt>Speed now</dt><dd>{live ? fr.v.toFixed(1) + " yd/s" : "–"}</dd>
              <dt>Nearest defender</dt><dd>{live && fr.s != null ? fr.s.toFixed(1) + " yd" : "–"}</dd>
            </dl>
            <p className="small">The calibration is unvalidated, so treat yard values as estimates.</p>
          </div>
        </div>
      )}

      {data && (
        <details>
          <summary>How this play was processed</summary>
          <p>
            Fine-tuned YOLO11s and BoT-SORT produced the stored boxes and tracks. I chose the receiver and linked three of the tracker’s IDs by hand across a detection gap. Field positions come from {data.meta.calibration.landmarks} hand-placed landmarks. The route ranking is from a GRU trained on 2018 NFL tracking data.
          </p>
          <ul>{data.meta.assist.map((a) => <li key={a}>{a}</li>)}</ul>
          <p>
            Film: an NFL Pro all-22 cutup <a href="https://www.youtube.com/watch?v=j62i9Fnjkyo">posted on YouTube</a>. Rights belong to their owners.
          </p>
        </details>
      )}
    </div>
  );
}
