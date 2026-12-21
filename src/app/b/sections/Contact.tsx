import { brand } from "@/lib/brand";
export function Contact() {
  return (
    <footer id="contact" className="closing">
      <h2>Get in touch</h2>
      <a className="mail" href={"mailto:" + brand.email}>
        {brand.email} ↗
      </a>
      <div>
        <a href={brand.linkedin}>LinkedIn ↗</a>
        <a href={brand.github}>GitHub ↗</a>
        <a href="/resume">Résumé →</a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
