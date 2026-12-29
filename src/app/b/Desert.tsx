"use client";
import {loadBurrower,traverse} from "./burrower";
import { useEffect, useRef, useState } from "react";
import { SandTitle } from "./SandTitle";
import { brand } from "@/lib/brand";

export default function Desert() {
  const [paused, setPaused] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const creature = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const fx = useRef<HTMLCanvasElement>(null);
  // spot is in the 1600-wide illustration space, at is on the elapsed clock.
  const thump = useRef<{ spot: number; at: number } | null>(null);
  const cycle = useRef(0);
  const plant = useRef<(clientX?: number) => void>(() => {});
  useEffect(() => {
    const el = box.current!,
      canvas = fx.current!,
      ctx = canvas.getContext("2d");
    const plate = creature.current!.getContext("2d");
    if (!ctx || !plate || paused) return;
    const planes = loadBurrower();
    const [hull, weight] = ["body", "weight"].map((part) => {
      const image = new Image();
      image.src = `/desert/thumper-${part}.svg`;
      return image;
    });
    const reduce = matchMedia("(prefers-reduced-motion:reduce)");
    const lite =
      navigator.hardwareConcurrency <= 4 ||
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData;
    let frame = 0,
      last = 0,
      px = 0,
      py = 0,
      visible = true;
    const prints:{x:number;y:number;at:number;angle:number}[]=[]
    let pointerX=0,pointerY=0
    let depth=0
    const particles = Array.from({ length: lite ? 65 : 220 }, () => [
      Math.random() * 1600,
      Math.random() * 215,
      Math.random(),
    ]);
    function draw(time: number) {
      if (!ctx || !visible || document.hidden || reduce.matches) return;
      frame = requestAnimationFrame(draw);
      if (time - last < (lite ? 49 : 30)) return;
      elapsed.current += Math.min(70, time - last) / 1000;
      last = time;
      const scroll = Math.max(
        0,
        Math.min(1, -el.getBoundingClientRect().top / el.offsetHeight),
      );
      depth+=(scroll-depth)*.17
      const p=depth
      const t = elapsed.current;
      el.style.setProperty("--orbit", String(Math.sin(t * 0.15)));
      el.style.setProperty("--depth", String(p));
      const mobile = el.clientWidth <= 760;
      const aspect=canvas.clientWidth/canvas.clientHeight/1.6
      const ground=(x:number)=>(mobile?812:712)+45*Math.sin(x/277-.28)+p*36
      const {radius,center,clear}=room(mobile,aspect,ground)
      const half=mobile?345:365
      // Travel right to left. The cycle seam lies beyond both viewport edges.
      let head=((t*98+360*p-cycle.current)%3150)-180
      let apex=1600-center
      let shown=1
      const call=thump.current
      if(call){
        const age=t-call.at
        const run=(2*half+450)/190
        if(age<.5)shown=1-age/.5
        else if(age<.5+run){
          apex=1600-Math.max(call.spot,clear)
          head=apex-half-150+(age-.5)*190
          shown=Math.min(1,(age-.5)/.4,(.5+run-age)/.4)
        }else{
          // Restart the usual cycle with the head still off screen.
          thump.current=null
          cycle.current=t*98+360*p
          head=-180
        }
      }
      creature.current!.style.opacity=String(shown)
      plate!.clearRect(0,0,1600,1000)
      plate!.save()
      plate!.translate(1600,0);plate!.scale(-1,1)
      traverse(plate!,planes,{head,apex,half,radius,aspect,surface:ground},t,!!lite)
      plate!.restore()
      ctx.clearRect(0,0,1600,1000)
      ctx.fillStyle = "#ffda87";
      for (const [x, y, v] of particles) {
        ctx.globalAlpha = 0.15 + 0.58 * v;
        ctx.fillRect(
          (x + t * (17 + v * 38)) % 1600,
          657 + y + Math.sin(t + v * 30) * 7,
          1 + v * 4,
          0.6 + v,
        );
      }
      pointerX+=(px-pointerX)*.08
      pointerY+=(py-pointerY)*.08
      el.style.setProperty("--wind",String(pointerX))
      ctx.save()
      for(let i=0;i<prints.length;i++){
        const mark=prints[i],age=t-mark.at
        if(age>3.8)continue
        ctx.save();ctx.translate(mark.x,mark.y);ctx.rotate(mark.angle)
        ctx.globalAlpha=.58*(1-age/3.8)
        ctx.fillStyle="#70260e";ctx.beginPath();ctx.ellipse(0,0,8,3,0,0,Math.PI*2);ctx.fill()
        ctx.strokeStyle="#ffbc61";ctx.stroke();ctx.restore()
      }
      if(pointerY>.69){
        ctx.lineWidth=1.4
        for(let i=0;i<9;i++){
          ctx.globalAlpha=.36-i*.038;ctx.strokeStyle=i%2?"#ffca70":"#852a16"
          ctx.beginPath();ctx.ellipse((pointerX+.5)*1600-i*4,pointerY*1000,13+i*6,4+i*1.5,-.16,-1.4,1.7);ctx.stroke()
        }
      }
      ctx.restore()
      if(thump.current){
        const spot=Math.max(thump.current.spot,clear)
        stake(spot,ground(1600-spot),t-thump.current.at)
      }
    }
    // The worm never rises behind the introduction. It surfaces beside the text
    // where there is room, and otherwise stays small enough to pass under it.
    function room(mobile:boolean,aspect:number,ground:(x:number)=>number){
      let radius=Math.min(mobile?116:105,(mobile?78:108)/aspect)
      let center=mobile?1010:1140
      let clear=0
      const box=canvas.getBoundingClientRect()
      const copy=[...el.querySelectorAll(".letter .intro, .letter .actions")].map(e=>e.getBoundingClientRect())
      if(copy.length){
        const right=(Math.max(...copy.map(r=>r.right))-box.left)/box.width*1600
        const bottom=(Math.max(...copy.map(r=>r.bottom))-box.top)/box.height*1000
        const edge=(document.documentElement.clientWidth-box.left)/box.width*1600
        const reach=radius*2.3
        if(edge-right>=reach*2){
          clear=right+reach
          center=Math.min(edge-reach,Math.max(center,clear))
        }else radius=Math.min(radius,Math.max(36,(ground(1600-center)-bottom)/(3.1*aspect)))
      }
      return {radius,center,clear}
    }
    function stake(x:number,y:number,age:number){
      if(age>3.2)return
      // Same lift and strike as the experience thumpers.
      const beat=(age/1.3)%1
      const drop=beat<.7?(1-beat/.7)**2:beat<.82?0:((beat-.82)/.18)**3
      const fade=Math.min(1,(3.2-age)*2)
      const tall=canvas.clientHeight*(el.clientWidth<=760?.024:.034) // shorter than the walker
      ctx!.save()
      ctx!.translate(x,y)
      // Draw in screen pixels so the stretched scene does not squash it.
      ctx!.scale(1600/canvas.clientWidth,1000/canvas.clientHeight)
      ctx!.strokeStyle="#ffda87"
      ctx!.lineWidth=1.5
      for(let i=0;i<3;i++){
        const wave=(beat+i/3)%1
        ctx!.globalAlpha=(1-wave)*fade*.8
        ctx!.beginPath();ctx!.ellipse(0,0,tall*(.15+wave*.75),tall*(.04+wave*.18),0,0,Math.PI*2);ctx!.stroke()
      }
      ctx!.globalAlpha=fade
      ctx!.drawImage(hull,-tall/4,-tall*.94,tall/2,tall)
      ctx!.drawImage(weight,-tall/4,-tall*.94+tall*.12*drop,tall/2,tall)
      ctx!.restore()
    }
    plant.current=(clientX)=>{
      if(thump.current||reduce.matches)return
      const r=canvas.getBoundingClientRect()
      const at=(cx:number)=>((cx-r.left)/r.width)*1600
      const mobile=el.clientWidth<=760
      // Keep the whole breach on screen.
      const low=at(0)+(mobile?200:260)
      const high=at(document.documentElement.clientWidth)-200
      const wanted=clientX===undefined?(mobile?1010:1140):at(clientX)
      const spot=low>high?(low+high)/2:Math.min(high,Math.max(low,wanted))
      thump.current={spot,at:elapsed.current}
    }
    function tap(e:MouseEvent){
      if((e.target as Element).closest("a,button,.letter"))return
      const r=canvas.getBoundingClientRect()
      if((e.clientY-r.top)/r.height>(el.clientWidth<=760?.76:.68))plant.current(e.clientX)
    }
    function start() {
      cancelAnimationFrame(frame);

      if (reduce.matches) {
        ctx?.clearRect(0, 0, 1600, 1000);
        plate?.clearRect(0, 0, 1600, 1000);
        el.removeAttribute("style");
        thump.current = null;
        creature.current!.style.opacity = "1";
      } else if (visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    observer.observe(el);
    function pointer(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width-.5;
      py = (e.clientY - r.top) / r.height;
      if(lite||reduce.matches||py<(el.clientWidth<=760?.8:.73)||py>.88)return
      const x=(px+.5)*1600,y=py*1000
      const prev=prints.at(-1)
      if(prev&&Math.hypot(x-prev.x,y-prev.y)<36)return
      prints.push({x,y:y+(prints.length%2?5:-5),at:elapsed.current,angle:prev?Math.atan2(y-prev.y,x-prev.x):0})
      if(prints.length>30)prints.splice(0,2)
    }
    el.addEventListener("pointermove", pointer);
    el.addEventListener("click", tap);
    document.addEventListener("visibilitychange", start);
    reduce.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointermove", pointer);
      el.removeEventListener("click", tap);
      plant.current = () => {};
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
    };
  }, [paused]);
  return (
    <div className="cover" ref={box}>
      <div className="world" aria-hidden>
        <div className="sun" />
        <div className="moon" />
        <div className="ridges" />

        <div className="distance" />
        <div className="crest" />
        <canvas className="breach" ref={creature} width={1600} height={1000} />
        <div className="front" />
        <svg
          className="walker"
          viewBox="0 0 1600 1000"
          preserveAspectRatio="none"
          fill="#20120e"
        >
          <g transform="translate(339 795)">
            <ellipse cy="-35" rx="4.5" ry="5" />
            <path d="M-4 -31L5 -31 10 -9 5 -9 6 4 3 4 0 -9 -5 3 -8 2 -6 -12 -13 -9Z" />
            <path d="M-2 -30Q-18 -28 -32 -32Q-25 -29 -13 -27L-28 -26 -4 -25Z" />
            <path d="M5 -27L13 -15 10 -15 3 -21Z" />
            <path d="M-6 1L5 2 -80 9Z" />
          </g>
        </svg>
        <canvas ref={fx} width="1600" height="1000" />
      </div>
      <div className="letter">
        <SandTitle />
        <p className="role">
          Software Engineer <span>open to Summer 2027 internships</span>
        </p>
        <p className="fields">
          <span>AI Systems</span> <span>Computer Vision</span> <span>Backend Engineering</span>
        </p>
        <p className="intro">
          I’m a Computer Science and Finance student at Rutgers. I built exam infrastructure at{" "}
          <a href="#knowt">Knowt</a> and evaluated AI agents at <a href="#blockhouse">Blockhouse Capital</a>. Now
          I’m exploring software verification and computer vision through <a href="#marginguard">MarginGuard</a> and{" "}
          <a href="#routevision">RouteVision</a>.
        </p>
        <div className="actions">
          <a className="primary" href="#work">View projects</a>
          <a href="/Ayan_Pandoh.pdf">Resume</a>
          <a href={brand.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={brand.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
      <button
        className="thumper"
        disabled={paused}
        onClick={() => plant.current()}
      >
        Plant a thumper
      </button>
      <button
        className="freeze"
        aria-label={paused ? "Play landscape" : "Pause landscape"}
        onClick={() => {
          document.documentElement.toggleAttribute("data-still", !paused);
          setPaused(!paused);
          window.dispatchEvent(new Event("motionchange"));
        }}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden
        >
          <path
            d={paused ? "M3 1L14 8 3 15Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}
          />
        </svg>
      </button>
      <a className="descend" href="#experience">
        Experience <span>↓</span>
      </a>
    </div>
  );
}
