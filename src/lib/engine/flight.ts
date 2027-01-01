/**
 * The flight to the venue: down through cloud, up to the entrance and on into the hall, over
 * the maker's own photographs. Every picture gets its own camera move, and opens where the camera
 * is heading onto the next. `draw` depends only on how far along it is, so a scroll, a
 * preview and the finished video all show the same thing.
 */
import { luminance, mix, rgb, PLACE_KINDS, type Card, type PlaceKind, type PlaceShot } from "../card";
import { isPhoto, shotOf } from "../photos";
import { rngFrom } from "../rng";
import { clamp, ease, lerp, light, span, TAU, type Ctx } from "./paint";
import { petal } from "./petal";
import { loadImage } from "./photo";
import { buildSpace, nearOf, readyCloud, renderCloud, renderSpace, type Mote, type Space, type View } from "./space";

export const PLACE_ORDER = Object.keys(PLACE_KINDS) as PlaceKind[];
export const inOrder = (place: PlaceShot[]) => [...place].sort((a, b) => PLACE_ORDER.indexOf(a.kind) - PLACE_ORDER.indexOf(b.kind));

const LONG: Record<PlaceKind, number> = { above: 1.6, front: 1.2, inside: 1.2, detail: 0.8 };
/** The last picture stays up while the words are read. */
const STAY = 0.7;
const JOIN = 0.34;
export type Leg = { from: number; to: number };
/** When each picture is on screen, as shares of the whole flight. They overlap where one turns into the next. */
export function legsOf(kinds: PlaceKind[]): Leg[] {
  const long = kinds.map((k, i) => LONG[k] + (i === kinds.length - 1 ? STAY : 0));
  const all = long.reduce((a, b) => a + b, 0);
  let t = 0;
  return long.map((l, i) => {
    const from = i ? t - JOIN / 2 : 0;
    t += l;
    return { from: from / all, to: (i === long.length - 1 ? t : t + JOIN / 2) / all };
  });
}
/** When the words come up, as a share of the flight. */
export const wordsAt = (kinds: PlaceKind[]) => {
  const last = legsOf(kinds).at(-1)!;
  return lerp(last.from, last.to, 0.42);
};

