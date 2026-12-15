import { useId } from "react";
import type { Glyphs, Shape } from "@/lib/drawings";

export type { Glyphs, Shape };

/*
 * Front views of controllers on a 400 by 280 grid, traced from each maker's own drawing (the
 * figure in its manual, or a straight product shot). The shapes come from the app's
 * assets/pads.json, so the site and the app draw every controller the same. Buttons use the
 * standard mapping's indices, so the same props light any drawing.
 *
 * The drawing comes in `pad`: a server page reads it with getPad() from lib/pads.ts, and a client
 * component fetches only the one it shows with usePad() from lib/pad-client.ts, so the page's
 * JavaScript doesn't carry every controller's drawing.
 */

/**
 * `grip`: carried by a flight stick's grip, so it leans and turns with it. `mark`: a symbol of its own, an outline in
 * a box one unit wide round its middle.
 */
type Btn = { input: string; circle?: [number, number, number]; d?: string; icon?: string; mark?: string; label?: string; grip?: boolean };
/**
 * `grip`: a flight stick's grip seen from above, drawn in place of the cap, turning up to `twist` degrees.
 * With `steer`, a wheel: it turns with the left stick's x up to `steer` degrees and does not lean.
 * `dpad`: an arcade stick's lever, which follows the d-pad too.
 */
type Stick = { circle: [number, number, number]; well?: number; ring?: [number, number]; grip?: string; twist?: number; steer?: number; dpad?: boolean };
/** A throttle's slot, filled from the back as far as the trigger it stands for; a pedal has no `handle`. */
type Lever = { input: string; d: string; handle?: boolean };
/** `grip`: carried by the grip, as a wheel's plate and hub are. */
type Panel = { style: string; d: string; grip?: boolean };
export type Pad = {
  /** How the face buttons are printed, when the model's own drawing says. */
  glyphs?: string;
  body: string;
  bumpers?: [string, string];
  triggers?: [string, string];
  panels?: Panel[];
  touchpad?: string;
  dots?: [number, number, number][];
  levers?: Lever[];
  sticks?: Stick[];
  buttons: Btn[];
  tint?: boolean;
};

/** The standard mapping's index for each input the geometry names. */
const INDEX: Record<string, number> = {
  south: 0,
  east: 1,
  west: 2,
  north: 3,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  back: 8,
  start: 9,
  lstick: 10,
  rstick: 11,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
  guide: 16,
  misc1: 17,
  touchpad: 17,
};
const FACES = ["south", "east", "west", "north"];

const ACCENT = "#60cdff";
const INK = "#00141f";
const LINE = "rgba(255,255,255,0.22)";
const SOFT = "rgba(255,255,255,0.12)";
const PART = "rgba(255,255,255,0.06)";
const GLYPH = "#aeb6c1";

const XBOX_TINT = ["#79dc95", "#ff8080", "#76b3ff", "#ffd36e"];
const PS_TINT = ["#8fb1ff", "#ff8a98", "#f2a2d8", "#6fe0c6"];

const FACE_LABELS: Record<Glyphs, [string, string, string, string]> = {
  xbox: ["A", "B", "X", "Y"],
  nintendo: ["B", "A", "Y", "X"],
  ps: ["", "", "", ""],
  numbers: ["3", "2", "4", "1"],
};

/** The top and bottom of a path, for filling a trigger from the bottom up. */
function ySpan(d: string): [number, number] {
  const n = d.match(/-?\d*\.?\d+/g)?.map(Number) ?? [0, 0];
  const ys = n.filter((_, i) => i % 2 === 1);
  return [Math.min(...ys), Math.max(...ys)];
}

