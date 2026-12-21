import { calendar } from "@/lib/github";

// Always reads GitHub afresh. The CDN may share one answer for a minute, so a
// busy page does not turn into a request to GitHub per visitor.
export async function GET() {
  const data = await calendar({ cache: "no-store" });
  if (!data) return Response.json(null, { status: 502 });
  return Response.json(data, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60" },
  });
}
