import { Header } from "./Header";
import { Trail } from "./Trail";
import { Fragment } from "react";
import Desert from "./Desert";
import { Contributions } from "./Contributions";
import { TryIt } from "../work/TryIt";
import { Facts } from "../work/Facts";
import { Journey } from "./Journey";
import { About } from "./sections/About";
import { Contact } from "./sections/Contact";
import { portfolioOrder } from "@/lib/brand";
import "./b.css";
import "./interior.css";
import "./journey.css";
const LINE_2 =
  "Studying Computer Science and Finance at Rutgers, with an interest in software engineering, artificial intelligence and bringing ideas to life. Outside of technology, I have a soft spot for movies, food and spending time with friends!";
export default function Home() {
  return (
    <main className="folio" id="top">
      <Header />
      <Desert intro={LINE_2} />
      <section id="work">
        <h2>Selected work</h2>
        <p className="hint">Each project has a demo you can try.</p>
        {portfolioOrder.map((w, i) => (
          <Fragment key={w.slug}>
            <Trail index={i} />
            <div className="entry" id={w.slug}>
              <TryIt work={w} film={w.slug === "routevision"} />
              <div>
                <h3>{w.name}</h3>
                <p>{w.desc}</p>
                <Facts work={w} />
                <a className="jump" href={"/work/" + w.slug}>
                  Read how {w.name} works <span>→</span>
                </a>
              </div>
            </div>
          </Fragment>
        ))}
      </section>
      <Contributions />
      <section id="experience" className="career">
        <Journey />
      </section>
      <About />
      <Contact />
    </main>
  );
}
