import { Header } from "./Header";
import Desert from "./Desert";
import { Sky } from "./Sky";
import { Horizon } from "./Horizon";
import { Atlas } from "./Atlas";
import { DesertMap } from "./DesertMap";
import { Showcase } from "../showcase/Showcase";
import { Journey } from "./Journey";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { portfolioOrder } from "@/lib/brand";
import "./b.css";
import "./interior.css";
import "./journey.css";
import "./world.css";
export default function Home() {
  return (
    <main className="folio" id="top">
      <Sky />
      <Header />
      <Desert intro="I study computer science and finance at Rutgers, and I build full-stack software and cloud infrastructure." />
      <section id="work" className="ch ch-work">
        <Horizon name="canyon" />
        <div className="ch-body">
          <h2 className="chapter-title">Selected projects</h2>
          {portfolioOrder.map((w) => (
            <div className="project" id={w.slug} key={w.slug}>
              <div className="project-head">
                <h3>{w.name}</h3>
                <p>{w.desc}</p>
              </div>
              <Showcase slug={w.slug} />
              <div className="project-foot">
                <p>Built with {w.details.find(([label]) => label === "Built with")![1]}</p>
                {w.site ? (
                  <a className="jump" href={w.site} target="_blank" rel="noreferrer">
                    Read more at {new URL(w.site).hostname} <span>↗</span>
                  </a>
                ) : (
                  <a className="jump" href={"/work/" + w.slug}>
                    Read how {w.name} works <span>→</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section id="skills" className="ch ch-skills">
        <Horizon name="plateau" />
        <div className="ch-body">
          <h2 className="chapter-title">Technical atlas</h2>
          <Atlas />
        </div>
      </section>
      <section id="experience" className="career ch ch-experience">
        <Horizon name="front" />
        <div className="ch-body">
          <Journey />
        </div>
      </section>
      <About />
      <Contact />
      <DesertMap />
    </main>
  );
}
