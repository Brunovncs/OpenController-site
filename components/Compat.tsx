"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { SearchField } from "@/components/arc/search-field/search-field";
import SegmentedControl from "@/components/arc/segmented-control/segmented-control";
import { SortableDataTable, type DataColumn, type SortDirection } from "@/components/arc/sortable-data-table/sortable-data-table";
import { openRequest } from "@/lib/dialogs";
import { glyphsFor, shapeFor } from "@/lib/drawings";
import { FAMILIES, FAMILY_ORDER, GROUPS, familyText, type GroupId } from "@/lib/families";
import { LIST_PAGE as PAGE, search, type IndexedModel, type Rating } from "@/lib/model-index";
import { loadModels, prefetchModelsWhenIdle, useModels } from "@/lib/models-client";
import { usePad } from "@/lib/pad-client";
import { fmt, plural, rich } from "@/lib/text";
import { useTrackSearch } from "@/lib/track";
import { FamilyDetail, RatingBadge } from "./FamilyFacts";
import { CheckIcon, DashIcon } from "./icons";
import { useHtmlData, useT } from "./lang";
import { PadDrawing } from "./PadDrawing";

const RATING_ORDER: Rating[] = ["Verified", "Compatible", "Caveats", "Unsupported"];

/** What a controller off the list most often reports itself as, by copying its chip and ids. */
const LOOKALIKES = ["Xbox 360 Controller", "DualShock 4", "Switch Pro Controller"];

function Dot({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      title={label}
      className={`inline-flex h-5 items-center rounded px-1.5 font-mono text-[10.5px] ${on ? "bg-white/[0.06] text-fg" : "text-faint/50 line-through decoration-faint/40"}`}
    >
      {label}
    </span>
  );
}

function Mark({ on, children }: { on: boolean; children?: React.ReactNode }) {
  return on ? (
    <span className="inline-flex items-center gap-1.5 text-fg">
      <CheckIcon className="text-accent" />
      {children}
    </span>
  ) : (
    <span className="text-faint">
      <DashIcon />
    </span>
  );
}

/** The model's drawing, small, at rest: the same one the app and the test show. */
function Miniature({ model }: { model: IndexedModel }) {
  const shape = shapeFor(model, model.vendor);
  const pad = usePad(shape);
  return (
    <div aria-hidden className="w-[160px] max-w-full rounded-xl border border-line bg-white/[0.015] px-2 py-1.5 sm:mt-1">
      <PadDrawing shape={shape} pad={pad} glyphs={glyphsFor(model, model.vendor, shape, pad?.glyphs)} buttons={[]} axes={[0, 0, 0, 0]} />
    </div>
  );
}

type FamilyRow = { id: string; name: string; group: number; extras: string; motion: number; light: number; touchpad: number; models: number };

const GYRO_RANK = { yes: 2, dinput: 1, no: 0 } as const;

/** A mark in the family table. On a phone the table folds into lines, so the column's name goes beside it. */
function Flag({ on, label, children }: { on: boolean; label: string; children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Mark on={on}>{children}</Mark>
      <span className={`text-[12.5px] min-[621px]:hidden ${on ? "text-muted" : "text-faint"}`}>{label}</span>
    </span>
  );
}

