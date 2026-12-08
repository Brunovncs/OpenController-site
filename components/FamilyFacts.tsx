import { familyText, hintText, type Family } from "@/lib/families";
import type { Rating } from "@/lib/models";
import { rich } from "@/lib/text";
import type { Messages } from "@/messages";

/*
 * The parts of the controller list that the family pages show too. No client directive and no
 * hooks: the text comes in props, so a server page renders them without shipping the list's data.
 */

/** The grades, as the app shows them next to a controller (`rating.rs`). Their text is in compat.ratings. */
const RATINGS: Record<Rating, { tone: string; mark: string }> = {
  Verified: { tone: "border-ok/40 bg-ok/10 text-ok", mark: "✓✓" },
  Compatible: { tone: "border-accent/40 bg-accent/10 text-accent", mark: "✓" },
  Caveats: { tone: "border-warn/40 bg-warn/10 text-warn", mark: "!" },
  Unsupported: { tone: "border-line-strong bg-white/[0.03] text-faint", mark: "✕" },
};

export function RatingBadge({ rating, label }: { rating: Rating; label: string }) {
  const r = RATINGS[rating];
  return (
    <span className={`inline-flex h-5 shrink-0 items-center gap-1 rounded border px-1.5 font-mono text-[10.5px] ${r.tone}`}>
      <span aria-hidden>{r.mark}</span>
      {label}
    </span>
  );
}

const faint = { k: (c: React.ReactNode) => <span className="text-faint">{c}</span> };

export function FamilyDetail({ family, hint, c }: { family: Family; hint: string | null; c: Messages["compat"] }) {
  const d = c.detail;
  const text = familyText(c.families, family.id);
  const hintLine = hintText(c.hints, hint);
  const yesNo = (on: boolean) => (on ? d.yes : d.no);
  return (
    <div className="grid gap-x-8 gap-y-2 text-[13.5px] sm:grid-cols-2">
      <p>{rich(d.extras, faint, { v: family.extras ? text.extras : family.passthrough ? d.passthrough : d.none })}</p>
      <p>{rich(d.motion, faint, { v: family.gyro === "yes" ? d.yes : family.gyro === "dinput" ? d.dinput : d.no })}</p>
      <p>
        {rich(d.light, faint, { v: yesNo(family.lightBar) })}
        <span className="text-faint">{" · "}</span>
        {rich(d.touchpad, faint, { v: yesNo(family.touchpad) })}
      </p>
      {family.unsupported ? <p className="text-warn">{d.unsupported}</p> : null}
      {hintLine ? <p className="border-l-2 border-warn/70 pl-3 text-muted sm:col-span-2">{hintLine}</p> : null}
      {text.note ? <p className="text-muted sm:col-span-2">{text.note}</p> : null}
    </div>
  );
}
