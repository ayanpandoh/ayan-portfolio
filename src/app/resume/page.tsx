import { Interior } from "../b/Interior";
import { roles, degree, school, expertise } from "@/lib/profile";
import { brand } from "@/lib/brand";
import { Print } from "./Print";
export const metadata = { title: "Résumé · Ayan Pandoh" };
export default function Resume() {
  return (
    <Interior area="resume">
      <Print />
      <h1>{brand.name}</h1>
      <div className="contents">
        <a href={"mailto:" + brand.email}>{brand.email}</a>
        <a href={brand.github}>GitHub</a>
        <a href={brand.linkedin}>LinkedIn</a>
      </div>
      <h2>Education</h2>
      <h3>{school}</h3>
      <p>{degree}</p>
      <h2>Experience</h2>
      {[...roles].reverse().map((r) => (
        <section key={r.company}>
          <small>{r.dates}</small>
          <h3>{r.company}</h3>
          <b>{r.role}</b>
          <ul>
                {r.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
        </section>
      ))}
      <h2>Engineering projects</h2>
      {expertise.map(([, name, body]) => (
        <p key={name}>
          <a href={"/work/" + name.toLowerCase()}>
            <strong>{name}</strong>
          </a>{" "}
          · {body}
        </p>
      ))}
    </Interior>
  );
}
