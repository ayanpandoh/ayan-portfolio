import { calendar } from "@/lib/github";
import { Graph } from "./Graph";

// The page is built with a recent copy, then the browser brings it up to date.
export async function Contributions() {
  return <Graph initial={await calendar({ next: { revalidate: 300 } })} />;
}
