"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

/** Copies `text`, and shows a check for a moment. `ev` names the click in the statistics. */
export function CopyButton({ text, label, done, ev, evLabel }: { text: string; label: string; done: string; ev?: string; evLabel?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(id);
  }, [copied]);

  return (
    <button
      type="button"
      aria-label={copied ? done : label}
      title={copied ? done : label}
      data-ev={ev}
      data-ev-label={evLabel}
      onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {})}
      className="inline-grid size-6 place-items-center rounded-md text-faint transition-colors hover:bg-white/[0.06] hover:text-fg"
    >
      {copied ? <CheckIcon width={13} height={13} className="text-accent" /> : <CopyIcon width={13} height={13} />}
    </button>
  );
}
