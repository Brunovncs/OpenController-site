import { githubHeaders } from "@/lib/github";
import { REPO } from "@/lib/site";

/**
 * The star count, for the header to update itself. The pages are cached until a deploy or release,
 * so the number they carry goes stale; this one is cached by the CDN for an hour instead, which
 * costs one function call per hour and no ISR writes.
 */
export async function GET() {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, { headers: githubHeaders(), cache: "no-store" });
    const json = res.ok ? ((await res.json()) as { stargazers_count?: number }) : null;
    if (typeof json?.stargazers_count === "number") {
      return Response.json(
        { stars: json.stargazers_count },
        { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" } },
      );
    }
  } catch {}
  return Response.json({ stars: null }, { headers: { "Cache-Control": "public, s-maxage=60" } });
}
