/**
 * The flight to the venue, through arches from one of the maker's own photographs to the next
 * (see portals.ts), or on weaker devices down through cloud and over the photographs. `draw` depends only on how far along it is, so a scroll, a
 * preview and the finished video all show the same thing.
 */
import { luminance, mix, PLACE_KINDS, type Card, type PlaceKind, type PlaceShot } from "../card";
import { isPhoto, shotOf } from "../photos";
import { rngFrom } from "../rng";
import { tinted } from "./openers";
import { clamp, ease, lerp, light, span, TAU, type Ctx } from "./paint";
import { loadImage } from "./photo";
import { buildPortals } from "./portals";
import { buildSpace, farOf, nearOf, renderSpace, type Space, type View } from "./space";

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

/** Where the camera is, `p` of the way through one picture. It heads for the furthest point, so that point holds still. */
export function viewOf(...[sp, p, wide, t, opening]: Parameters<typeof path>): View {
  const v = path(sp, p, wide, t, opening);
  return { ...v, x: v.x + v.z * (sp.far[0] - 0.5) * sp.ratio, y: v.y + v.z * (0.5 - sp.far[1]) };
}
function path(sp: Pick<Space, "kind" | "far" | "ratio" | "sky" | "reach" | "clear" | "calm">, p: number, wide: number, t: number, opening: boolean): View {
  const s = Math.min(1, sp.ratio / wide) * (sp.sky ? 0.96 : 0.9);
  const [fu, fv] = sp.far;
  const slack = Math.max(0, (sp.ratio - s * wide) / 2);
  const ox = clamp((fu - 0.5) * sp.ratio, -slack, slack);
  const roomY = (1 - s) / 2;
  const oy = clamp(0.5 - fv, -roomY, roomY);
  const e = ease(p);
  const sway = Math.sin(t * 0.35) * 0.008;
  // sideways and forward moves are only as bold as the space allows
  const side = clamp(sp.clear * 0.3, 0.25, 1) * sp.calm;
  const go = (share: number) => Math.min(sp.reach * share, sp.clear * 0.6) * sp.calm;
  switch (sp.kind) {
    case "above": {
      // from up among the clouds, tilting down as the ground comes up
      const down = ease(span(p, 0, 0.5));
      const up = sp.sky ? 0.5 + s * 0.42 : oy;
      return { x: side * lerp(-0.3, 0.06, e) + sway, y: lerp(sp.sky ? 0.55 : 0.16, 0, down), z: lerp(0, go(0.2), p * p), ox, oy: lerp(up, oy, down), s };
    }
    case "front": {
      // an upright picture on a wide screen is read from its roof down
      const tall = s < 0.7;
      const down = ease(span(p, tall ? 0.12 : 0, tall ? 0.8 : opening ? 0.55 : 0.4));
      const up = Math.max(sp.sky ? (opening ? 0.5 + s * 0.3 : Math.min(0.5, oy + s * 0.2)) : oy, tall ? 0.5 - s * 0.46 : oy);
      return { x: side * lerp(-0.3, 0.05, e) + sway, y: side * lerp(0.24, 0, down), z: lerp(0, go(0.34), p ** 1.4), ox, oy: lerp(up, oy, down), s };
    }
    case "inside":
      return { x: side * lerp(-0.16, 0.05, e) + sway, y: lerp(0.07, -0.02, e), z: lerp(0, go(0.34), 1 - (1 - p) ** 1.7), ox, oy, s };
    default:
      return { x: side * lerp(-0.14, 0.1, e) + sway, y: lerp(0.06, 0, e), z: lerp(0, go(0.26), p), ox, oy, s };
  }
}

export type Flight = {
  /** `k` is how far along, 0..1; `t` keeps clouds and light moving. Draws W by H design units. */
  draw: (ctx: Ctx, W: number, H: number, k: number, t: number) => void;
  words: number;
  kinds: PlaceKind[];
};

/** The depth read from a maker's photo travels with it; library pictures have theirs beside them. */
const depthFor = (s: PlaceShot) => (s.depth ? loadImage(s.depth) : isPhoto(s.photo) ? loadImage(`/photos/depth/${s.photo}.jpg`) : null);

