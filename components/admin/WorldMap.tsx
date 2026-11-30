"use client";

/**
 * Where visitors are, as blue dots on a dot-matrix world. The land is Natural Earth's 50m land
 * (world-atlas) sampled every 1.5° into data/world-land.json, drawn equirectangular: x is longitude
 * and y latitude, so a place needs no projection math beyond a scale.
 */

import { useMemo, useState } from "react";
import world from "@/data/world-land.json";

export type Place = {
  key: string;
  name: string;
  lat: number;
  lon: number;
  visitors: number;
  downloaders: number;
  /** Minutes since the last view from there, when known. */
  mins: number | null;
  /** Placed at the country's center: no city was recorded. */
  approx: boolean;
};

const W = 1000;
const UNIT = W / 360;
const H = (world.top - world.bottom) * UNIT;
const px = (lon: number) => (lon + 180) * UNIT;
const py = (lat: number) => (world.top - lat) * UNIT;

const VIEWS = [
  { key: "world", label: "Mundo", box: [-180, world.top, 180, world.bottom] },
  { key: "americas", label: "Américas", box: [-128, 58, -28, -56] },
  { key: "europe", label: "Europa", box: [-14, 66, 42, 34] },
  { key: "brazil", label: "Brasil", box: [-76, 6, -32, -34] },
  { key: "asia", label: "Ásia", box: [60, 52, 150, -12] },
] as const;

const LAND = (() => {
  const s = world.step * UNIT;
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = "";
  world.land.forEach((runs, row) => {
    for (const run of runs.split(" ").filter(Boolean)) {
      const [start, length] = run.split(":").map(Number);
      for (let col = start; col < start + length; col++) d += `M${r((col + 0.5) * s)} ${r((row + 0.5) * s)}h0`;
    }
  });
  return d;
})();

const fmt = new Intl.NumberFormat("pt-BR");
const ago = (m: number) => (m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`);

/** Above the point, or below it near the top edge; pulled inwards near the sides. */
function Tip({ left, top, children }: { left: number; top: number; children: React.ReactNode }) {
  const x = left < 18 ? "translate-x-[-12px]" : left > 82 ? "-translate-x-[calc(100%-12px)]" : "-translate-x-1/2";
  const y = top < 30 ? "translate-y-[14px]" : "-translate-y-[calc(100%+14px)]";
  return (
    <div
      className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-md border border-line-strong bg-bg/95 px-2.5 py-1.5 text-[12px] shadow-lg ${x} ${y}`}
      style={{ left: `${left}%`, top: `${top}%` }}
    >
      {children}
    </div>
  );
}

export function WorldMap({ places }: { places: Place[] }) {
  const [view, setView] = useState<(typeof VIEWS)[number]["key"]>("world");
  const [hover, setHover] = useState<Place | null>(null);

  // The region grows to the map's own shape around its center, so the SVG is never letterboxed
  // and a point's share of the box is its share of the element (the tooltip relies on it).
  const [x0, y0, x1, y1] = VIEWS.find((v) => v.key === view)!.box;
  const zoom = Math.max((px(x1) - px(x0)) / W, (py(y1) - py(y0)) / H);
  const vb = { x: (px(x0) + px(x1) - W * zoom) / 2, y: (py(y0) + py(y1) - H * zoom) / 2, w: W * zoom, h: H * zoom };

  const dots = useMemo(() => {
    const top = Math.max(...places.map((p) => p.visitors), 1);
    return places
      .map((p) => ({ ...p, r: 3 + 20 * Math.sqrt(p.visitors / top) }))
      .sort((a, b) => b.r - a.r);
  }, [places]);

  const recent = places.filter((p) => p.mins !== null && p.mins < 60).length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap rounded-full border border-line-strong p-0.5" role="group" aria-label="Região do mapa">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setView(v.key)}
              aria-pressed={v.key === view}
              className={`rounded-full px-3 py-1 text-[12.5px] transition-colors ${v.key === view ? "bg-white/[0.09] text-fg" : "text-muted hover:text-fg"}`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-faint">
          <span className="flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <circle cx="7" cy="7" r="6" className="fill-accent/25 stroke-accent" strokeWidth="1" />
              <circle cx="7" cy="7" r="3" className="fill-accent" />
            </svg>
            visitantes · miolo: baixaram
          </span>
          <span className="flex items-center gap-1.5">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            última hora{recent ? ` (${recent})` : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
              <circle cx="6" cy="6" r="5" fill="none" className="stroke-accent" strokeWidth="1" strokeDasharray="2 2" />
            </svg>
            só o país
          </span>
        </p>
      </div>

      <div className="relative overflow-hidden rounded-[14px] border border-line bg-panel">
        <svg
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          className="block h-auto w-full"
          style={{ aspectRatio: `${W} / ${H}` }}
          role="img"
          aria-label={`Mapa com ${places.length} lugares de onde vieram visitas`}
          onMouseLeave={() => setHover(null)}
        >
          <path d={LAND} stroke="rgb(255 255 255 / 0.24)" strokeWidth={Math.min(2 / Math.sqrt(zoom), 7)} strokeLinecap="round" vectorEffect="non-scaling-stroke" fill="none" />
          {dots.map((p) => {
            const cx = px(p.lon);
            const cy = py(p.lat);
            const r = p.r * zoom;
            const core = r * Math.sqrt(Math.min(p.downloaders / p.visitors, 1));
            const live = p.mins !== null && p.mins < 60;
            return (
              <g key={p.key} onMouseEnter={() => setHover(p)} className="cursor-default">
                {live ? (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    className="fill-accent/50 motion-safe:animate-ping"
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  />
                ) : null}
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  className={`stroke-accent ${hover?.key === p.key ? "fill-accent/45" : live ? "fill-accent/40" : "fill-accent/25"}`}
                  strokeWidth={1}
                  strokeOpacity={live ? 1 : 0.8}
                  strokeDasharray={p.approx ? "2.5 2" : undefined}
                  vectorEffect="non-scaling-stroke"
                />
                {core > 0 ? <circle cx={cx} cy={cy} r={core} className="fill-accent" fillOpacity={0.85} pointerEvents="none" /> : null}
              </g>
            );
          })}
        </svg>

        {hover ? (
          <Tip left={((px(hover.lon) - vb.x) / vb.w) * 100} top={((py(hover.lat) - vb.y) / vb.h) * 100}>
            <p className="font-medium text-fg">{hover.name}</p>
            <p className="text-muted">
              {fmt.format(hover.visitors)} visitantes · {fmt.format(hover.downloaders)} baixaram
            </p>
            {hover.mins !== null ? <p className="text-faint">última visita {ago(hover.mins)}</p> : null}
            {hover.approx ? <p className="text-faint">sem cidade: no centro do país</p> : null}
          </Tip>
        ) : null}

        {!places.length ? <p className="absolute inset-0 grid place-items-center text-[13px] text-faint">Sem visitas no período.</p> : null}
      </div>
    </div>
  );
}
