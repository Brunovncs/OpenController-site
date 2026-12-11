import type { Lang } from "@/lib/i18n";

const DROPS = [
  { left: "32%", top: 34, x: -4, y: 18, t: 1.7, w: 0 },
  { left: "62%", top: 34, x: 3, y: 24, t: 2.1, w: 0.4 },
  { left: "46%", top: 18, x: 2, y: -16, t: 1.9, w: 0.2 },
  { left: "6px", top: 22, x: -14, y: 4, t: 2.3, w: 0.6 },
];

/** The balloon in the home page's corner that points to OpenDoo, the author's other app, in the page's language. */
export function TryOpenDoo({ lang, label }: { lang: Lang; label: string }) {
  const path = lang === "en" ? "/" : `/${lang}/`;
  return (
    <a className="od" href={`https://opendoo.brunovncs.workers.dev${path}?utm_source=opencontroller`} target="_blank" rel="noopener">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="od-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -9" />
        </filter>
      </svg>
      <span className="od-goo" aria-hidden="true">
        <i className="od-blob" />
        {DROPS.map((d) => (
          <i
            key={`${d.left}-${d.top}`}
            className="od-drop"
            style={{ left: d.left, top: d.top, "--x": `${d.x}px`, "--y": `${d.y}px`, "--t": `${d.t}s`, "--w": `${d.w}s` } as React.CSSProperties}
          />
        ))}
      </span>
      <svg width="30" height="30" viewBox="0 0 100 100" aria-hidden="true" className="od-key">
        <rect x="6" y="14" width="88" height="80" rx="22" fill="#ffeaa7" />
        <g className="od-cap">
          <rect x="6" y="6" width="88" height="80" rx="22" fill="#1f1f1f" />
          <path d="M30 22 H48 A24 24 0 0 1 48 70 H30 Z" fill="#ffffff" />
          <path d="M37 46 L45 54 L59 38" fill="none" stroke="#1f1f1f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span>{label}</span>
      <svg className="od-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17L17 7M8 7h9v9" />
      </svg>
    </a>
  );
}
