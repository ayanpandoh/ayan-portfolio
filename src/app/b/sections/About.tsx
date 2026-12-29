"use client";
import { useState } from "react";
import { school, degree, favorites } from "@/lib/profile";
import { Art } from "../../showcase/Art";
import { Horizon } from "../Horizon";

const FILMS = [
  ["hunting", "Good Will Hunting", "#c9793f"],
  ["memento", "Memento", "#1d3b45"],
  ["prestige", "The Prestige", "#5a1c1f"],
  ["interstellar", "Interstellar", "#0d1017"],
] as const;

export function About() {
  const [film, pick] = useState(0);
  const [id, title, tone] = FILMS[film];
  return (
    <section id="about" className="ch ch-interests">
      <Horizon name="cliff" />
      <div className="ch-body">
        <h2 className="chapter-title">Away from the keyboard</h2>
        <div className="interests">
          <div>
            <div className="screen" style={{ "--film": tone } as React.CSSProperties}>
              <div className="screen-picture" role="img" aria-label={`A drawn poster for ${title}`}>
                <Art id={id} />
              </div>
            </div>
            <div className="screen-legs" aria-hidden>
              <i />
              <i />
            </div>
            <div className="films" role="group" aria-label="Favorite films">
              {FILMS.map(([key, name], i) => (
                <button key={key} type="button" aria-pressed={i === film} onClick={() => pick(i)}>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p>Most of what I build starts with something I was already curious about.</p>
            <p>
              I like movies enough to argue about their order, which is how <a href="#listed">Listed</a> started. I
              like sports, and wanted to see what game film could tell me if it were data, so I built{" "}
              <a href="#routevision">RouteVision</a>. Studying finance next to computer science made me ask who checks
              that a bill matches the contract, which became <a href="#marginguard">MarginGuard</a>.
            </p>
            <p>
              Good Will Hunting is a favorite, as are Christopher Nolan’s films. For series and universes it’s{" "}
              {favorites[2][1].replace(", DC", " and DC")}. The rest of the time goes to food and friends.
            </p>
            <dl className="facts">
              <div>
                <dt>School</dt>
                <dd>{school}</dd>
              </div>
              <div>
                <dt>Degree</dt>
                <dd>{degree}</dd>
              </div>
              <div>
                <dt>Coursework</dt>
                <dd>
                  Data structures, computer architecture, discrete structures I and II, linear algebra,
                  statistics
                </dd>
              </div>
            </dl>
            <a className="jump" href="/Ayan_Pandoh.pdf">
              Full résumé →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
