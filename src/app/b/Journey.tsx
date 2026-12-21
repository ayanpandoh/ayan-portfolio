"use client";
import {loadBurrower,traverse,smooth} from "./burrower";
import { useEffect, useRef, useState } from "react";
import { roles } from "@/lib/profile";

// The last bend carries on behind the distant ridge, beyond the viewport.
const tracks = [0.13, 0.39, 0.65];
function ridge(u: number) {
  return 794 - 98 * u + 35 * Math.sin(u * 12) - Math.max(0, u - 0.7) * 170;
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
      const radius=Math.min(85,78/aspect)*(1-smooth((head-.8)/.28))
      for(let j=0;j<5;j++){
        ctx.beginPath()
        for(let x=0;x<=Math.min(head*1600,1600);x+=3){
         const u=x/1600
         ctx.lineTo(x,ridge(u)+j*(6+Math.sin(u*37)*2)*(1-u))
        }
        ctx.strokeStyle=j===0?"#ffcd7a":"rgba(255,167,78,.36)"
        ctx.lineWidth=j===0?2.5:1.4
        ctx.stroke()
      }
      traverse(ctx,planes,{head:head*1600,apex:900,half:318,aspect,radius,surface:(x)=>ridge(x/1600)},time/1000,navigator.hardwareConcurrency<=4)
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
              <h3>{r.role}</h3>
              <ul>
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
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
