"use client";
import {loadBurrower,traverse,smooth} from "./burrower";
import { useEffect, useRef, useState } from "react";
import { roles } from "@/lib/profile";
import { Links, RoleDetail, Stats } from "./RoleDetail";

const tracks = [0.13, 0.39, 0.65];
// A brief surfacing near the first stops, then the full breach.
const arches = [
  { apex: 400, half: 200, peak: 0.55 },
  { apex: 930, half: 315, peak: 2 },
];
// After the last role the wake leaves the ridge and runs for the horizon.
const TURN = 0.76;
function ridge(u: number) {
  return 794 - 98 * u + 35 * Math.sin(u * 12) - Math.max(0, u - 0.7) * 170;
}
// A track seen in perspective: it narrows, fades and throws less dust with distance.
function recede(g: CanvasRenderingContext2D, far: number, t: number) {
  if (far <= 0) return;
  const x0 = TURN * 1600,
    y0 = ridge(TURN);
  const at = (s: number) => {
    const n = 1 - s;
    const bend = (a: number, b: number, c: number, d: number) =>
      n * n * n * a + 3 * n * n * s * b + 3 * n * s * s * c + s * s * s * d;
    return {
      x: bend(x0, 1600, 1250, 1480),
      y: bend(y0, y0 - 14, 650, 603),
      w: 30 * n ** 1.5 + 2.5,
    };
  };
  g.save();
  // Separate slumped ridges, not one stroke, so it reads as churned sand.
  for (let k = 0; k < 30; k++) {
    const s = 1 - (1 - k / 30) ** 1.35;
    if (s > far) break;
    const p = at(s),
      w = p.w * (1 + 0.25 * Math.sin(k * 2.4)),
      lift = w * (0.34 + 0.16 * Math.sin(k * 1.7));
    const x = p.x + Math.sin(k * 3.1) * w * 0.3,
      y = p.y;
    g.fillStyle = "#5d1c10";
    g.globalAlpha = 0.55;
    g.beginPath();
    g.ellipse(x + w * 0.2, y + w * 0.14, w * 1.15, w * 0.22, -0.08, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.95;
    g.fillStyle = "#c4501f";
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.15, y - lift * 1.7, x + w, y);
    g.quadraticCurveTo(x, y + w * 0.12, x - w, y);
    g.fill();
    g.strokeStyle = "#ffcd7a";
    g.lineWidth = Math.max(1, w * 0.09);
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.15, y - lift * 1.7, x + w, y);
    g.stroke();
  }
  g.globalAlpha = 1;
  const tip = at(far);
  for (let i = 0; i < 9; i++) {
    const age = (t * 0.45 + i * 0.618) % 1,
      size = tip.w * (0.5 + age * 1.1) + 4;
    const x = tip.x - age * tip.w * 1.4 + ((i % 3) - 1) * tip.w * 0.5,
      y = tip.y - age * (tip.w * 1.5 + 12);
    const dust = g.createRadialGradient(x, y, 0, x, y, size);
    dust.addColorStop(0, "#ffc271");
    dust.addColorStop(1, "#ffc27100");
    g.globalAlpha = (1 - age) * 0.6;
    g.fillStyle = dust;
    g.fillRect(x - size, y - size, size * 2, size * 2);
  }
  g.restore();
}
export function Journey() {
  const root = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const aimed = useRef(false);
  const [egg, show] = useState(false);
  const [active, select] = useState(0);
  const [linear, setLinear] = useState(false);
  useEffect(() => {
    const el = root.current!,
      canvas = surface.current!,
      ctx = canvas.getContext("2d");
    if (!ctx || linear) return;
    const media = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height:640px)",
    );
    let raf = 0,
      last = 0,
      inView = true,
      previous = -1;
    const stops = el.querySelectorAll<HTMLElement>(".stop");
    let cursor=tracks[0]
    const planes = loadBurrower();
    function animate(time: number) {
      if (!ctx || !inView || document.hidden || !media.matches) return;
      raf = requestAnimationFrame(animate);
      if (time - last < (navigator.hardwareConcurrency <= 4 ? 55 : 32)) return;
      const dt=Math.min(64,time-last);last = time;
      const r = el.getBoundingClientRect(),
        span = el.offsetHeight - el.firstElementChild!.clientHeight;
      const progress = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      const target=tracks[0]+progress*1.02
      cursor+=(target-cursor)*(1-Math.exp(-dt/110))
      if(Math.abs(target-cursor)<.0002)cursor=target
      const stage=cursor>=tracks[2]?2:cursor>=tracks[1]?1:0;
      if (previous !== stage) {
        select(stage);
        previous = stage;
        stops.forEach((node, i) =>
          node.classList.toggle("currentStop", i === stage),
        );
      }
      el.style.setProperty("--travel", String(progress));
      ctx.clearRect(0, 0, 1600, 1000);
      const head=cursor
      const aspect=canvas.clientWidth/canvas.clientHeight/1.6
      const radius=Math.min(85,78/aspect)
      const lite=navigator.hardwareConcurrency<=4
      for(let j=0;j<5;j++){
        ctx.beginPath()
        for(let x=0;x<=Math.min(head,TURN)*1600;x+=3){
         const u=x/1600
         ctx.lineTo(x,ridge(u)+j*(6+Math.sin(u*37)*2)*(1-u))
        }
        ctx.strokeStyle=j===0?"#ffcd7a":"rgba(255,167,78,.36)"
        ctx.lineWidth=j===0?2.5:1.4
        ctx.stroke()
      }
      recede(ctx,Math.min(1,Math.max(0,(head-TURN)/.36)),time/1000)
      // The body drains out of the last arch as the wake takes over.
      traverse(ctx,planes,{head:head*1600+Math.max(0,head-TURN)*1700,apex:930,half:315,arches,joints:lite?48:60,step:lite?.27:.216,supple:1,bulge:1-smooth((head-TURN)/.08),aspect,radius,surface:(x)=>ridge(x/1600)},time/1000,lite)
      for (let i = 0; i < 160; i++) {
        ctx.globalAlpha = 0.18 + (i % 7) * 0.055;
        ctx.fillStyle = "#ffda87";
        ctx.fillRect(
          (i * 139 + time * 0.035) % 1600,
          740 + ((i * 79) % 155) + 5 * Math.sin(i + time * 0.002),
          6,
          1.8,
        );
      }
      ctx.globalAlpha = 1;
    }
    function restart() {
      cancelAnimationFrame(raf);
      el.classList.toggle("animated", media.matches);
      if (media.matches && inView && !document.hidden)
        raf = requestAnimationFrame(animate);
    }
    const watcher = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      restart();
    });
    watcher.observe(el);
    restart();
    if (!aimed.current && location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    aimed.current = true;
    media.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    return () => {
      watcher.disconnect();
      cancelAnimationFrame(raf);
      media.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
      el.classList.remove("animated");
    };
  }, [linear]);
  function go(i: number) {
    const el = root.current!;
    const span = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top +
        (span * (tracks[i] - tracks[0] + 0.016)) / 1.02,
      behavior: "smooth",
    });
  }
  return (
    <div className="journey" ref={root}>
      <div className="panorama">
        <div className="vista" aria-hidden>
          <div className="far" />
          <div className="near" />
          <canvas width={1600} height={1000} ref={surface} />
        </div>
        {/* The waypoint buttons below are the keyboard route to these. */}
        <div className="marks" aria-hidden>
          {roles.map((r, i) => (
            <button
              key={r.company}
              tabIndex={-1}
              title={r.company}
              className={active === i ? "here" : active > i ? "passed" : ""}
              style={{ left: `${tracks[i] * 100}%`, top: `${ridge(tracks[i]) / 10}%` }}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(i)}
            >
              <span className="rig">
                <img className="hull" src="/desert/thumper-body.svg" alt="" width={300} height={600} />
                <img className="weight" src="/desert/thumper-weight.svg" alt="" width={300} height={600} />
                <img className="crest-mark" src={r.logo} alt="" width={200} height={200} />
              </span>
            </button>
          ))}
        </div>
        <div className="journeyCopy">
          <h2 className="label">Experience</h2>
          {roles.map((r, i) => (
            <section key={r.company} className="stop">
              <small>{r.dates}</small>
              <h2>{r.company}</h2>
              <h3>
                {r.role}
                {r.location && <span> · {r.location}</span>}
              </h3>
              {r.summary ? (
                <>
                  <p className="role-summary">{r.summary}</p>
                  <Stats stats={r.stats!} run={active === i} />
                  <div className="role-actions">
                    <RoleDetail role={r} />
                    <Links links={r.links!} />
                  </div>
                </>
              ) : (
                <ul>
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
        <button
          className="eclipse"
          title="Look closer"
          aria-label="Look closer at the sun"
          aria-expanded={egg}
          onClick={() => show(!egg)}
        >
          {egg && <span>Lisan al-Gaib</span>}
        </button>
        <div className="waypoints">
          {roles.map((r, i) => (
            <button
              key={r.company}
              aria-current={active === i ? "step" : undefined}
              onClick={() => go(i)}
            >
              {r.company}
            </button>
          ))}
        </div>
        <button
          className="plain"
          onClick={() => {
            setLinear(!linear);
            root.current?.scrollIntoView({ behavior: "instant" });
          }}
        >
          {linear ? "View journey" : "Read as text"}
        </button>
      </div>
    </div>
  );
}
