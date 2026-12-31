import { Header } from "./Header";
import Desert from "./Desert";
import { Sky } from "./Sky";
import { Horizon } from "./Horizon";
import { Atlas } from "./Atlas";
import { DesertMap } from "./DesertMap";
import { Directory } from "./Directory";
import { Experience } from "./Experience";
import { Project } from "./Project";
import { Research } from "./Research";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { portfolioOrder } from "@/lib/brand";
import "./b.css";
import "./interior.css";
import "./experience.css";
import "./closet.css";
import "./world.css";
import "./study.css";
import "./cinema.css";
export default function Home() {
  return (
    <main className="folio" id="top">
      <Sky />
      <Header />
      <Desert />
      <section id="experience" className="ch ch-experience">
        <Horizon name="front" />
        <div className="ch-body">
          <h2 className="chapter-title">Experience</h2>
          <Experience />
        </div>
      </section>
      <section id="work" className="ch ch-work">
        <Horizon name="canyon" />
        <div className="ch-body">
          <h2 className="chapter-title">Featured projects</h2>
          <Directory />
          {portfolioOrder.slice(0, 3).map((w) => (
            <Project work={w} key={w.slug} />
          ))}
        </div>
      </section>
      <section id="more" className="ch ch-more">
        <Horizon name="plateau" />
        <div className="ch-body">
          <h2 className="chapter-title">Just getting started</h2>
          {portfolioOrder.slice(3).map((w) => (
            <Project work={w} key={w.slug} />
          ))}
        </div>
      </section>
      <section id="research" className="ch ch-research">
        <div className="ch-body">
          <h2 className="chapter-title">Research &amp; Benchmarks</h2>
          <Research />
        </div>
      </section>
      <section id="skills" className="ch ch-skills">
        <div className="ch-body">
          <h2 className="chapter-title">Technical skills</h2>
          <Atlas />
        </div>
      </section>
      <About />
      <Contact />
      <DesertMap />
    </main>
  );
}
