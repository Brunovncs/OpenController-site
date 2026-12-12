"use client";

import { useState, type ReactNode } from "react";

/** Shows `after` only once the [data-download] button among `children` is clicked. */
export function AfterDownload({ children, after }: { children: ReactNode; after: ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <div
      onClickCapture={(e) => {
        if ((e.target as Element).closest("[data-download]")) setShown(true);
      }}
    >
      {children}
      <div hidden={!shown} className="after-download">
        {after}
      </div>
    </div>
  );
}
