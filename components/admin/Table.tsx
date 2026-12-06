export const BAR = "rgb(96 205 255 / 0.7)";
export const fmt = new Intl.NumberFormat("pt-BR");
export const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "–");

export type Col<T> = { label: string; value: (r: T) => React.ReactNode; num?: boolean };

/**
 * A table whose first column also gets a thin bar, so the long ones read at a glance. Past `max`
 * rows the rest stays in the page, shown by a checkbox styled as a link (no client code).
 */
export function Table<T>({ rows, cols, bar, empty = "Nada no período.", max = 10 }: { rows: T[]; cols: Col<T>[]; bar?: (r: T) => number; empty?: string; max?: number }) {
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