/** Which of its kind a picture is, whether the flight ends on it, and how much of its move there is room for. */
export type Turn = { nth?: number; last?: boolean; bold?: number };
/** Where the camera is, `p` of the way through one picture. It heads for the furthest point, so that point holds still. */
export function viewOf(...[sp, p, wide, t, opening, turn]: Parameters<typeof path>): View {
  const v = path(sp, p, wide, t, opening, turn);
  return { ...v, x: v.x + v.z * (sp.far[0] - 0.5) * sp.ratio, y: v.y + v.z * (0.5 - sp.far[1]) };
}
function path(sp: Pick<Space, "kind" | "far" | "ratio" | "sky" | "reach" | "clear" | "calm">, p: number, wide: number, t: number, opening: boolean, { nth = 0, last = true, bold = 0.5 }: Turn = {}): View {
  const s = Math.min(1, sp.ratio / wide) * (sp.sky ? 0.96 : 0.9);
  const [fu, fv] = sp.far;
  const slack = (s: number) => Math.max(0, (sp.ratio - s * wide) / 2);
  const ox = clamp((fu - 0.5) * sp.ratio, -slack(s), slack(s));
  const room = (1 - s) / 2;
  const oy = clamp(0.5 - fv, -room, room);
  const e = ease(p);
  const sway = Math.sin(t * 0.35) * 0.008;
  // sideways moves are only as big as the space allows; `bold` has been tried against what stands in the way
  const side = clamp(sp.clear * 0.3, 0.25, 1) * sp.calm * (nth % 2 ? -1 : 1);
  const go = (share: number) => sp.reach * share * bold;
  const hover = { ox, oy, s, roll: Math.sin(t * 0.27) * 0.004 };
  switch (sp.kind) {
    case "above": {
      if (nth % 2) {
        // low and fast: down off a height until the ground or water is rushing underneath
        const drop = ease(span(p, 0, 0.62));
        return { ...hover, x: side * lerp(-0.07, 0.02, e) + sway, y: lerp(0.1, -0.05, drop), z: go(0.5) * p ** 1.1, roll: hover.roll - 0.04 * (1 - e) };
      }
      // from up among the clouds, tilting down as the ground comes up
      const down = ease(span(p, 0, 0.5));
      const up = sp.sky ? 0.5 + s * 0.42 : oy;
      return { ...hover, x: side * lerp(-0.26, 0.06, e) + sway, y: lerp(sp.sky ? 0.5 : 0.2, 0, down), z: go(0.34) * p ** 1.6, oy: lerp(up, oy, down), roll: hover.roll + 0.05 * (1 - e) };
    }
    case "front": {
      // an upright picture on a wide screen is read from its roof down
      const tall = s < 0.7;
      const down = ease(span(p, tall ? 0.08 : 0, tall ? 0.66 : opening ? 0.55 : 0.4));
      const up = Math.max(sp.sky ? (opening ? 0.5 + s * 0.3 : Math.min(0.5, oy + s * 0.2)) : oy, tall ? 0.5 - s * 0.46 : oy);
      // gathers speed towards the door, and goes through it when something is waiting inside
      return { ...hover, x: side * lerp(-0.42, 0.02, e) + sway, y: side * lerp(0.24, 0, down), z: Math.min(go(last ? 0.4 : 0.8), sp.clear * (last ? 0.6 : 0.92)) * p ** (last ? 1.4 : 1.7), oy: lerp(up, oy, down) };
    }
    case "inside": {
      if (nth % 3 === 1) {
        // looking up at the roof, then down to what is under it
        const small = s * 0.84;
        const gap = (1 - small) / 2;
        const down = ease(span(p, 0.06, 0.62));
        return { ...hover, x: side * lerp(-0.34, 0.1, e) + sway, y: lerp(-0.16, 0.05, e), z: go(0.3) * p ** 1.2, ox: clamp((fu - 0.5) * sp.ratio, -slack(small), slack(small)), oy: lerp(gap, clamp(0.5 - fv, -gap, gap), down), s: lerp(small, s, e) };
      }
      if (nth % 3 === 2) return { ...hover, ...round(0.34) };
      // straight down the length of it, weaving a little
      return { ...hover, x: side * 0.17 * Math.sin(Math.PI * (p * 1.15 - 0.15)) + sway, y: lerp(0.08, -0.07, e), z: go(last ? 0.44 : 0.56) * (last ? 1 - (1 - p) ** 1.7 : p ** 1.15), roll: hover.roll + side * 0.04 * Math.cos(Math.PI * p) };
    }
    default:
      return { ...hover, ...round(0.3) };
  }
  /** Circling the thing in the middle, which stays put while everything near and far slides around it. */
  function round(far: number) {
    const x = side * lerp(-far, far * 0.55, e) + sway;
    const z = go(0.3) * p;
    return { x, y: lerp(0.1, -0.02, e), z, ox: ox - x / (sp.reach - z) };
  }
}
/** How much of its move there is room for before the camera would touch something. */
function boldest(sp: Space, turn: Turn, opening: boolean): number {
  for (const bold of [1, 0.88, 0.76, 0.64, 0.52, 0.4, 0.28]) {
    const clear = [0.46, 1.7].every((wide) => {
      for (let p = 0; p <= 1; p += 0.05) {
        const v = viewOf(sp, p, wide, 0, opening, { ...turn, bold });
        if (v.z > 0.3) for (const [a, b] of [[0, 0], [0.14, 0], [-0.14, 0], [0, 0.12], [0, -0.12]]) if (sp.wall(0.5 + (v.x + a) / v.z / sp.ratio, 0.5 - (v.y + b) / v.z) < v.z + 0.3) return false;
      }
      return true;
    });
    if (clear) return bold;
  }
  return 0.18;
}

export type Flight = {
  /** `k` is how far along, 0..1; `t` keeps clouds and light moving. Draws W by H design units. */
  draw: (ctx: Ctx, W: number, H: number, k: number, t: number) => void;
  words: number;
  kinds: PlaceKind[];
};

/** The depth read from a maker's photo travels with it; library pictures have theirs beside them. */
const depthFor = (s: PlaceShot) => (s.depth ? loadImage(s.depth) : isPhoto(s.photo) ? loadImage(`/photos/depth/${s.photo}.jpg`) : null);
const light3 = (c: string) => rgb(c).map((x) => x / 255) as [number, number, number];