/** The box round an absolute path of M, L, H, V, C and Z: left, top, right, bottom. */
function pathBox(d: string): [number, number, number, number] {
  const xs: number[] = [];
  const ys: number[] = [];
  let x = 0;
  let y = 0;
  for (const [, cmd, args] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const n = args.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
    if (cmd === "H") x = n[n.length - 1];
    else if (cmd === "V") y = n[n.length - 1];
    else if (n.length >= 2) {
      for (let i = 0; i + 1 < n.length; i += 2) {
        xs.push(n[i]);
        ys.push(n[i + 1]);
      }
      [x, y] = [n[n.length - 2], n[n.length - 1]];
    }
    if (cmd !== "Z") {
      xs.push(x);
      ys.push(y);
    }
  }
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

function PsGlyph({ i, x, y, r, color }: { i: number; x: number; y: number; r: number; color: string }) {
  const k = r / 10.5;
  const common = { fill: "none", stroke: color, strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (i === 0) return <path d={`M${x - 3.6 * k} ${y - 3.6 * k}l${7.2 * k} ${7.2 * k}M${x + 3.6 * k} ${y - 3.6 * k}l${-7.2 * k} ${7.2 * k}`} {...common} />;
  if (i === 1) return <circle cx={x} cy={y} r={4 * k} {...common} />;
  if (i === 2) return <rect x={x - 3.6 * k} y={y - 3.6 * k} width={7.2 * k} height={7.2 * k} rx={0.6} {...common} />;
  return <path d={`M${x} ${y - 4.4 * k}L${x + 4.4 * k} ${y + 3 * k}H${x - 4.4 * k}Z`} {...common} />;
}

/** Stadia's mark, one unit wide round its middle. */
const STADIA = "M-0.492 -0.139C-0.497 -0.135 -0.5 -0.129 -0.5 -0.123L-0.5 -0.122C-0.5 -0.12 -0.499 -0.117 -0.498 -0.114L-0.403 0.102C-0.398 0.112 -0.387 0.117 -0.377 0.113C-0.315 0.091 -0.098 0.02 0.043 0.058C0.043 0.058 -0.098 0.066 -0.226 0.166C-0.233 0.172 -0.235 0.182 -0.232 0.19C-0.221 0.214 -0.2 0.26 -0.189 0.287L-0.172 0.326C-0.168 0.335 -0.156 0.336 -0.15 0.328C-0.12 0.283 -0.07 0.261 -0.022 0.241C0.027 0.221 0.079 0.206 0.131 0.197C0.187 0.188 0.244 0.185 0.301 0.19C0.31 0.191 0.319 0.185 0.322 0.176L0.365 0.038C0.367 0.03 0.365 0.021 0.358 0.016C0.309 -0.019 0.118 -0.136 -0.217 -0.089C-0.217 -0.089 0.069 -0.254 0.433 -0.073C0.444 -0.067 0.457 -0.073 0.461 -0.085L0.499 -0.207C0.5 -0.209 0.5 -0.211 0.5 -0.212L0.5 -0.213C0.5 -0.22 0.496 -0.226 0.49 -0.23C0.444 -0.256 0.29 -0.333 0.077 -0.333C-0.086 -0.333 -0.283 -0.288 -0.492 -0.139Z";

/** GameSir's mark, the same. */
const GAMESIR = "M0.211 0.113L0.098 0.078L0.255 0.044L0.211 0.113ZM0.299 -0.029C0.216 -0.01 0.137 0.005 0.054 0.024C0.049 0.039 0.039 0.054 0.034 0.074C-0.024 0.093 -0.044 0.123 -0.064 0.157C-0.01 0.123 0.039 0.132 0.059 0.147C0.064 0.172 0.073 0.265 0.029 0.348C-0.201 0.358 -0.328 0.157 -0.294 -0.015C-0.324 0 -0.338 0.015 -0.358 0.029C-0.358 0.029 -0.363 -0.127 -0.221 -0.245C-0.25 -0.255 -0.294 -0.255 -0.294 -0.255C-0.24 -0.323 -0.118 -0.402 0.024 -0.392C0.024 -0.392 0.005 -0.426 -0.015 -0.451C0.157 -0.456 0.314 -0.392 0.426 -0.265C0.333 -0.407 0.181 -0.5 0.005 -0.5C-0.27 -0.5 -0.49 -0.269 -0.49 0.005C-0.49 0.279 -0.27 0.5 0.005 0.5C0.24 0.5 0.441 0.338 0.49 0.118C0.451 0.044 0.392 -0.005 0.299 -0.029ZM0.338 -0.275C0.338 -0.225 0.328 -0.152 0.314 -0.093L0.005 -0.024C-0.064 -0.073 -0.167 -0.108 -0.28 -0.073C-0.255 -0.142 -0.191 -0.216 -0.103 -0.255C-0.118 -0.265 -0.142 -0.275 -0.167 -0.284C-0.069 -0.338 0.029 -0.343 0.108 -0.323C0.108 -0.323 0.098 -0.353 0.083 -0.387C0.191 -0.368 0.284 -0.319 0.338 -0.275Z";

/** How much of its room a button that is not round gives its symbol, against a round one. */
const KEY_ICON = 1.4;

/**
 * Where a button that is not round gets its symbol, and how big: its middle, and the distance from
 * there to its nearest edge, which a slanted button's box would overstate.
 */
function iconSpot(d: string): [number, number, number] {
  const [l, t, r, b] = pathBox(d);
  const x = (l + r) / 2;
  const y = (t + b) / 2;
  const points = [...d.matchAll(/[MLC]([^MLHVCZ]*)/g)].map(([, args]) => (args.match(/-?\d*\.?\d+/g) ?? []).slice(-2).map(Number));
  const edge = points.map(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length];
    const [dx, dy] = [bx - ax, by - ay];
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / Math.max(dx * dx + dy * dy, 1e-6)));
    return Math.hypot(x - ax - k * dx, y - ay - k * dy);
  });
  return [x, y, Math.min(...edge) * KEY_ICON];
}

