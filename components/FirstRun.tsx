"use client";

import { useState, type ReactNode } from "react";

/**
 * A download button's block that shows `panel` (what to expect the first time the app opens, and
 * the file's checksum) once its download link is clicked. Nothing of the panel is in the page's
 * HTML until then, so the layout the boot script picked doesn't move on load.
 */
export function FirstRun({ panel, children }: { panel: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("a[data-download]")) setOpen(true);
      }}
    >
      {children}
      <div aria-live="polite">{open ? panel : null}</div>
    </div>
  );
}
