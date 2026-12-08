"use client";

import { useEffect, useState } from "react";
import { fmt } from "@/components/admin/Table";
import type { Live as LiveStats } from "@/lib/admin-stats";

const ago = (m: number | null) => (m === null ? "–" : m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`);

/**
 * The few numbers worth a glance right now, whatever the period picked. Fetched again every
 * minute while the tab is in view, and on coming back to it; the rest of the page stays as loaded.
 */
export function Live({ initial, seconds = 60 }: { initial: LiveStats; seconds?: number }) {
  const [live, setLive] = useState(initial);
  useEffect(() => {
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch("/api/admin/live", { cache: "no-store" });
        if (res.ok) setLive((await res.json()) as LiveStats);
      } catch {}
    };
    const id = setInterval(tick, seconds * 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [seconds]);

  const n = (v: number) => <span className="font-mono tabular-nums text-fg">{fmt.format(v)}</span>;
  const items: [string, React.ReactNode][] = [
    ["hour", <>{n(live.hour)} na última hora</>],
    [
      "today",
      <span key="today" className="cursor-help" title={`${fmt.format(live.yesterday)} ontem até esta hora`}>
        {n(live.today)} hoje <span className="text-faint">/ {fmt.format(live.yesterday)} ontem</span>
      </span>,
    ],
    ["downloads", <>{n(live.downloadsToday)} downloads hoje</>],
    ["last", <>último acesso <span className="text-fg">{ago(live.lastView)}</span></>],
    ["lastDl", <>último download <span className="text-fg">{ago(live.lastDownload)}</span></>],
  ];
  return (
    <div className="card flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-[13px] text-muted">
      <span className="flex items-center gap-2" title="Atualiza a cada minuto">
        <span className="relative flex size-2.5">
          {live.now5 ? <span className="absolute inline-flex size-full rounded-full bg-ok opacity-75 motion-safe:animate-ping" /> : null}
          <span className={`relative inline-flex size-2.5 rounded-full ${live.now5 ? "bg-ok" : "bg-faint"}`} />
        </span>
        <span className="font-medium text-fg">{n(live.now5)} agora</span>
        <span className="text-faint">/ {fmt.format(live.now30)} em 30 min</span>
      </span>
      {items.map(([key, value]) => (
        <span key={key} className="flex items-center gap-5 before:hidden before:h-3 before:w-px before:bg-line-strong sm:before:block">
          <span>{value}</span>
        </span>
      ))}
    </div>
  );
}