/** A symbol the drawing brings itself, in the button's own size. */
function Mark({ d, x, y, r, color }: { d: string; x: number; y: number; r: number; color: string }) {
  return <path d={d} transform={`translate(${x} ${y}) scale(${r * 1.4})`} fill={color} fillRule="evenodd" />;
}

/** A small button's symbol, in the button's own size. */
function Icon({ name, x, y, r, color }: { name: string; x: number; y: number; r: number; color: string }) {
  const line = { fill: "none", stroke: color, strokeWidth: Math.max(0.9, r * 0.12), strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "minus":
      return <rect x={x - r * 0.45} y={y - r * 0.11} width={r * 0.9} height={r * 0.22} rx={r * 0.05} fill={color} />;
    case "plus":
      return <path d={`M${x - r * 0.45} ${y}H${x + r * 0.45}M${x} ${y - r * 0.45}V${y + r * 0.45}`} {...line} strokeWidth={r * 0.22} strokeLinecap="butt" />;
    case "star": {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.25 : r * 0.55;
        return `${(x + rr * Math.cos(a)).toFixed(2)},${(y + rr * Math.sin(a)).toFixed(2)}`;
      });
      return <polygon points={pts.join(" ")} fill={color} />;
    }
    case "square":
      return <rect x={x - r * 0.36} y={y - r * 0.36} width={r * 0.72} height={r * 0.72} rx={r * 0.14} fill={color} />;
    case "ring":
      return <circle cx={x} cy={y} r={r * 0.74} {...line} />;
    case "home":
      return (
        <path
          d={`M${x} ${y - r * 0.5}L${x + r * 0.5} ${y - r * 0.05}H${x + r * 0.32}V${y + r * 0.45}H${x - r * 0.32}V${y - r * 0.05}H${x - r * 0.5}Z`}
          fill={color}
        />
      );
    case "menu":
      return <path d={`M${x - r * 0.42} ${y - r * 0.28}h${r * 0.84}M${x - r * 0.42} ${y}h${r * 0.84}M${x - r * 0.42} ${y + r * 0.28}h${r * 0.84}`} {...line} />;
    case "view":
      return (
        <g {...line}>
          <rect x={x - r * 0.42} y={y - r * 0.12} width={r * 0.55} height={r * 0.44} rx={r * 0.08} />
          <rect x={x - r * 0.13} y={y - r * 0.32} width={r * 0.55} height={r * 0.44} rx={r * 0.08} />
        </g>
      );
    case "xbox":
      return (
        <g {...line}>
          <circle cx={x} cy={y} r={r * 0.62} />
          <path d={`M${x - r * 0.36} ${y - r * 0.36}l${r * 0.72} ${r * 0.72}M${x + r * 0.36} ${y - r * 0.36}l${-r * 0.72} ${r * 0.72}`} />
        </g>
      );
    case "ps":
      return <circle cx={x} cy={y} r={r * 0.5} {...line} />;
    case "capture":
      return (
        <g>
          <circle cx={x} cy={y} r={r * 0.46} {...line} />
          <circle cx={x} cy={y} r={r * 0.16} fill={color} />
        </g>
      );
    case "gamesir":
      return <Mark d={GAMESIR} x={x} y={y} r={r} color={color} />;
    case "left":
    case "right": {
      const s = name === "left" ? -r : r;
      return <path d={`M${x - s * 0.3} ${y - r * 0.42}L${x + s * 0.45} ${y}L${x - s * 0.3} ${y + r * 0.42}Z`} fill={color} />;
    }
    case "share":
      return (
        <path
          d={`M${x} ${y - r * 0.4}V${y + r * 0.12}M${x - r * 0.2} ${y - r * 0.2}L${x} ${y - r * 0.4}L${x + r * 0.2} ${y - r * 0.2}M${x - r * 0.42} ${y}V${y + r * 0.36}H${x + r * 0.42}V${y}`}
          {...line}
        />
      );
    case "mic":
      return <rect x={x - r * 0.5} y={y - r * 0.12} width={r} height={r * 0.24} rx={r * 0.12} fill={color} />;
    case "dots":
      return (
        <g fill={color}>
          {[-0.4, 0, 0.4].map((dx) => (
            <circle key={dx} cx={x + r * dx} cy={y} r={r * 0.14} />
          ))}
        </g>
      );
    case "assistant":
      return (
        <g fill={color}>
          <circle cx={x - r * 0.3} cy={y - r * 0.24} r={r * 0.3} />
          <circle cx={x + r * 0.22} cy={y - r * 0.02} r={r * 0.14} />
          <circle cx={x + r * 0.5} cy={y - r * 0.3} r={r * 0.1} />
          <circle cx={x + r * 0.17} cy={y + r * 0.42} r={r * 0.18} />
        </g>
      );
    case "frame": {
      const corner = ([sx, sy]: number[]) => `M${x + sx * r * 0.48} ${y + sy * r * 0.16}V${y + sy * r * 0.48}H${x + sx * r * 0.16}`;
      return <path d={[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(corner).join("")} {...line} />;
    }
    case "stadia":
      return <path d={STADIA} transform={`translate(${x} ${y}) scale(${r * 1.15})`} fill={color} />;
    default:
      return null;
  }
}

