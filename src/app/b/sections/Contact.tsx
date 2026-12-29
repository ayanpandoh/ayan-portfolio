import { brand } from "@/lib/brand";
import { Horizon } from "../Horizon";
export function Contact() {
  return (
    <footer id="contact" className="closing ch ch-contact">
      <Horizon name="rest" />
      <div className="ch-body">
        <h2 className="chapter-title">Get in touch</h2>
        <p>I’m looking for software engineering internships for Summer 2027.</p>
        <a className="mail" href={"mailto:" + brand.email}>
          {brand.email} ↗
        </a>
        <div>
          <a href={brand.linkedin}>LinkedIn ↗</a>
          <a href={brand.github}>GitHub ↗</a>
          <a href="/Ayan_Pandoh.pdf">Resume →</a>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
