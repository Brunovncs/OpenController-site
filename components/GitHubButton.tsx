"use client";

import { useEffect, useState } from "react";
import { REPO_URL } from "@/lib/site";
import { fmt } from "@/lib/text";
import { GitHubIcon, StarIcon } from "./icons";
import { useCommon } from "./lang";

/** Starts with the count the page was built with and swaps in the current one from /api/stars. */
export function GitHubButton({ stars: built }: { stars: number | null }) {
  const [stars, setStars] = useState(built);
  const label = useCommon().stars;

  useEffect(() => {
    fetch("/api/stars")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { stars?: number | null } | null) => {
        if (typeof d?.stars === "number") setStars(d.stars);
      })
      .catch(() => {});
  }, []);

  return (
    <a
      href={REPO_URL} target="_blank" rel="noopener noreferrer"
      className="btn btn-ghost h-9 gap-2 rounded-[10px] px-3 text-[13px]"
      aria-label={stars ? fmt(label, { n: stars }) : "GitHub"}
    >
      <GitHubIcon />
      <span className="hidden sm:max-[1099px]:inline">GitHub</span>
      {stars ? (
        <span className="flex items-center gap-1 border-l border-line-strong pl-2 font-mono text-[12px] text-muted">
          <StarIcon width={12} height={12} />
          {stars.toLocaleString("en-US")}
        </span>
      ) : null}
    </a>
  );
}