type Props = {
  shape: Shape;
  /** The drawing of `shape`; null draws an empty frame of the same size while it loads. */
  pad: Pad | null;
  glyphs: Glyphs;
  /** Button values, standard mapping order, 0 to 1. */
  buttons: number[];
  /** Left x, left y, right x, right y, -1 to 1. */
  axes: number[];
  dim?: boolean;
  className?: string;
  /** Pointer presses on the drawing, for the example mode. */
  onPress?: (index: number, down: boolean) => void;
};

export function PadDrawing({ pad, ...rest }: Props) {
  if (!pad) return <svg viewBox="0 0 400 280" className={`h-auto w-full ${rest.className ?? ""}`} aria-hidden />;
  return <Drawing P={pad} {...rest} />;
}

function Drawing({ P, shape, glyphs, buttons, axes, dim, className = "", onPress }: Omit<Props, "pad"> & { P: Pad }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (s: string) => `oc-${s}-${uid}`;
  const url = (s: string) => `url(#${id(s)})`;

  const v = (i: number) => (i >= 0 ? (buttons[i] ?? 0) : 0);
  const on = (i: number) => v(i) > 0.08;
  const fill = (i: number) => (on(i) ? ACCENT : PART);
  const stroke = (i: number) => (on(i) ? ACCENT : LINE);
  const glow = (i: number) => (on(i) ? url("glow") : undefined);

  const press = (i: number) =>
    onPress && i >= 0
      ? {
          onPointerDown: (e: React.PointerEvent) => {
            (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
            onPress(i, true);
          },
          onPointerUp: () => onPress(i, false),
          onPointerCancel: () => onPress(i, false),
          style: { cursor: "pointer" },
        }
      : {};

  const tint = (i: number) => (P.tint ? (glyphs === "ps" ? PS_TINT[i] : glyphs === "xbox" || glyphs === "numbers" ? XBOX_TINT[i] : GLYPH) : GLYPH);

  const trigger = (d: string, i: number, k: number) => {
    const val = Math.max(0, Math.min(1, v(i)));
    const [top, bottom] = ySpan(d);
    const h = (bottom - top) * val;
    return (
      <g key={k} {...press(i)}>
        <clipPath id={id(`tr${i}`)}>
          <path d={d} />
        </clipPath>
        <path d={d} fill="#0d0e11" stroke={val > 0.05 ? ACCENT : "rgba(255,255,255,0.2)"} className="pad-part" />
        {val > 0.02 ? <rect x={0} y={bottom - h} width={400} height={h} fill={ACCENT} opacity={0.9} clipPath={url(`tr${i}`)} /> : null}
      </g>
    );
  };

  const lever = (l: Lever, k: number) => {
    const i = INDEX[l.input] ?? -1;
    const val = Math.max(0, Math.min(1, v(i)));
    const [left, top, right, bottom] = pathBox(l.d);
    const h = (bottom - top) * val;
    const at = bottom - 3.5 - (bottom - top - 7) * val;
    return (
      <g key={k} {...press(i)}>
        <clipPath id={id(`lv${k}`)}>
          <path d={l.d} />
        </clipPath>
        <path d={l.d} fill="#0d0e11" stroke={val > 0.05 ? ACCENT : "rgba(255,255,255,0.2)"} className="pad-part" />
        {val > 0.02 ? <rect x={0} y={bottom - h} width={400} height={h} fill={ACCENT} opacity={0.9} clipPath={url(`lv${k}`)} /> : null}
        {l.handle === false ? null : (
          <rect x={left - 3} y={at - 3.5} width={right - left + 6} height={7} rx={3} fill={url("cap")} stroke={val > 0.05 ? ACCENT : "rgba(255,255,255,0.26)"} />
        )}
      </g>
    );
  };

  // A flight stick's grip leans with the stick and turns with the twist, the right stick's x. A
  // wheel only turns, with the left stick's x.
  const gripStick = P.sticks?.[0]?.grip ? P.sticks[0] : undefined;
  const lean = (s: Stick) => {
    const [x, y, cap] = s.circle;
    // Much longer than the opening, a grip leans less, so its tip stays in the picture.
    const reach = cap * 0.4;
    const mx = Math.max(-1, Math.min(1, axes[0] || 0));
    const my = Math.max(-1, Math.min(1, axes[1] || 0));
    if (s.steer) return { transform: `rotate(${mx * s.steer} ${x} ${y})`, moved: Math.abs(mx) > 0.02 };
    const twist = Math.max(-1, Math.min(1, axes[2] || 0));
    return {
      transform: `translate(${mx * reach} ${my * reach}) rotate(${twist * (s.twist ?? 0)} ${x} ${y})`,
      moved: Math.hypot(mx, my) > 0.2 || Math.abs(twist) > 0.2,
    };
  };

  const stick = (s: Stick, k: number) => {
    const [x, y, cap] = s.circle;
    const well = s.well ?? cap * 1.18;
    const [ax, ay, click] = k === 0 ? [axes[0], axes[1], 10] : [axes[2], axes[3], 11];
    const mx = Math.max(-1, Math.min(1, (ax || 0) + (s.dpad ? v(15) - v(14) : 0)));
    const my = Math.max(-1, Math.min(1, (ay || 0) + (s.dpad ? v(13) - v(12) : 0)));
    const lit = !s.grip && on(click);
    const moved = s.grip ? lean(s).moved : Math.hypot(mx, my) > 0.2;
    const reach = Math.max(well - cap, cap * 0.25) * 0.8;
    const cx = x + mx * reach;
    const cy = y + my * reach;
    return (
      <g key={k} {...press(s.grip ? -1 : click)}>
        {s.ring ? (
          <circle cx={x} cy={y} r={s.ring[0]} fill="none" stroke={moved || lit ? "rgba(96,205,255,0.7)" : "rgba(255,255,255,0.16)"} strokeWidth={s.ring[1]} />
        ) : null}
        <circle cx={x} cy={y} r={well} fill="rgba(0,0,0,0.55)" stroke={moved || lit ? "rgba(96,205,255,0.55)" : "rgba(255,255,255,0.14)"} className="pad-part" />
        {s.grip ? null : (
          <>
            <circle cx={cx} cy={cy} r={cap} fill={lit ? ACCENT : url("cap")} stroke={moved || lit ? ACCENT : "rgba(255,255,255,0.26)"} strokeWidth={1.4} filter={lit ? url("glow") : undefined} />
            <circle cx={cx} cy={cy} r={cap * 0.62} fill="none" stroke={lit ? "rgba(0,20,31,0.35)" : "rgba(255,255,255,0.08)"} />
          </>
        )}
      </g>
    );
  };

  const button = (b: Btn, k: number) => {
    const i = INDEX[b.input] ?? -1;
    const face = FACES.indexOf(b.input);
    const symbol = on(i) ? INK : face >= 0 ? tint(face) : GLYPH;
    if (!b.circle && b.d && b.label) {
      // A key that is not round gets what is printed on it in its middle, smaller.
      const [l, t, r, bt] = pathBox(b.d);
      const size = Math.min(r - l, bt - t) * 0.4;
      return (
        <g key={k} {...press(i)}>
          <path d={b.d} fill={fill(i)} stroke={stroke(i)} strokeLinejoin="round" filter={glow(i)} className="pad-part" />
          <text x={(l + r) / 2} y={(t + bt) / 2 + size * 0.36} textAnchor="middle" fontSize={size * 0.98} fontWeight={650} fontFamily="var(--font-geist), system-ui, sans-serif" fill={symbol}>
            {b.label}
          </text>
        </g>
      );
    }
    if (!b.circle && b.d && (b.icon || b.mark)) {
      const [x, y, r] = iconSpot(b.d);
      return (
        <g key={k} {...press(i)}>
          <path d={b.d} fill={fill(i)} stroke={stroke(i)} strokeLinejoin="round" filter={glow(i)} className="pad-part" />
          {b.mark ? <Mark d={b.mark} x={x} y={y} r={r} color={symbol} /> : <Icon name={b.icon ?? ""} x={x} y={y} r={r} color={symbol} />}
        </g>
      );
    }
    if (!b.circle) return <path key={k} d={b.d} fill={fill(i)} stroke={stroke(i)} strokeLinejoin="round" filter={glow(i)} className="pad-part" {...press(i)} />;
    const [x, y, r] = b.circle;
    return (
      <g key={k} {...press(i)}>
        <circle cx={x} cy={y} r={r} fill={fill(i)} stroke={stroke(i)} filter={glow(i)} className="pad-part" />
        {face >= 0 && glyphs === "ps" && !b.label ? <PsGlyph i={face} x={x} y={y} r={r} color={symbol} /> : null}
        {b.label || (face >= 0 && glyphs !== "ps") ? (
          <text x={x} y={y + r * 0.36} textAnchor="middle" fontSize={r * 0.98} fontWeight={650} fontFamily="var(--font-geist), system-ui, sans-serif" fill={symbol}>
            {b.label ?? FACE_LABELS[glyphs][face]}
          </text>
        ) : null}
        {face < 0 && b.mark ? <Mark d={b.mark} x={x} y={y} r={r} color={symbol} /> : null}
        {face < 0 && !b.mark && b.icon ? <Icon name={b.icon} x={x} y={y} r={r} color={symbol} /> : null}
      </g>
    );
  };

  const panel = (p: Panel, k: number) => {
    if (p.style === "line") return <path key={k} d={p.d} fill="none" stroke={SOFT} strokeWidth={1.2} />;
    if (p.style === "glow") return <path key={k} d={p.d} fill="none" stroke="rgba(96,205,255,0.55)" strokeWidth={2.2} />;
    if (p.style === "light") return <path key={k} d={p.d} fill="rgba(96,205,255,0.28)" stroke="rgba(96,205,255,0.5)" />;
    if (p.style === "print") return <path key={k} d={p.d} fill={GLYPH} fillOpacity={0.6} fillRule="evenodd" />;
    if (p.style === "part") return <path key={k} d={p.d} fill="rgba(0,0,0,0.35)" stroke={LINE} />;
    return <path key={k} d={p.d} fill="rgba(0,0,0,0.3)" stroke={SOFT} />;
  };

  return (
    <svg
      viewBox="0 0 400 280"
      className={`h-auto w-full select-none ${className}`}
      style={{ opacity: dim ? 0.5 : 1, touchAction: onPress ? "none" : undefined, transition: "opacity 300ms" }}
      aria-hidden
    >
      <defs>
        <linearGradient id={id("sheen")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.11} />
          <stop offset="0.55" stopColor="#fff" stopOpacity={0.05} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.025} />
        </linearGradient>
        <radialGradient id={id("cap")} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#2a2f37" />
          <stop offset="1" stopColor="#14171c" />
        </radialGradient>
        <filter id={id("glow")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feColorMatrix in="b" values="0 0 0 0 0.376  0 0 0 0 0.804  0 0 0 0 1  0 0 0 0.9 0" />
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {P.triggers?.map((d, k) => trigger(d, k === 0 ? 6 : 7, k))}
      {P.bumpers?.map((d, k) => {
        const i = k === 0 ? 4 : 5;
        return <path key={k} d={d} fill={on(i) ? ACCENT : "#121418"} stroke={on(i) ? ACCENT : "rgba(255,255,255,0.2)"} filter={glow(i)} className="pad-part" {...press(i)} />;
      })}

      <path d={P.body} fill="#0b0c0f" />
      <path d={P.body} fill={url("sheen")} stroke="rgba(255,255,255,0.2)" strokeWidth={1.2} />
      {P.panels?.filter((p) => !p.grip && p.style !== "print").map(panel)}
      {P.dots?.map(([x, y, r], k) => (
        <circle key={k} cx={x} cy={y} r={r} fill="rgba(255,255,255,0.28)" />
      ))}

      {P.touchpad ? (
        <path
          d={P.touchpad}
          fill={on(17) ? "rgba(96,205,255,0.85)" : shape === "dualsenseEdge" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.07)"}
          stroke={on(17) ? ACCENT : LINE}
          filter={glow(17)}
          className="pad-part"
          {...press(17)}
        />
      ) : null}
      {/* After the touchpad, which can carry a name. */}
      {P.panels?.filter((p) => !p.grip && p.style === "print").map(panel)}

      {P.levers?.map(lever)}
      {P.sticks?.slice(0, 2).map(stick)}
      {P.buttons.filter((b) => !b.grip).map(button)}
      {gripStick?.grip ? (
        <g transform={lean(gripStick).transform}>
          <path d={gripStick.grip} transform="translate(3 4)" fill="rgba(0,0,0,0.35)" />
          <path d={gripStick.grip} fill={url("cap")} stroke={lean(gripStick).moved ? ACCENT : "rgba(255,255,255,0.26)"} strokeWidth={1.2} />
          {P.panels?.filter((p) => p.grip).map(panel)}
          {P.buttons.filter((b) => b.grip).map(button)}
        </g>
      ) : null}
    </svg>
  );
}
