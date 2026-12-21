import { school, degree, favorites } from "@/lib/profile";
export function About() {
  return (
    <section id="about" className="interior personal chapter">
      <div className="aboutme">
        <div>
          <h2>About me</h2>
          <p>
            I’m Ayan, a computer science and finance student at Rutgers. The
            projects above cover computer vision, billing software, a film app
            and a Mac study timer.
          </p>
          <p>Away from the keyboard it’s movies, food and time with friends.</p>
          <a className="jump" href="/resume">
            Full résumé →
          </a>
        </div>
        <div>
          <h3>Education</h3>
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
                Data structures, computer architecture, discrete structures,
                statistics, data management for data science
              </dd>
            </div>
          </dl>
          <h3>Favorite things to watch</h3>
          <dl className="facts">
            {favorites.map(([label, titles]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{titles}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
