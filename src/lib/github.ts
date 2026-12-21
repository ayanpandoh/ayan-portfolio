import { brand } from "@/lib/brand";

export const githubUser = brand.github.split("/").filter(Boolean).pop()!;

export type Calendar = {
  total: string;
  days: { date: string; level: number; label?: string }[];
};

// GitHub's public calendar, read without a token. Returns null if GitHub is
// unreachable or changes its markup, so the page never shows a half-read or
// invented graph.
export async function calendar(cache: RequestInit): Promise<Calendar | null> {
  try {
    const res = await fetch(
      `https://github.com/users/${githubUser}/contributions`,
      {
        ...cache,
        headers: { "X-Requested-With": "XMLHttpRequest" },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!res.ok) return null;
    const html = await res.text();
    const labels = new Map(
      [...html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]+)</g)].map(
        (m) => [m[1], m[2].trim()],
      ),
    );
    const days = [...html.matchAll(/<td[^>]*data-date=[^>]*>/g)]
      .map(([tag]) => ({
        date: tag.match(/data-date="([^"]+)"/)![1],
        level: Number(tag.match(/data-level="(\d)"/)?.[1] ?? 0),
        label: labels.get(tag.match(/\sid="([^"]+)"/)?.[1] ?? ""),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const total = html.match(
      /([\d,]+)\s+contributions?\s+in the last year/,
    )?.[1];
    return total && days.length > 300 ? { total, days } : null;
  } catch {
    return null;
  }
}
