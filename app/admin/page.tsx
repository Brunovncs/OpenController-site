import { Info } from "lucide-react";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { AdminActions } from "@/components/admin/Passkey";
import { type Place, WorldMap } from "@/components/admin/WorldMap";
import centroids from "@/data/country-centroids.json";
import { requireAdmin } from "@/lib/admin";
import { AI_SOURCES } from "@/lib/analytics";
import { dbReady, rpc } from "@/lib/db";
import { getLatestRelease, getStars } from "@/lib/github";

type Row = Record<string, string | number | null>;
type Bucket = { t: string; visitors: number; views: number; downloads: number };
type Stats = {
  totals: { visitors: number; views: number; downloads: number; downloaders: number; testers: number; searches: number; appReports: number };
  unit: "hour" | "day";
  timeline: Bucket[];
  hours: { h: number; visitors: number; views: number }[];
  recent: { at: string; path: string; source: string; ref_host: string | null; campaign: string | null; country: string | null; city?: string | null; device: string | null }[];
  /** Missing until the schema.sql with cities is run; the map then falls back to countries. */
  places?: { country: string; city: string | null; lat: number | null; lon: number | null; visitors: number; downloaders: number; mins: number | null }[];
  live?: { now5: number; now30: number; hour: number; today: number; yesterday: number; downloadsToday: number; lastView: number | null; lastDownload: number | null };
  sources: { source: string; visitors: number; downloaders: number; testers: number }[];
  referrers: Row[];
  campaigns: Row[];
  landing: Row[];
  pages: Row[];
  clicks: { name: string; label: string | null; n: number; visitors: number }[];
  searches: { name: string; query: string; n: number; empty: number }[];
  tests: { name: string; label: string | null; visitors: number }[];
  funnels: { name: string; label: string | null; n: number; visitors: number }[];
  appReports: Row[];
  countries: { key: string; visitors: number }[];
  systems: { key: string; visitors: number }[];
  devices: { key: string; visitors: number }[];
  browsers: { key: string; visitors: number }[];
  langs: { key: string; visitors: number }[];
  bots: Row[];
  botPages: Row[];
};

const RANGES = [
  { days: 1, label: "24 h" },
  { days: 7, label: "7 dias" },
  { days: 30, label: "30 dias" },
  { days: 90, label: "90 dias" },
  { days: 365, label: "1 ano" },
];

const BAR = "rgb(96 205 255 / 0.7)";
const SEGMENTED = "inline-flex flex-wrap rounded-full border border-line-strong p-0.5";
const segment = (on: boolean) => `rounded-full px-3 py-1 text-[13px] transition-colors ${on ? "bg-white/[0.09] text-fg" : "text-muted hover:text-fg"}`;
const fmt = new Intl.NumberFormat("pt-BR");
const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "–");
const regions = new Intl.DisplayNames(["pt-BR"], { type: "region" });
const country = (code: string) => {
  try {
    return code.length === 2 ? regions.of(code) ?? code : code;
  } catch {
    return code;
  }
};

const where = (code: string | null, city?: string | null) => [city, code ? country(code) : null].filter(Boolean).join(", ") || "–";
const ago = (m: number | null) => (m === null ? "–" : m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`);
const change = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : null);

/** What a number or a chart doesn't say by itself, on hover or keyboard focus instead of under the title. */
function Hint({ children }: { children: string }) {
  return (
    <span
      tabIndex={0}
      aria-label={children}
      className="group/hint relative inline-flex size-5 cursor-help items-center justify-center rounded-full text-faint hover:text-fg focus-visible:text-fg"
    >
      <Info className="size-3.5" aria-hidden />
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full z-30 mt-1.5 hidden w-max max-w-72 -translate-x-1/2 rounded-md border border-line-strong bg-bg px-2.5 py-1.5 text-[12px] font-normal leading-snug tracking-normal text-muted shadow-lg group-hover/hint:block group-focus-visible/hint:block"
      >
        {children}
      </span>
    </span>
  );
}

function Section({ id, title, hint, children, className = "" }: { id?: string; title: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 border-t border-line py-8 ${className}`}>
      <h2 className="flex items-center gap-1.5 text-[15px] font-semibold tracking-tight">
        {title}
        {hint ? <Hint>{hint}</Hint> : null}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

