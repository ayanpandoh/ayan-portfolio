import { published } from "@/lib/journal";
import { notFound } from "next/navigation";
import { Interior } from "../b/Interior";
export default function Journal() {
  if (!published.length) notFound();
  return (
    <Interior area="journal">
      <h1>Engineering journal</h1>
      {published.map((post) => (
        <article key={post.slug} id={post.slug}>
          <small>{post.date}</small>
          <h2>{post.title}</h2>
          {post.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
      ))}
    </Interior>
  );
}