/** `max` is the longest side to keep each picture at. Null when none of the pictures can be read. */
export async function buildFlight(card: Card, max: number): Promise<Flight | null> {
  const got = await Promise.all([
    ...inOrder(card.place).map(async (s) => Promise.all([s, loadImage(shotOf(s.photo).src), depthFor(s)])),
  ]);
  const seen = got.filter(([, im]) => im);
  if (!seen.length) return null;
  const near = seen.map(([, , depth]) => depth && nearOf(depth));
  const solid = await buildPortals(card, seen.map(([s, im], i) => ({ kind: s.kind, im: im!, near: near[i], far: s.far ?? farOf(s.kind, im!, near[i]) })), max);
  if (solid) return solid;
  // where the studio can't be drawn, the camera moves through the photographs themselves
  const clouds = await Promise.all([1, 2].map((n) => loadImage(`/textures/cloud${n}.webp`)));
  // one at a time with a breath between, and drawn once now, so nothing stalls mid-flight
  const spaces: Space[] = [];
  for (const [s, im, depth] of seen) {
    const sp = buildSpace(s.kind, im!, s.far, max, depth && nearOf(depth));
    await new Promise((ok) => setTimeout(ok));
    renderSpace(sp, { x: 0, y: 0, z: 0, ox: 0, oy: 0, s: 1 }, 64, 64);
    spaces.push(sp);
    await new Promise((ok) => setTimeout(ok));
  }
  const kinds = spaces.map((s) => s.kind);
  const legs = legsOf(kinds);
  const night = luminance(hex(spaces[0].air)) < 0.1;
  const tone = night ? mix(card.palette.sky[1], "#c9cfe8", 0.45) : mix(hex(spaces[0].air), "#ffffff", 0.78);
  const puffs = clouds.flatMap((c) => (c ? [tinted(c, tone, 420, 420, true)] : []));
  const r = rngFrom(`sky${card.seed ?? 3}`);
  const bank = Array.from({ length: 26 }, (_, i) => ({ x: (r() - 0.5) * 2.6, y: (r() - 0.5) * 2.4, z: 0.35 + (i / 26) * 2.6, s: 0.5 + r() * 0.55, f: r() * TAU, flip: r() < 0.5 ? -1 : 1, n: i % 2 }));
  const outdoors = (i: number) => kinds[i] === "above" || kinds[i] === "front";

  /** Cloud rushing past the camera; `go` 0..1 takes it from thick to behind us. */
  function cloud(ctx: Ctx, W: number, H: number, go: number, t: number, a: number) {
    if (!puffs.length || a <= 0) return;
    const S = Math.max(W, H);
    for (let i = bank.length - 1; i >= 0; i--) {
      const c = bank[i];
      const z = c.z - go * 2.5;
      if (z < 0.08) continue;
      const q = 0.62 / z;
      const size = S * c.s * q;
      const fade = a * clamp((z - 0.08) * 3.2) * clamp((3 - z) * 1.2) * 0.92;
      if (fade < 0.01) continue;
      ctx.save();
      ctx.globalAlpha *= fade;
      ctx.translate(W / 2 + c.x * W * q * 0.75 + Math.sin(t * 0.14 + c.f) * 14, H / 2 + (c.y + go * 0.5) * H * q * 0.5);
      ctx.scale(c.flip, 1);
      ctx.drawImage(puffs[c.n % puffs.length], -size / 2, -size / 2, size, size);
      ctx.restore();
    }
  }
  function one(ctx: Ctx, W: number, H: number, i: number, p: number, t: number) {
    const sp = spaces[i];
    const v = viewOf(sp, p, W / H, t, i === 0);
    const m = ctx.getTransform();
    const px = Math.hypot(m.a, m.b);
    const el = renderSpace(sp, v, W * px, H * px);
    if (el) return ctx.drawImage(el, 0, 0, W, H);
    // no 3D on this device: a plain push in on the flat picture
    const k = (1 + p * 0.3) / v.s;
    const h = H * k;
    const w = h * sp.ratio;
    for (const { pic } of sp.sheets) ctx.drawImage(pic, clamp(W / 2 - sp.far[0] * w, W - w, 0), clamp(H / 2 - sp.far[1] * h, H - h, 0), w, h);
  }
  return {
    kinds,
    words: wordsAt(kinds),
    draw(ctx, W, H, k, t) {
      k = clamp(k);
      ctx.save();
      const a0 = ctx.globalAlpha;
      legs.forEach((l, i) => {
        if (k < l.from || (k > l.to && i < legs.length - 1)) return;
        const p = span(k, l.from, l.to);
        const join = i ? ease(span(k, l.from, legs[i - 1].to)) : 1;
        ctx.globalAlpha = a0 * join;
        one(ctx, W, H, i, p, t);
        ctx.globalAlpha = a0;
        if (i && join < 1) {
          const glow = Math.sin(Math.PI * join);
          // out of doors we come down through cloud again; a doorway flares as eyes adjust
          if (!outdoors(i)) light(ctx, W / 2, H / 2, Math.hypot(W, H) * 0.7, "#ffe9c4", 0.5 * glow);
        }
      });
      if (outdoors(0)) cloud(ctx, W, H, span(k, 0, legs[0].to * 0.5), t, 1 - span(k, legs[0].to * 0.32, legs[0].to * 0.5));
      for (let i = 1; i < legs.length; i++) if (outdoors(i)) {
        const q = span(k, legs[i].from - 0.05, legs[i - 1].to + 0.09);
        if (q > 0 && q < 1) cloud(ctx, W, H, 0.3 + q * 0.7, t, Math.sin(Math.PI * q) * 0.95);
      }
      ctx.restore();
    },
  };
}
function hex(rgb: string): string {
  return `#${rgb.match(/\d+/g)!.slice(0, 3).map((x) => (+x).toString(16).padStart(2, "0")).join("")}`;
}