type Col<T> = { label: string; value: (r: T) => React.ReactNode; num?: boolean };

/**
 * A table whose first column also gets a thin bar, so the long ones read at a glance. Past `max`
 * rows the rest stays in the page, shown by a checkbox styled as a link (no client code).
 */
function Table<T>({ rows, cols, bar, empty = "Nada no período.", max = 10 }: { rows: T[]; cols: Col<T>[]; bar?: (r: T) => number; empty?: string; max?: number }) {
  if (!rows.length) return <p className="text-[13px] text-faint">{empty}</p>;
  const top = bar ? Math.max(...rows.map(bar), 1) : 1;
  return (
    <div className="group/table overflow-x-auto">
      <table className="w-full text-[13px]">
        <thead>
          <tr className="text-left text-[12px] text-faint">
            {cols.map((c) => (
              <th key={c.label} className={`border-b border-line pb-2 pr-4 font-normal last:pr-0 ${c.num ? "text-right" : ""}`}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={`border-b border-line/50 hover:bg-white/[0.025] ${i >= max ? "hidden group-has-[input:checked]/table:table-row" : ""}`}>
              {cols.map((c, j) => (
                <td key={c.label} className={`py-1.5 pr-4 align-top last:pr-0 ${c.num ? "whitespace-nowrap text-right font-mono tabular-nums" : "text-fg/90"}`}>
                  {j === 0 && bar ? (
                    <div className="relative">
                      <span className="relative z-10 break-words">{c.value(r)}</span>
                      <span className="absolute inset-y-[-3px] left-0 rounded-r-[3px] opacity-25" style={{ width: `${(bar(r) / top) * 100}%`, background: BAR }} aria-hidden />
                    </div>
                  ) : (
                    c.value(r)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > max ? (
        <label className="mt-2 inline-flex cursor-pointer items-center rounded text-[12px] text-faint hover:text-fg has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-accent">
          <input type="checkbox" className="sr-only" />
          <span className="group-has-[input:checked]/table:hidden">Ver todas ({fmt.format(rows.length)})</span>
          <span className="hidden group-has-[input:checked]/table:inline">Ver menos</span>
        </label>
      ) : null}
    </div>
  );
}

/** `trend` compares with the period just before; `good` says which way is good news, if any. */
function Tile({ label, value, sub, trend, good = "up" }: { label: string; value: number; sub?: string; trend?: { before: number; label: string }; good?: "up" | "down" | null }) {
  const d = trend ? change(value, trend.before) : null;
  const tone = d === null || d === 0 || good === null ? "text-faint" : (d > 0) === (good === "up") ? "text-ok" : "text-warn";
  return (
    <div className="card flex flex-col p-4">
      <p className="text-[12.5px] text-faint">{label}</p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-[26px] tabular-nums leading-none">{fmt.format(value)}</span>
        {d !== null ? (
          <span className={`cursor-help font-mono text-[12px] tabular-nums ${tone}`} title={`${fmt.format(trend!.before)} ${trend!.label}`}>
            {d > 0 ? "▲" : d < 0 ? "▼" : "="} {Math.abs(d)}%
          </span>
        ) : null}
      </p>
      {sub ? <p className="mt-auto pt-2 text-[12px] text-muted">{sub}</p> : null}
    </div>
  );
}

/** The few numbers worth a glance right now, whatever the period picked. */
function Live({ live }: { live: NonNullable<Stats["live"]> }) {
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

type Signal = { tone: "good" | "warn" | "info"; text: React.ReactNode; href?: string };

const TONE = { warn: "bg-warn", good: "bg-ok", info: "bg-accent" };

const BOX = "flex h-full items-start gap-3 rounded-[14px] border border-line bg-panel px-4 py-3 text-[13px] leading-relaxed";

function Signals({ items }: { items: Signal[] }) {
  if (!items.length) return <p className="text-[13px] text-faint">Nada fora do normal no período.</p>;
  return (
    <ul className="grid gap-2 md:grid-cols-2">
      {items.map((s, i) => {
        const body = (
          <>
            <span className={`mt-[7px] size-2 shrink-0 rounded-full ${TONE[s.tone]}`} aria-hidden />
            <span className="flex-1 text-fg/90">{s.text}</span>
            {s.href ? (
              <span className="text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden>
                →
              </span>
            ) : null}
          </>
        );
        return (
          <li key={i}>
            {s.href ? (
              <a href={s.href} className={`group ${BOX} transition-colors hover:border-line-strong hover:bg-panel-2`}>
                {body}
              </a>
            ) : (
              <div className={BOX}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "2026-11-08T14:00" (already in Brasília time) as "08/11 14:00", or "08/11" for whole days. */
const when = (t: string, hour = true) => `${t.slice(8, 10)}/${t.slice(5, 7)}${hour ? ` ${t.slice(11, 16)}` : ""}`;
const weekday = (t: string) => new Date(`${t.slice(0, 10)}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" });

function Bars<T>({ rows, label, value, tip, ariaLabel }: { rows: T[]; label: (r: T) => string; value: (r: T) => number; tip: (r: T) => React.ReactNode; ariaLabel: string }) {
  const top = Math.max(...rows.map(value), 1);
  return (
    <div className="flex h-36 items-end gap-[2px]" role="img" aria-label={ariaLabel}>
      {rows.map((r) => (
        <div key={label(r)} className="group relative flex h-full min-w-[2px] flex-1 items-end">
          <div className="w-full rounded-t-[4px]" style={{ height: `${Math.max((value(r) / top) * 100, value(r) ? 2 : 0.5)}%`, background: BAR }} />
          <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-line-strong bg-bg px-2.5 py-1.5 text-[12px] group-hover:block">
            {tip(r)}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Visitors per hour (up to a week) or per day. One series, so no legend; hovering a bar shows its numbers. */
function Timeline({ rows, hourly }: { rows: Bucket[]; hourly: boolean }) {
  if (!rows.some((r) => r.views)) return <p className="text-[13px] text-faint">Sem visitas no período.</p>;
  const top = Math.max(...rows.map((r) => r.visitors), 1);
  const name = (r: Bucket) => `${weekday(r.t)} ${when(r.t, hourly)}`;
  return (
    <div>
      <Bars
        rows={rows}
        ariaLabel={hourly ? "Visitantes por hora" : "Visitantes por dia"}
        label={(r) => r.t}
        value={(r) => r.visitors}
        tip={(r) => (
          <>
            <p className="text-faint">{hourly ? `${name(r)}–${String((Number(r.t.slice(11, 13)) + 1) % 24).padStart(2, "0")}:00` : name(r)}</p>
            <p>
              {fmt.format(r.visitors)} visitantes · {fmt.format(r.views)} páginas · {fmt.format(r.downloads)} downloads
            </p>
          </>
        )}
      />
      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-faint">
        <span>{when(rows[0].t, hourly)}</span>
        <span>
          máx. {fmt.format(top)}/{hourly ? "hora" : "dia"}
        </span>
        <span>{when(rows[rows.length - 1].t, hourly)}</span>
      </div>
      <details className="mt-3 text-[13px]">
        <summary className="cursor-pointer text-[12px] text-faint hover:text-fg">Ver como tabela</summary>
        <div className="mt-2">
          <Table
            rows={rows.filter((r) => r.views).reverse()}
            max={14}
            cols={[
              { label: hourly ? "Hora" : "Dia", value: name },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Páginas", value: (r) => fmt.format(r.views), num: true },
              { label: "Downloads", value: (r) => fmt.format(r.downloads), num: true },
            ]}
          />
        </div>
      </details>
    </div>
  );
}

/** Which hours of the day people come, summed over the period. */
function Hours({ rows }: { rows: Stats["hours"] }) {
  if (!rows.some((r) => r.views)) return <p className="text-[13px] text-faint">Sem visitas no período.</p>;
  return (
    <div>
      <Bars
        rows={rows}
        ariaLabel="Visitas por hora do dia"
        label={(r) => String(r.h)}
        value={(r) => r.views}
        tip={(r) => (
          <>
            <p className="text-faint">
              {String(r.h).padStart(2, "0")}:00–{String((r.h + 1) % 24).padStart(2, "0")}:00
            </p>
            <p>
              {fmt.format(r.views)} páginas · {fmt.format(r.visitors)} visitantes
            </p>
          </>
        )}
      />
      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-faint">
        <span>00h</span>
        <span>06h</span>
        <span>12h</span>
        <span>18h</span>
        <span>23h</span>
      </div>
    </div>
  );
}

function Funnel({ title, steps, errors }: { title: string; steps: [string, number][]; errors: [string, number][] }) {
  const first = steps[0][1];
  return (
    <div className="rounded-[14px] border border-line bg-panel p-4">
      <p className="text-[14px] font-medium">{title}</p>
      <ol className="mt-3 space-y-2">
        {steps.map(([label, n], i) => (
          <li key={label} className="text-[13px]">
            <div className="flex justify-between">
              <span className="text-muted">{label}</span>
              <span className="font-mono tabular-nums">
                {fmt.format(n)} {i > 0 ? <span className="text-faint">({pct(n, first)})</span> : null}
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full" style={{ width: first ? `${(n / first) * 100}%` : "0%", background: BAR }} />
            </div>
          </li>
        ))}
      </ol>
      {errors.length ? <p className="mt-3 text-[12px] text-warn">Erros: {errors.map(([k, n]) => `${k} (${n})`).join(", ")}</p> : null}
    </div>
  );
}

const sourceLabel = (s: string) => (AI_SOURCES.has(s) ? `${s} · IA` : s);

/** The map's dots: a city where one was recorded, the country's center otherwise. */
function places(stats: Stats): Place[] {
  const rows = stats.places ?? stats.countries.map((c) => ({ country: c.key, city: null, lat: null, lon: null, visitors: c.visitors, downloaders: 0, mins: null }));
  const centers: Record<string, number[]> = centroids;
  return rows.flatMap((r) => {
    const at = r.city && r.lat !== null && r.lon !== null ? [r.lat, r.lon] : centers[r.country];
    if (!at) return [];
    return [{ key: `${r.country}|${r.city ?? ""}`, name: where(r.country, r.city), lat: at[0], lon: at[1], visitors: r.visitors, downloaders: r.downloaders, mins: r.mins, approx: !r.city }];
  });
}

/**
 * What changed or needs a look, worded so it can be acted on: comparisons with the period just
 * before (only when that one had enough visits to compare), and the open loose ends.
 */
function signals(stats: Stats, prev: Stats, release: string | null): Signal[] {
  const out: Signal[] = [];
  const t = stats.totals;
  const p = prev.totals;

  if (p.visitors >= 30) {
    const d = change(t.visitors, p.visitors)!;
    if (Math.abs(d) >= 15)
      out.push({ tone: d > 0 ? "good" : "warn", text: `Visitantes ${d > 0 ? "subiram" : "caíram"} ${Math.abs(d)}%: ${fmt.format(t.visitors)} contra ${fmt.format(p.visitors)}.` });
    const now = t.visitors ? (t.downloaders / t.visitors) * 100 : 0;
    const before = (p.downloaders / p.visitors) * 100;
    if (t.visitors >= 30 && Math.abs(now - before) >= 5)
      out.push({ tone: now > before ? "good" : "warn", text: `Quem clica em baixar ${now > before ? "subiu" : "caiu"} de ${Math.round(before)}% para ${Math.round(now)}% dos visitantes.`, href: "#origens" });

    const earlier = new Map(prev.sources.map((s) => [s.source, s.visitors]));
    stats.sources
      .filter((s) => s.visitors >= 10 && s.visitors - (earlier.get(s.source) ?? 0) >= 10 && s.visitors >= 2 * (earlier.get(s.source) ?? 0))
      .slice(0, 2)
      .forEach((s) => {
        const b = earlier.get(s.source) ?? 0;
        out.push({ tone: "good", text: b ? `${sourceLabel(s.source)} trouxe ${fmt.format(s.visitors)} visitantes, contra ${fmt.format(b)} antes.` : `${sourceLabel(s.source)} começou a mandar gente: ${fmt.format(s.visitors)} visitantes.`, href: "#origens" });
      });

    const seen = new Set(prev.countries.map((c) => c.key));
    const fresh = stats.countries.filter((c) => c.key !== "?" && !seen.has(c.key)).slice(0, 4);
    if (fresh.length) out.push({ tone: "info", text: `Primeiras visitas de ${fresh.map((c) => country(c.key)).join(", ")}.`, href: "#mapa" });
  }

  const empty = stats.searches.filter((s) => s.empty > 0);
  if (empty.length)
    out.push({ tone: "warn", text: `${fmt.format(empty.length)} ${empty.length === 1 ? "busca ficou" : "buscas ficaram"} sem resultado. A mais comum: “${empty[0].query}”.`, href: "#buscas" });

  const unknown = stats.tests.filter((x) => x.name === "unknown");
  if (unknown.length)
    out.push({ tone: "info", text: `${fmt.format(unknown.length)} ${unknown.length === 1 ? "controle desconhecido testado" : "controles desconhecidos testados"} no site.`, href: "#controles" });

  if (t.appReports) {
    const latest = release ? stats.appReports.filter((r) => r.version === release).reduce((n, r) => n + Number(r.n), 0) : 0;
    out.push({
      tone: "warn",
      text: `${fmt.format(t.appReports)} ${t.appReports === 1 ? "report do app" : "reports do app"}${release ? `, ${fmt.format(latest)} da ${release}` : ""}.`,
      href: "#reports",
    });
  }

  const failed = stats.funnels.filter((f) => /:(error|failed)$/.test(f.name)).reduce((n, f) => n + f.n, 0);
  if (failed) out.push({ tone: "warn", text: `${fmt.format(failed)} ${failed === 1 ? "envio de formulário falhou" : "envios de formulário falharam"}.`, href: "#formularios" });

  const asked = stats.bots.filter((b) => /-User$/.test(String(b.bot))).reduce((n, b) => n + Number(b.hits), 0);
  if (asked) out.push({ tone: "info", text: `Assistentes de IA abriram o site ${fmt.format(asked)} vezes para responder a alguém.`, href: "#robos" });

  const order = { warn: 0, good: 1, info: 2 };
  return out.sort((a, b) => order[a.tone] - order[b.tone]);
}

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  if (!dbReady()) return <p className="p-8">Banco de dados não configurado.</p>;
  const sp = await searchParams;
  const days = RANGES.some((r) => String(r.days) === sp.d) ? Number(sp.d) : 30;
  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);
  const before = new Date(from.getTime() - days * 86_400_000);
  const [stats, prev, release, stars] = await Promise.all([
    rpc<Stats>("admin_stats", { p_from: from.toISOString(), p_to: to.toISOString() }),
    rpc<Stats>("admin_stats", { p_from: before.toISOString(), p_to: from.toISOString() }),
    getLatestRelease(),
    getStars(),
  ]);
  const t = stats.totals;
  const pt = prev.totals;
  const trend = pt.visitors >= 30;
  const map = places(stats);
  const cities = map.filter((p) => !p.approx);

  const funnelCount = (name: string, field: "n" | "visitors" = "visitors") => stats.funnels.filter((f) => f.name === name).reduce((s, f) => s + f[field], 0);
  const funnelErrors = (prefix: string) =>
    stats.funnels.filter((f) => f.name === `${prefix}:error` || f.name === `${prefix}:failed`).map((f) => [`${f.name.split(":")[1]} ${f.label ?? ""}`.trim(), f.n] as [string, number]);
  const clicksOf = (name: string) => stats.clicks.filter((c) => c.name === name);
  const aiOf = (s: Stats) => s.sources.filter((x) => AI_SOURCES.has(x.source)).reduce((n, x) => n + x.visitors, 0);
  const aiVisitors = aiOf(stats);
  const unknownTests = stats.tests.filter((x) => x.name === "unknown");

  const tr = (before: number) => (trend ? { before, label: days === 1 ? "nas 24 h anteriores" : `nos ${days} dias anteriores` } : undefined);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <AutoRefresh />
      <header className="flex flex-wrap items-center justify-between gap-3 pb-5 pt-6">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[20px] font-semibold tracking-tight">OpenController admin</h1>
          <p className="font-mono text-[12px] text-faint">{[release ? `v${release.version}` : null, stars !== null ? `${stars} ★` : null].filter(Boolean).join(" · ")}</p>
        </div>
        <AdminActions />
      </header>

      {stats.live ? <Live live={stats.live} /> : null}

      <nav className={`mt-8 ${SEGMENTED}`} aria-label="Período">
        {RANGES.map((r) => (
          <a key={r.days} href={`/admin?d=${r.days}`} aria-current={r.days === days ? "page" : undefined} className={segment(r.days === days)}>
            {r.label}
          </a>
        ))}
      </nav>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        <Tile label="Visitantes" value={t.visitors} sub={`${fmt.format(t.views)} páginas vistas`} trend={tr(pt.visitors)} />
        <Tile label="Clicaram em baixar" value={t.downloaders} sub={`${pct(t.downloaders, t.visitors)} dos visitantes`} trend={tr(pt.downloaders)} />
        <Tile label="Testaram um controle" value={t.testers} sub={`${pct(t.testers, t.visitors)} dos visitantes`} trend={tr(pt.testers)} />
        <Tile label="Vieram de IA" value={aiVisitors} sub={`${pct(aiVisitors, t.visitors)} dos visitantes`} trend={tr(aiOf(prev))} />
        <Tile label="Buscas" value={t.searches} sub={`${stats.searches.filter((s) => s.empty > 0).length} sem resultado`} trend={tr(pt.searches)} good={null} />
        <Tile label="Reports do app" value={t.appReports} trend={tr(pt.appReports)} good="down" />
      </div>

      <Section title="Pra olhar" className="mt-8">
        <Signals items={signals(stats, prev, release?.version ?? null)} />
      </Section>

      <Section id="mapa" title="De onde acessam" hint="Cidade estimada pelo IP, que não é guardado.">
        <WorldMap places={map} />
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <Table
            rows={cities}
            bar={(r) => r.visitors}
            empty="Nenhuma cidade no período."
            cols={[
              { label: "Cidade", value: (r) => r.name },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Baixaram", value: (r) => pct(r.downloaders, r.visitors), num: true },
              { label: "Última", value: (r) => ago(r.mins), num: true },
            ]}
          />
          <Table
            rows={stats.countries}
            bar={(r) => r.visitors}
            cols={[
              { label: "País", value: (r) => country(r.key) },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Do total", value: (r) => pct(r.visitors, t.visitors), num: true },
            ]}
          />
        </div>
      </Section>

      <div className="grid border-t border-line *:border-t-0 lg:grid-cols-[2fr_1fr] lg:gap-10">
        <Section title={stats.unit === "hour" ? "Visitantes por hora" : "Visitantes por dia"} hint="A mesma pessoa conta uma vez por dia.">
          <Timeline rows={stats.timeline} hourly={stats.unit === "hour"} />
        </Section>
        <Section title="Horário das visitas" hint="Páginas vistas em cada hora do dia, somando o período.">
          <Hours rows={stats.hours} />
        </Section>
      </div>

      <Section title="Últimos acessos">
        <Table
          rows={stats.recent}
          cols={[
            { label: "Quando", value: (r) => when(r.at) },
            { label: "Página", value: (r) => r.path },
            { label: "Origem", value: (r) => [sourceLabel(r.source), r.campaign].filter(Boolean).join(" · ") },
            { label: "Lugar", value: (r) => where(r.country, r.city) },
            { label: "Aparelho", value: (r) => r.device ?? "–" },
          ]}
        />
      </Section>

      <Section id="origens" title="De onde vêm" hint="Pela primeira página de cada visitante no dia. UTM vence o referrer.">
        <div className="grid gap-8 lg:grid-cols-2">
          <Table
            rows={stats.sources}
            bar={(r) => r.visitors}
            cols={[
              { label: "Origem", value: (r) => sourceLabel(r.source) },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
              { label: "Baixaram", value: (r) => `${fmt.format(r.downloaders)} · ${pct(r.downloaders, r.visitors)}`, num: true },
              { label: "Testaram", value: (r) => pct(r.testers, r.visitors), num: true },
            ]}
          />
          <Table
            rows={stats.referrers}
            bar={(r) => Number(r.visitors)}
            cols={[
              { label: "Site de onde veio", value: (r) => r.host },
              { label: "Visitantes", value: (r) => fmt.format(Number(r.visitors)), num: true },
              { label: "Baixaram", value: (r) => pct(Number(r.downloaders), Number(r.visitors)), num: true },
            ]}
          />
        </div>
        <div className="mt-8">
          <Table
            rows={stats.campaigns}
            empty="Nenhuma visita com UTM (ex.: ?utm_source=reddit&utm_campaign=lancamento)."
            cols={[
              { label: "utm_source", value: (r) => r.source },
              { label: "utm_medium", value: (r) => r.medium ?? "–" },
              { label: "utm_campaign", value: (r) => r.campaign ?? "–" },
              { label: "Visitantes", value: (r) => fmt.format(Number(r.visitors)), num: true },
              { label: "Baixaram", value: (r) => pct(Number(r.downloaders), Number(r.visitors)), num: true },
            ]}
          />
        </div>
      </Section>

      <Section title="Páginas" hint="Tempo e rolagem são médias de quem saiu da página.">
        <div className="grid gap-8 lg:grid-cols-2">
          <Table
            rows={stats.landing}
            bar={(r) => Number(r.visitors)}
            cols={[
              { label: "Página de entrada", value: (r) => r.path },
              { label: "Visitantes", value: (r) => fmt.format(Number(r.visitors)), num: true },
              { label: "Baixaram", value: (r) => pct(Number(r.downloaders), Number(r.visitors)), num: true },
            ]}
          />
          <Table
            rows={stats.pages}
            bar={(r) => Number(r.views)}
            cols={[
              { label: "Página", value: (r) => r.path },
              { label: "Vistas", value: (r) => fmt.format(Number(r.views)), num: true },
              { label: "Tempo", value: (r) => (r.secs === null ? "–" : `${r.secs}s`), num: true },
              { label: "Rolagem", value: (r) => (r.scroll === null ? "–" : `${r.scroll}%`), num: true },
            ]}
          />
        </div>
      </Section>

      <Section title="Cliques">
        <div className="grid gap-8 lg:grid-cols-2">
          <Table
            rows={clicksOf("download")}
            bar={(r) => r.n}
            cols={[
              { label: "Arquivo baixado", value: (r) => r.label },
              { label: "Cliques", value: (r) => fmt.format(r.n), num: true },
            ]}
          />
          <Table
            rows={clicksOf("button")}
            bar={(r) => r.n}
            cols={[
              { label: "Botão", value: (r) => r.label },
              { label: "Cliques", value: (r) => fmt.format(r.n), num: true },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
            ]}
          />
          <Table
            rows={clicksOf("expand")}
            bar={(r) => r.n}
            cols={[
              { label: "Pergunta aberta", value: (r) => r.label },
              { label: "Aberturas", value: (r) => fmt.format(r.n), num: true },
            ]}
          />
          <Table
            rows={[...clicksOf("outbound"), ...clicksOf("link"), ...clicksOf("checksum")].sort((a, b) => b.n - a.n)}
            bar={(r) => r.n}
            cols={[
              { label: "Link", value: (r) => `${r.name === "outbound" ? "↗ " : ""}${r.label}` },
              { label: "Cliques", value: (r) => fmt.format(r.n), num: true },
            ]}
          />
        </div>
      </Section>

      <Section id="buscas" title="Buscas">
        <div className="grid gap-8 lg:grid-cols-2">
          {(["controllers", "faq"] as const).map((name) => (
            <Table
              key={name}
              rows={stats.searches.filter((s) => s.name === name)}
              bar={(r) => r.n}
              cols={[
                { label: name === "controllers" ? "Na lista de controles" : "Nas perguntas", value: (r) => r.query },
                { label: "Vezes", value: (r) => fmt.format(r.n), num: true },
                { label: "Sem resultado", value: (r) => (r.empty ? <span className="text-warn">{r.empty}</span> : "–"), num: true },
              ]}
            />
          ))}
        </div>
      </Section>

      <Section id="controles" title="Controles testados no site" hint="Desconhecido: id USB que a lista do app não tem.">
        <div className="grid gap-8 lg:grid-cols-2">
          <Table
            rows={stats.tests.filter((x) => x.name !== "unknown")}
            bar={(r) => r.visitors}
            cols={[
              { label: "Controle", value: (r) => (r.name === "xinput" ? "Xbox (XInput)" : r.name === "anon" ? "Sem modelo" : r.name) },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
            ]}
          />
          <Table
            rows={unknownTests}
            bar={(r) => r.visitors}
            empty="Nenhum controle desconhecido."
            cols={[
              { label: "Desconhecido (nome no navegador)", value: (r) => r.label },
              { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true },
            ]}
          />
        </div>
      </Section>

      <Section id="formularios" title="Formulários">
        <div className="grid gap-3 md:grid-cols-2">
          <Funnel
            title="Pedir um controle"
            steps={[
              ["Abriram", funnelCount("request:open")],
              ["Enviaram", funnelCount("request:submit")],
              ["Chegou", funnelCount("request:sent")],
            ]}
            errors={funnelErrors("request")}
          />
          <Funnel
            title="Contato"
            steps={[
              ["Abriram", funnelCount("contact:open")],
              ["Enviaram", funnelCount("contact:submit")],
              ["Chegou", funnelCount("contact:sent")],
            ]}
            errors={funnelErrors("contact")}
          />
        </div>
        <div className="mt-6">
          <Table
            rows={stats.funnels.filter((f) => f.name === "request:open" || f.name === "contact:open")}
            cols={[
              { label: "Aberto a partir de", value: (r) => `${r.name.split(":")[0] === "request" ? "Pedido" : "Contato"}: ${r.label ?? "–"}` },
              { label: "Vezes", value: (r) => fmt.format(r.n), num: true },
            ]}
          />
        </div>
      </Section>

      <Section id="reports" title="Reports do app" hint="O conteúdo de cada report vai só para o email.">
        <Table
          rows={stats.appReports}
          bar={(r) => Number(r.n)}
          cols={[
            { label: "Versão", value: (r) => r.version },
            { label: "Sistema", value: (r) => r.system },
            { label: "Reports", value: (r) => fmt.format(Number(r.n)), num: true },
          ]}
        />
      </Section>

      <Section title="Quem visita">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <Table rows={stats.systems} bar={(r) => r.visitors} cols={[{ label: "Sistema", value: (r) => r.key }, { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true }]} />
          <Table rows={stats.devices} bar={(r) => r.visitors} cols={[{ label: "Aparelho", value: (r) => r.key }, { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true }]} />
          <Table rows={stats.browsers} bar={(r) => r.visitors} cols={[{ label: "Navegador", value: (r) => r.key }, { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true }]} />
          <Table rows={stats.langs} bar={(r) => r.visitors} cols={[{ label: "Idioma do site", value: (r) => r.key }, { label: "Visitantes", value: (r) => fmt.format(r.visitors), num: true }]} />
        </div>
      </Section>

      <Section id="robos" title="Robôs de busca e de IA" hint="Os que terminam em -User são o assistente abrindo a página porque alguém perguntou.">
        <div className="grid gap-8 lg:grid-cols-2">
          <Table
            rows={stats.bots}
            bar={(r) => Number(r.hits)}
            cols={[
              { label: "Robô", value: (r) => r.bot },
              { label: "Acessos", value: (r) => fmt.format(Number(r.hits)), num: true },
              { label: "Páginas", value: (r) => fmt.format(Number(r.pages)), num: true },
              { label: "Último", value: (r) => when(String(r.last)), num: true },
            ]}
          />
          <Table
            rows={stats.botPages}
            bar={(r) => Number(r.hits)}
            cols={[
              { label: "Página lida", value: (r) => `${r.path} · ${r.bot}` },
              { label: "Acessos", value: (r) => fmt.format(Number(r.hits)), num: true },
            ]}
          />
        </div>
      </Section>
    </main>
  );
}
