import Link from "next/link";
import { Nav } from "@/components/Nav";
import { StackController } from "@/components/StackController";
import { Reveal } from "@/components/Reveal";
import { ProjectIcon } from "@/components/ProjectIcon";
import { ListedDemo } from "@/components/demos/ListedDemo";
import { RouteDemo } from "@/components/demos/RouteDemo";
import { MarginDemo } from "@/components/demos/MarginDemo";
import { FlowDemo } from "@/components/demos/FlowDemo";
import { projects, site, type ProjectSlug } from "@/lib/projects";

const demos: Record<ProjectSlug, React.ReactNode> = {
  listed: <ListedDemo />,
  routevision: <RouteDemo />,
  marginguard: <MarginDemo />,
  flowstate: <FlowDemo />,
};

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
  </svg>
);

export default function Home() {
  return (
    <>
      <Nav />
      <StackController />
      <main id="top">
        <section className="hero" data-tone="light" aria-labelledby="hero-title">
          <div className="hero-head">
            <h1 id="hero-title">
              <span className="line"><span>Building ambitious</span></span>{" "}
              <span className="line"><span>software, from the model</span></span>{" "}
              <span className="line"><span>to the interface.</span></span>
            </h1>
            <p className="hero-sub">
              I&rsquo;m Ayan, a product engineer studying computer science and finance at Rutgers. Four products I&rsquo;m building:
            </p>
          </div>

          <ul className="index" id="work-index">
            {projects.map((p) => (
              <li key={p.slug}>
                <a className="index-link" href={`#${p.slug}`}>
                  <ProjectIcon slug={p.slug} className="index-icon" />
                  <span className="index-name">{p.name}</span>
                  <span className="index-desc">{p.descriptor}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="stack" id="work">
          {projects.map((p, i) => (
            <section
              key={p.slug}
              id={p.slug}
              className="sheet"
              data-world={p.slug}
              data-tone={p.tone}
              data-flip={i % 2 === 1}
              aria-label={p.name}
            >
              <div className="sheet-inner">
                <div className="sheet-grid">
                  <div className="sheet-copy">
                    <Reveal className="sheet-id">
                      <ProjectIcon slug={p.slug} />
                      <span>{p.name}</span>
                    </Reveal>
                    <Reveal as="h2" delay={60}>{p.title}</Reveal>
                    <Reveal as="p" delay={120}>{p.body}</Reveal>
                    <Reveal as="ul" className="tags" delay={170}>
                      {p.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </Reveal>
                    <Reveal delay={220}>
                      <Link className="cta" href={`/work/${p.slug}`}>
                        View case study <Arrow />
                      </Link>
                    </Reveal>
                  </div>
                  <div className="sheet-demo">{demos[p.slug]}</div>
                </div>
              </div>
            </section>
          ))}
        </div>

        <section className="about" id="about" data-tone="light" aria-labelledby="about-title">
          <div className="about-grid">
            <Reveal as="h2">
              <span id="about-title">I like building the whole thing.</span>
            </Reveal>
            <div className="about-body">
              <Reveal as="p">
                My work sits where a model, a hard systems problem and an interface that has to feel good meet. I move between research code, native apps and the web.
              </Reveal>
              <Reveal as="p" delay={80}>
                I&rsquo;m a Rutgers student working across computer science and finance, which is why so much of what I build cares about being correct and about what it costs when it isn&rsquo;t.
              </Reveal>
              <Reveal as="ul" className="about-meta" delay={140}>
                <li><span>Studying</span><span>Computer science and finance, Rutgers</span></li>
                <li><span>Worked with</span><span>Knowt, Blockhouse Capital, Rutgers Blueprint</span></li>
              </Reveal>
            </div>
          </div>

          <div className="contact" id="contact">
            <p className="contact-label">Have something worth building?</p>
            <a className="contact-mail" href={`mailto:${site.email}`}>
              {site.email}
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12 12 4M5.5 4H12v6.5" />
              </svg>
            </a>
          </div>

          <footer className="footer">
            <span>&copy; {new Date().getFullYear()} {site.name}</span>
            <a href={site.github} rel="noopener">GitHub</a>
          </footer>
        </section>
      </main>
    </>
  );
}
