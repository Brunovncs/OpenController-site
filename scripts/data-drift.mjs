// Compares data/models.json and data/pads.json with the copies the app attaches to its latest
// release. Prints GitHub warnings for what differs and always exits 0: a release that hasn't
// attached them, or a network error, is a notice, not a failure.
//
//   node scripts/data-drift.mjs
//
// GITHUB_TOKEN, when set, raises the API's rate limit.

import { readFileSync } from "node:fs";

const REPO = "Brunovncs/OpenController";
const FILES = ["models.json", "pads.json"];
const ci = Boolean(process.env.GITHUB_ACTIONS);

const say = (level, msg) => console.log(ci ? `::${level}::${msg}` : `${level}: ${msg}`);

function headers() {
  const h = { Accept: "application/vnd.github+json", "User-Agent": "open-controller-site-ci", "X-GitHub-Api-Version": "2022-11-28" };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

/** What changed between two lists of models, by USB ids and name. */
function modelChanges(site, app) {
  const key = (m) => `${m.vendor}:${m.product} ${m.name}`;
  const a = new Map(site.map((m) => [key(m), JSON.stringify(m)]));
  const b = new Map(app.map((m) => [key(m), JSON.stringify(m)]));
  return {
    added: [...b.keys()].filter((k) => !a.has(k)),
    removed: [...a.keys()].filter((k) => !b.has(k)),
    changed: [...a.keys()].filter((k) => b.has(k) && a.get(k) !== b.get(k)),
  };
}

/** What changed between two sets of drawings, by name. */
function padChanges(site, app) {
  const a = Object.keys(site);
  const b = Object.keys(app);
  return {
    added: b.filter((k) => !(k in site)),
    removed: a.filter((k) => !(k in app)),
    changed: a.filter((k) => k in app && JSON.stringify(site[k]) !== JSON.stringify(app[k])),
  };
}

function report(file, tag, { added, removed, changed }) {
  if (!added.length && !removed.length && !changed.length) {
    console.log(`${file}: same as ${tag}`);
    return;
  }
  const list = (label, xs) => (xs.length ? `${label} ${xs.length} (${xs.slice(0, 8).join(", ")}${xs.length > 8 ? ", ..." : ""})` : null);
  const parts = [list("added", added), list("removed", removed), list("changed", changed)].filter(Boolean).join("; ");
  say("warning", `data/${file} differs from the one attached to ${tag}: ${parts}. Copy it from the release or from the app.`);
}

async function main() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: headers() });
  if (!res.ok) return say("notice", `Could not read the latest release (${res.status}); data drift not checked.`);
  const release = await res.json();
  for (const file of FILES) {
    const asset = release.assets.find((a) => a.name === file);
    if (!asset) {
      say("notice", `${release.tag_name} has no ${file} attached yet; data/${file} not checked.`);
      continue;
    }
    const got = await fetch(asset.browser_download_url, { headers: { "User-Agent": "open-controller-site-ci" } });
    if (!got.ok) {
      say("notice", `Could not download ${file} from ${release.tag_name} (${got.status}).`);
      continue;
    }
    const app = await got.json();
    const site = JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"));
    report(file, release.tag_name, file === "models.json" ? modelChanges(site, app) : padChanges(site, app));
  }
}

main().catch((e) => say("notice", `Data drift not checked: ${e.message}`));
