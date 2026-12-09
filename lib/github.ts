import { REPO } from "./site";

/** Release asset names. Up to 0.8.8 the Mac had an Apple silicon and an Intel build; from 0.8.9 it has one universal app. */
export const PLATFORMS = ["windows-x64", "windows-arm64", "linux-x64", "linux-arm64", "macos-universal", "macos-arm64", "macos-x64"] as const;
export type Platform = (typeof PLATFORMS)[number];
export type Os = "windows" | "linux" | "mac";

export type Asset = {
  name: string;
  url: string;
  size: number;
  shaUrl: string | null;
  /** The file's SHA-256 in hex, from the digest GitHub keeps for each asset. */
  sha256: string | null;
};

export type Release = {
  version: string;
  url: string;
  publishedAt: string | null;
  assets: Partial<Record<Platform, Asset>>;
};

type ApiAsset = { name: string; size: number; browser_download_url: string; digest?: string | null };
export type ApiRelease = {
  tag_name: string;
  html_url: string;
  published_at: string | null;
  assets: ApiAsset[];
  body?: string | null;
  draft?: boolean;
  prerelease?: boolean;
};

/** A published version and its notes, which are that version's section of the app's CHANGELOG.md. */
export type ReleaseNotes = {
  version: string;
  url: string;
  publishedAt: string;
  notes: string;
};

/**
 * Kept until the next deploy or until app/api/revalidate clears it when the app's release workflow
 * publishes a version. No timer: hourly refreshes regenerated every page and blew the ISR write quota.
 */
const REVALIDATE = false;
export const RELEASE_TAG = "release";

export function githubHeaders(): HeadersInit {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "open-controller-site",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/** "sha256:<hex>" as GitHub writes it, or null for an asset uploaded before it kept digests. */
function sha256Of(digest: string | null | undefined): string | null {
  const m = digest?.match(/^sha256:([0-9a-f]{64})$/i);
  return m ? m[1].toLowerCase() : null;
}

export function parseRelease(r: ApiRelease): Release {
  const assets: Partial<Record<Platform, Asset>> = {};
  const byName = new Map(r.assets.map((a) => [a.name, a]));
  for (const a of r.assets) {
    // Linux also has .deb and .rpm packages next to the tarball, which is the one offered.
    if (a.name.endsWith(".sha256") || a.name.endsWith(".deb") || a.name.endsWith(".rpm")) continue;
    // Windows has an installer and a zip to run without installing; the installer comes first.
    const setup = PLATFORMS.find((p) => a.name.includes(`-${p}-setup.`));
    const platform = setup ?? PLATFORMS.find((p) => a.name.includes(`-${p}.`));
    if (!platform || (assets[platform] && !setup)) continue;
    const sha = byName.get(`${a.name}.sha256`);
    assets[platform] = {
      name: a.name,
      url: a.browser_download_url,
      size: a.size,
      shaUrl: sha ? sha.browser_download_url : null,
      sha256: sha256Of(a.digest),
    };
  }
  return {
    version: r.tag_name.replace(/^v/, ""),
    url: r.html_url,
    publishedAt: r.published_at,
    assets,
  };
}

/**
 * The builds of a system the page offers for a release, the x64 one first. ARM shows only when the
 * release has it, and a Mac gets the universal app unless the release only has the older pair.
 */
export function platformsFor(os: Os, release: Release | null): Platform[] {
  const has = (p: Platform) => Boolean(release?.assets[p]);
  if (os === "mac")
    return has("macos-universal") || !(has("macos-arm64") || has("macos-x64")) ? ["macos-universal"] : ["macos-arm64", "macos-x64"];
  const [x64, arm]: [Platform, Platform] = os === "windows" ? ["windows-x64", "windows-arm64"] : ["linux-x64", "linux-arm64"];
  return has(arm) ? [x64, arm] : [x64];
}

export async function getLatestRelease(): Promise<Release | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: githubHeaders(),
      next: { revalidate: REVALIDATE, tags: [RELEASE_TAG] },
    });
    if (!res.ok) return null;
    return parseRelease((await res.json()) as ApiRelease);
  } catch {
    return null;
  }
}

/** Every published version, newest first, or null when GitHub does not answer. */
export async function getReleases(): Promise<ReleaseNotes[] | null> {
  const out: ReleaseNotes[] = [];
  try {
    for (let page = 1; page <= 5; page++) {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${page}`, {
        headers: githubHeaders(),
        next: { revalidate: REVALIDATE, tags: [RELEASE_TAG] },
      });
      if (!res.ok) return out.length ? out : null;
      const list = (await res.json()) as ApiRelease[];
      for (const r of list) {
        if (r.draft || r.prerelease || !r.published_at) continue;
        out.push({ version: r.tag_name.replace(/^v/, ""), url: r.html_url, publishedAt: r.published_at, notes: r.body ?? "" });
      }
      if (list.length < 100) break;
    }
    return out;
  } catch {
    return out.length ? out : null;
  }
}

export async function getStars(): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: githubHeaders(),
      next: { revalidate: REVALIDATE, tags: [RELEASE_TAG] },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { stargazers_count?: number };
    return typeof json.stargazers_count === "number" ? json.stargazers_count : null;
  } catch {
    return null;
  }
}

/** The first version of the app with a feature, so the site mentions it only once it is out. */
export const SINCE = { reports: "0.8.0", mapping: "0.8.11" } as const;

/** Whether `version` (the latest release) is `since` or later. */
export function hasFeature(version: string | null | undefined, since: string): boolean {
  if (!version) return false;
  const a = version.split(/[.-]/).map((n) => parseInt(n, 10) || 0);
  const b = since.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

export function formatSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}
