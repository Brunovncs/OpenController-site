"use client";

import { useState } from "react";
import { type Place, WorldMap } from "@/components/admin/WorldMap";
import { fmt, pct, Table } from "@/components/admin/Table";
import centroids from "@/data/country-centroids.json";

export type CountryRow = { key: string; visitors: number; downloaders?: number; mins?: number | null };
export type CityRow = { country: string; city: string | null; lat: number | null; lon: number | null; visitors: number; downloaders: number; mins: number | null };

const regions = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const countryName = (code: string) => {
  try {
    return code.length === 2 ? (regions.of(code) ?? code) : code === "?" ? "Desconhecido" : code;
  } catch {
    return code;
  }
};
const ago = (m: number | null | undefined) => (m == null ? "–" : m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`);

const MODES = [
  { key: "country", label: "Por país" },
  { key: "city", label: "Por cidade" },
] as const;

/** The map and its list, either one dot per country or one per city, never both at once. */
export function Places({ countries, cities, visitors }: { countries: CountryRow[]; cities: CityRow[]; visitors: number }) {
  const [mode, setMode] = useState<(typeof MODES)[number]["key"]>("country");
  const centers: Record<string, number[]> = centroids;

  const byCountry = countries
    .map((c) => ({ ...c, downloaders: c.downloaders ?? 0 }))
    .sort((a, b) => b.downloaders - a.downloaders || b.visitors - a.visitors);
  const byCity = cities.filter((c): c is CityRow & { city: string; lat: number; lon: number } => !!c.city && c.lat !== null && c.lon !== null);

  const places: Place[] =
    mode === "country"
      ? byCountry.flatMap((c) => {
          const at = centers[c.key];
          return at ? [{ key: c.key, name: countryName(c.key), lat: at[0], lon: at[1], visitors: c.visitors, downloaders: c.downloaders, mins: c.mins ?? null }] : [];
        })
      : byCity.map((c) => ({ key: `${c.country}|${c.city}`, name: `${c.city}, ${countryName(c.country)}`, lat: c.lat, lon: c.lon, visitors: c.visitors, downloaders: c.downloaders, mins: c.mins }));

  const toggle = (
    <div className="inline-flex rounded-full border border-line-strong p-0.5" role="group" aria-label="Agrupar por">
      {MODES.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => setMode(m.key)}
          aria-pressed={m.key === mode}
          className={`rounded-full px-3 py-1 text-[12.5px] transition-colors ${m.key === mode ? "bg-accent/20 text-fg" : "text-muted hover:text-fg"}`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <WorldMap places={places} toolbar={toggle} size={mode === "country" ? 20 : 7} />
      <div className="mt-6">
        {mode === "country" ? (
          <Table
            rows={byCountry}
            bar={(r) => r.downloaders}
            max={15}
            cols={[
              { label: "País", value: (r) => countryName(r.key) },
              { label: "Downloads", value: (r) => fmt.format(r.downloaders), num: true },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Baixaram", value: (r) => pct(r.downloaders, r.visitors), num: true },
              { label: "Do total", value: (r) => pct(r.visitors, visitors), num: true },
              { label: "Última", value: (r) => ago(r.mins), num: true },
            ]}
          />
        ) : (
          <Table
            rows={byCity}
            bar={(r) => r.visitors}
            max={15}
            empty="Nenhuma cidade no período."
            cols={[
              { label: "Cidade", value: (r) => `${r.city}, ${countryName(r.country)}` },
              { label: "Downloads", value: (r) => fmt.format(r.downloaders), num: true },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Baixaram", value: (r) => pct(r.downloaders, r.visitors), num: true },
              { label: "Última", value: (r) => ago(r.mins), num: true },
            ]}
          />
        )}
      </div>
    </div>
  );
}