function FamilyTable({ counts }: { counts: Record<string, number> }) {
  const m = useT();
  const tx = m.compat.table;
  const rows = useMemo<FamilyRow[]>(
    () =>
      FAMILY_ORDER.map((id) => {
        const f = FAMILIES[id];
        const text = familyText(m.compat.families, id);
        return {
          id,
          name: text.label,
          group: GROUPS.findIndex((g) => g.id === f.group),
          extras: f.extras ? text.extras : "",
          motion: GYRO_RANK[f.gyro],
          light: f.lightBar ? 1 : 0,
          touchpad: f.touchpad ? 1 : 0,
          models: counts[id] ?? 0,
        };
      }),
    [counts, m],
  );
  const sortMessages = useMemo(
    () => ({
      sortBy: (label: string, current?: SortDirection) =>
        fmt(current === "asc" ? tx.sortByAsc : current === "desc" ? tx.sortByDesc : tx.sortBy, { label }),
      sorted: (label: string, direction: SortDirection) => fmt(direction === "asc" ? tx.sortedAsc : tx.sortedDesc, { label }),
    }),
    [tx],
  );
  const columns: DataColumn<FamilyRow>[] = [
    {
      key: "name",
      label: tx.family,
      render: (_, r) => (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("oc-family", { detail: r.id }))}
          className="text-left text-fg underline decoration-transparent underline-offset-4 hover:decoration-line-strong"
        >
          {r.name}
        </button>
      ),
    },
    {
      key: "group",
      label: tx.group,
      numeric: false,
      width: 140,
      render: (_, r) => {
        const g = GROUPS[r.group];
        return <span className="text-muted">{g ? m.compat.groups[g.id] : null}</span>;
      },
    },
    {
      key: "extras",
      label: tx.extras,
      sortable: false,
      render: (_, r) => {
        const f = FAMILIES[r.id];
        if (f.unsupported) return <span className="text-warn">{tx.unsupported}</span>;
        if (f.passthrough && !f.extras) return <span className="text-muted">{tx.passthrough}</span>;
        if (f.extras) return <span className="text-muted">{r.extras}</span>;
        return <span className="text-faint">{tx.none}</span>;
      },
    },
    {
      key: "motion",
      label: tx.motion,
      numeric: false,
      render: (_, r) =>
        r.motion === GYRO_RANK.dinput ? (
          <Flag on label={tx.motionShort}>
            <span className="text-muted">D-input</span>
          </Flag>
        ) : (
          <Flag on={r.motion === GYRO_RANK.yes} label={tx.motionShort} />
        ),
    },
    { key: "light", label: tx.light, numeric: false, render: (_, r) => <Flag on={r.light === 1} label={tx.lightShort} /> },
    { key: "touchpad", label: tx.touchpad, numeric: false, render: (_, r) => <Flag on={r.touchpad === 1} label={tx.touchpadShort} /> },
    { key: "models", label: tx.models, numeric: true },
  ];
  return (
    <SortableDataTable
      rows={rows}
      columns={columns}
      rowKey="id"
      caption={tx.caption}
      defaultSort={{ key: "group", direction: "asc" }}
      messages={sortMessages}
    />
  );
}

/** What the list is narrowed to: a group of families (or all of them), or one family picked in the family table. */
type Scope = { group: GroupId | "all" } | { family: string };
type Filter = { query: string; scope: Scope; rating: Rating | null };
const UNFILTERED: Filter = { query: "", scope: { group: "all" }, rating: null };

/**
 * What the server sends: the list's first page, which is what a crawler and the first paint see,
 * and the counts. The whole list loads from /models.json on the first search or filter, or once
 * the browser is idle.
 */
export type CompatProps = {
  first: IndexedModel[];
  total: number;
  ratingCounts: Partial<Record<Rating, number>>;
  familyCounts: Record<string, number>;
};