/** `max` is the longest side to keep each picture at. Null when none of the pictures can be read. */
export async function buildFlight(card: Card, max: number): Promise<Flight | null> {
  const got = await Promise.all([
    ...inOrder(card.place).map(async (s) => Promise.all([s, loadImage(shotOf(s.photo).src), depthFor(s)])),
  ]);
  const seen = got.filter(([, im]) => im);
  if (!seen.length) return null;
  // one at a time with a breath between, and drawn once now, so nothing stalls mid-flight
  const spaces: Space[] = [];
  await readyCloud();
  for (const [s, im, depth] of seen) {
    const sp = await buildSpace(s.kind, im!, s.far, max, depth && nearOf(depth));
    sp.water = shotOf(s.photo).water;
    await new Promise((ok) => setTimeout(ok));
    renderSpace(sp, { x: 0, y: 0, z: 0, ox: 0, oy: 0, s: 1 }, 64, 64);
    spaces.push(sp);
    await new Promise((ok) => setTimeout(ok));
  }
  const kinds = spaces.map((s) => s.kind);
  const legs = legsOf(kinds);
  const turns = spaces.map((sp, i): Turn => {
    const turn = { nth: kinds.slice(0, i).filter((k) => k === kinds[i]).length, last: i === spaces.length - 1 };
    return { ...turn, bold: boldest(sp, turn, i === 0) };
  });
  // cloud takes its colour from the sky it hangs in
  const vapour = spaces.map((sp) => {
    const air = hex(sp.air);
    const night = luminance(air) < 0.1;
    return { tone: light3(night ? mix(card.palette.sky[1], "#c9cfe8", 0.45) : mix(air, "#ffffff", 0.86)), shade: light3(night ? mix(air, "#3c4668", 0.5) : mix(air, "#a596bd", 0.34)) };
  });
  const r = rngFrom(`drift${card.seed ?? 3}`);
  const petals = card.palette.bloom.map((c) => petal(c, mix(c, "#3a0512", 0.35)));
  const drift = spaces.map((sp, i) => (kinds[i] === "above" ? [] : Array.from({ length: 26 }, () => ({ x: r() - 0.5, y: r(), z: 0.7 + r() ** 1.4 * (sp.reach - 1), v: 0.035 + r() * 0.03, size: 0.02 + r() * 0.014, f: r() * TAU, n: Math.floor(r() * petals.length) }))));

  function one(ctx: Ctx, W: number, H: number, i: number, p: number, t: number, melt: number) {
    const sp = spaces[i];
    const v = viewOf(sp, p, W / H, t, i === 0, turns[i]);
    const m = ctx.getTransform();
    const px = Math.hypot(m.a, m.b);
    const motes = drift[i].map((d): Mote => {
      const fall = (((d.y - t * d.v - p * 0.25) % 1) + 1) % 1;
      return { x: d.x * d.z * sp.ratio + Math.sin(t * 0.6 + d.f) * 0.05, y: (fall * 1.15 - 0.55) * d.z, z: d.z, size: d.size, spin: [t * 0.9 + d.f, t * 0.55 + d.f * 2, Math.sin(t * 0.8 + d.f) * 1.2], pic: petals[d.n] };
    });
    const el = renderSpace(sp, v, W * px, H * px, { t, melt, motes, glow: 0.55 + sp.light * 0.9, focus: Math.max(0.8, sp.reach - v.z), blur: 0.2 });
    if (el) return ctx.drawImage(el, 0, 0, W, H);
    // no 3D on this device: a plain push in on the flat picture
    ctx.globalAlpha *= 1 - melt;
    const k = (1 + p * 0.3) / v.s;
    const h = H * k;
    const w = h * sp.ratio;
    for (const { pic } of sp.sheets) ctx.drawImage(pic, clamp(W / 2 - sp.far[0] * w, W - w, 0), clamp(H / 2 - sp.far[1] * h, H - h, 0), w, h);
  }
  /** Cloud between the camera and the view; at 1 there is nothing else to see. */
  function cloud(ctx: Ctx, W: number, H: number, k: number, t: number, thick: number, { tone, shade }: (typeof vapour)[number]) {
    if (thick <= 0.01) return;
    const m = ctx.getTransform();
    const px = Math.hypot(m.a, m.b);
    const el = renderCloud(W * px, H * px, [t * 0.02, 2 - k * legs.length * 1.1, k * legs.length * 5.5 + t * 0.05], thick, tone, shade);
    if (el) return ctx.drawImage(el, 0, 0, W, H);
    ctx.save();
    ctx.globalAlpha *= thick ** 2;
    ctx.fillStyle = `rgb(${tone.map((x) => x * 255).join(" ")})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  return {
    kinds,
    words: wordsAt(kinds),
    draw(ctx, W, H, k, t) {
      k = clamp(k);
      ctx.save();
      const on = legs.flatMap((l, i) => (k < l.from || (k > l.to && i < legs.length - 1) ? [] : [i]));
      // what comes next is drawn first, and seen through the one before as it opens
      for (const i of on.reverse()) {
        const melt = i < legs.length - 1 ? span(k, legs[i + 1].from, legs[i].to) : 0;
        ctx.save();
        one(ctx, W, H, i, span(k, legs[i].from, legs[i].to), t, melt);
        ctx.restore();
        // eyes adjusting as we come in from daylight
        if (melt > 0 && kinds[i] === "front" && spaces[i].light > 0.35) light(ctx, W / 2, H / 2, Math.hypot(W, H) * 0.6, "#ffe9c4", 0.28 * Math.sin(Math.PI * melt));
      }
      if (kinds[0] === "above" || kinds[0] === "front") cloud(ctx, W, H, k, t, 0.44 * (1 - ease(span(k, 0, legs[0].to * 0.6))), vapour[0]);
      for (let i = 1; i < legs.length; i++) if (kinds[i - 1] === "above") {
        const [from, to] = [legs[i].from, legs[i - 1].to];
        const mid = (from + to) / 2;
        const wide = (to - from) * 0.85;
        cloud(ctx, W, H, k, t, 0.8 * Math.max(0, 1 - Math.abs(k - mid) / wide) ** 0.8, vapour[k < mid ? i - 1 : i]);
      }
      ctx.restore();
    },
  };
}
function hex(rgb: string): string {
  return `#${rgb.match(/\d+/g)!.slice(0, 3).map((x) => (+x).toString(16).padStart(2, "0")).join("")}`;
}