export function Compat({ first, total, ratingCounts, familyCounts: counts }: CompatProps) {
  const c = useT().compat;
  const all = useModels();
  const models = all ?? first;
  const os = useHtmlData("os", "other");
  const [tab, setTab] = useState<"models" | "families">("models");
  const [filter, setFilter] = useState<Filter>(UNFILTERED);
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { query, scope, rating } = filter;
  const group = "group" in scope ? scope.group : "all";
  const family = "family" in scope ? scope.family : null;
  const filtered = query.trim() !== "" || family !== null || group !== "all" || rating !== null;
  const deferred = useDeferredValue(query);

  /** A new filter starts the list over: first page, nothing unfolded. */
  const refine = (patch: Partial<Filter>) => {
    void loadModels();
    setFilter((f) => ({ ...f, ...patch }));
    setLimit(PAGE);
    setOpen(null);
  };

  const results = useMemo(() => {
    const r = search(models, deferred, group).filter((m) => !rating || m.rating === rating);
    return family ? r.filter((m) => m.family === family) : r;
  }, [models, deferred, group, family, rating]);
  // A filter before the whole list is here: nothing true to show yet.
  const loading = !all && filtered;
  const found = all ? results.length : total;

  useEffect(() => prefetchModelsWhenIdle(), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setTab("models");
        if (inputRef.current) inputRef.current.focus({ preventScroll: true });
        else requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
        document.getElementById("controllers")?.scrollIntoView({ block: "start" });
      }
    };
    const onFamily = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      void loadModels();
      setTab("models");
      setFilter((f) => ({ ...f, query: "", scope: { family: id } }));
      setLimit(PAGE);
      setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("oc-family", onFamily);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("oc-family", onFamily);
    };
  }, []);

  useTrackSearch("controllers", deferred, results.length);

  const shown = results.slice(0, limit);
  const famLabel = family ? familyText(c.families, family).label : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label={c.view}
          value={tab}
          onValueChange={(v) => setTab(v as "models" | "families")}
          options={[
            { value: "models", label: c.models, accessory: <span className="ml-1.5 text-faint">{total}</span> },
            { value: "families", label: c.familiesTab, accessory: <span className="ml-1.5 text-faint">{FAMILY_ORDER.length}</span> },
          ]}
        />
      </div>

      {tab === "models" ? (
        <div className="mt-4">
          <div className="relative">
            <SearchField
              ref={inputRef}
              label={c.search}
              clearLabel={c.clearSearch}
              value={query}
              onValueChange={(v) => refine({ query: v })}
              onFocus={() => void loadModels()}
              onKeyDown={(e) => {
                if (e.key === "Escape") refine({ query: "", scope: family ? { group: "all" } : scope });
              }}
              placeholder={c.searchPlaceholder}
              autoComplete="off"
              spellCheck={false}
            />
            <span className="absolute right-0 top-0 hidden items-center gap-1 sm:flex" aria-hidden>
              <kbd className="kbd">{os === "mac" ? "⌘" : "Ctrl"}</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </div>
          <div className="scrollbar-none mt-3 flex gap-1.5 overflow-x-auto" role="group" aria-label={c.filterGroup}>
            {[{ id: "all" as const }, ...GROUPS].map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={group === g.id && !family}
                onClick={() => refine({ scope: { group: g.id } })}
                className="btn shrink-0 rounded-full px-3 py-1 text-[12.5px] text-muted hover:bg-white/[0.05] hover:text-fg aria-pressed:bg-white/[0.08] aria-pressed:text-fg"
              >
                {g.id === "all" ? c.all : c.groups[g.id]}
              </button>
            ))}
            {famLabel ? (
              <button
                type="button"
                onClick={() => refine({ scope: { group: "all" } })}
                className="btn shrink-0 rounded-full border border-accent/50 bg-accent/10 px-3 py-1 text-[12.5px] text-fg"
                aria-label={c.clearFamily}
              >
                {famLabel} <span aria-hidden>×</span>
              </button>
            ) : null}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4" role="group" aria-label={c.filterRating}>
            {RATING_ORDER.filter((r) => ratingCounts[r]).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={rating === r}
                onClick={() => refine({ rating: rating === r ? null : r })}
                className="btn flex flex-col items-start gap-1.5 rounded-xl border border-line px-3 py-2.5 text-left transition-colors hover:bg-white/[0.03] aria-pressed:border-accent/60 aria-pressed:bg-accent/[0.06]"
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <RatingBadge rating={r} label={c.ratings[r].label} />
                  <span className="font-mono text-[11.5px] text-faint">{ratingCounts[r]}</span>
                </span>
                <span className="text-[12.5px] leading-snug text-muted">{c.ratings[r].hint}</span>
              </button>
            ))}
          </div>

          <p className="mt-4 mb-2 min-h-[18px] font-mono text-[12px] text-faint" aria-live="polite">
            {filtered && !loading ? plural(results.length, c.count.one, c.count.other) : null}
          </p>

          <div className="min-h-[min(70vh,640px)]" aria-busy={loading || undefined}>
          {loading ? null : results.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {shown.map((m) => {
                const f = FAMILIES[m.family] ?? FAMILIES.Other;
                const short = familyText(c.families, f.id).short;
                const isOpen = open === m.key;
                return (
                  <li key={m.key}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : m.key)}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0.5 px-1 py-3 text-left transition-colors hover:bg-white/[0.025] sm:px-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto_auto_auto]"
                    >
                      <span className="min-w-0">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate text-[14.5px] text-fg">{m.name}</span>
                          <span className="md:hidden">
                            <RatingBadge rating={m.rating} label={c.ratings[m.rating].label} />
                          </span>
                        </span>
                        <span className="block truncate text-[12.5px] text-faint md:hidden">
                          {m.brand ? `${m.brand} · ` : ""}
                          {short}
                        </span>
                      </span>
                      <span className="hidden min-w-0 truncate text-[13px] text-muted md:block">
                        {m.brand ? <span className="text-fg/80">{m.brand} · </span> : null}
                        {short}
                      </span>
                      <span className="hidden items-center md:flex">
                        <RatingBadge rating={m.rating} label={c.ratings[m.rating].label} />
                      </span>
                      <span className="hidden gap-1 lg:flex">
                        {f.passthrough ? (
                          <span className="inline-flex h-5 items-center rounded bg-white/[0.06] px-1.5 font-mono text-[10.5px] text-muted">
                            {c.worksAsIs}
                          </span>
                        ) : f.unsupported ? (
                          <span className="inline-flex h-5 items-center rounded bg-warn/10 px-1.5 font-mono text-[10.5px] text-warn">
                            {c.notYet}
                          </span>
                        ) : (
                          <>
                            <Dot on={f.extras} label={c.dots.extras} />
                            <Dot on={f.gyro !== "no"} label={c.dots.motion} />
                            <Dot on={f.lightBar} label={c.dots.light} />
                          </>
                        )}
                      </span>
                      <span className="font-mono text-[12px] text-muted">{m.id}</span>
                    </button>
                    {isOpen ? (
                      <div className="grid gap-x-6 gap-y-3 px-1 pb-5 pt-1 sm:grid-cols-[160px_minmax(0,1fr)] sm:px-3">
                        <Miniature model={m} />
                        <div className="min-w-0">
                        <p className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-muted">
                          <RatingBadge rating={m.rating} label={c.ratings[m.rating].label} />
                          {c.ratings[m.rating].hint}
                        </p>
                        {m.alias_of ? (
                          <p className="mb-3 text-[13px] text-muted">
                            {fmt(c.alias, { alias: m.alias_of, name: m.name })}
                          </p>
                        ) : null}
                        <FamilyDetail family={f} hint={m.hint} c={c} />
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="border-y border-line px-2 py-12 text-center">
              <div className="mx-auto max-w-lg">
                <p className="text-balance text-[19px] font-medium leading-snug text-fg">{c.empty.title}</p>
                <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{c.empty.body}</p>
                <p className="mt-5 text-[12.5px] text-faint">{c.empty.showsUpAs}</p>
                <ul className="mt-2 flex flex-wrap justify-center gap-1.5">
                  {LOOKALIKES.map((name) => (
                    <li key={name} className="rounded-full border border-line px-2.5 py-1 text-[12.5px] text-muted">
                      {name}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap justify-center gap-2">
                  <a href="#check" className="btn btn-primary h-10 px-5 text-[13.5px]">
                    {c.empty.test}
                  </a>
                  <button
                    type="button"
                    data-dialog="request"
                    onClick={() => openRequest({ model: query.trim(), query: query.trim() })}
                    className="btn btn-ghost h-10 px-5 text-[13.5px]"
                  >
                    {c.empty.ask}
                  </button>
                </div>
                <p className="mt-4 text-[12.5px] leading-relaxed text-faint">{c.empty.note}</p>
              </div>
            </div>
          )}

          </div>

          {!loading && results.length ? (
            <p className="mt-4 text-center text-[13px] text-faint">
              {rich(c.missing, {
                a: (chunk) => (
                  <button
                    type="button"
                    data-dialog="request"
                    onClick={() => openRequest({ model: query.trim(), query: query.trim() })}
                    className="text-muted underline decoration-line-strong underline-offset-4 hover:text-fg"
                  >
                    {chunk}
                  </button>
                ),
              })}
            </p>
          ) : null}

          {!loading && found > limit ? (
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  void loadModels();
                  setLimit((l) => l + PAGE * 2);
                }}
                className="btn btn-ghost h-10 px-4 text-[13px]"
              >
                {fmt(c.showMore, { n: found - limit })}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-4">
          <FamilyTable counts={counts} />
        </div>
      )}
    </div>
  );
}
