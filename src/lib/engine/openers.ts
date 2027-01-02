import { alpha, contrast, luminance, mix, type Card, type Opener } from "../card";
import { shotOf } from "../photos";
import * as craft from "./openers-craft";
import * as fest from "./openers-fest";
import { balloons, clouds, mist, powder, ripple, scroll, shutter, sparkler, spotlight, type Tools } from "./openers-more";
import { canvas, clamp, ease, easeOut, foil, lerp, light, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { buildPlate, loadImage, soften, type Picture, type Plate, type Stage } from "./photo";

/**
 * The closed card, and what happens when it is tapped. Each opening is a real thing:
 * a photographed door or lamp or flower, or velvet, wax, satin and gilt whose light
 * and shade were rendered from their relief and are tinted here to the card's colours.
 */
export type OpenerStage = {
  /** `open` runs 0→1 after the tap; `t` keeps the closed card alive while it waits. */
  draw: (ctx: Ctx, open: number, t: number) => void;
  /** Where the names sit on the closed card, and what they are written on. */
  plate: { y: number; max: number; on: "dark" | "paper"; scale?: number };
  /** How strongly light floods the scene behind, by `open`. */
  flood: (open: number) => number;
};

type Texture = "velvet" | "satin" | "paper" | "brooch" | "gem" | "jaal" | "drops" | "powder1" | "powder2" | "balloon" | "cloud1" | "cloud2"
  | "aarti" | "bangle-1" | "bangle-2" | "bangle-3" | "bangle-4" | "bell" | "coin-0" | "coin-1" | "coin-2" | "coin-3" | "cord" | "dhol" | "genda-1" | "genda-3" | "genda-5" | "genda-6" | "genda-7" | "kite-1" | "kite-2" | "kite-3" | "linen" | "matka" | "moon" | "rakhi" | "rath" | "rope" | "sieve" | "stone" | "wood";
const NEEDS: Record<Opener, { tex: Texture[]; photos: string[] }> = {
  doors: { tex: ["brooch", "gem"], photos: ["door3"] },
  envelope: { tex: ["paper", "jaal"], photos: [] },
  curtain: { tex: ["velvet", "brooch", "gem"], photos: [] },
  ribbon: { tex: ["jaal", "paper", "satin", "brooch", "gem"], photos: [] },
  bloom: { tex: [], photos: ["lotusbud", "lotus"] },
  flame: { tex: [], photos: ["diyaflame"] },
  scroll: { tex: ["paper", "jaal", "satin"], photos: [] },
  mist: { tex: ["drops"], photos: [] },
  sparkler: { tex: [], photos: ["sparkler", "candlesparks"] },
  powder: { tex: ["powder1", "powder2", "paper"], photos: [] },
  balloons: { tex: ["balloon", "paper"], photos: [] },
  shutter: { tex: [], photos: [] },
  ripple: { tex: [], photos: [] },
  clouds: { tex: ["cloud1", "cloud2"], photos: [] },
  spotlight: { tex: ["velvet"], photos: [] },
  kite: { tex: ["kite-1", "kite-2", "kite-3", "cloud1", "cloud2"], photos: [] },
  rakhi: { tex: ["rakhi", "cord", "jaal"], photos: [] },
  pot: { tex: ["matka", "rope"], photos: [] },
  flag: { tex: ["linen", "cloud1", "cloud2"], photos: [] },
  pookalam: { tex: ["stone"], photos: ["pookalam"] },
  garland: { tex: ["genda-1", "genda-3", "genda-5", "genda-6", "genda-7"], photos: [] },
  twirl: { tex: ["linen", "brooch"], photos: [] },
  embers: { tex: [], photos: ["bonfire"] },
  bananaleaf: { tex: ["drops"], photos: [] },
  sunrise: { tex: [], photos: ["pinksea"] },
  sieve: { tex: ["sieve", "moon", "cloud1", "cloud2"], photos: [] },
  palmleaf: { tex: [], photos: [] },
  drum: { tex: ["dhol"], photos: [] },
  panes: { tex: ["drops"], photos: [] },
  duster: { tex: ["stone", "paper", "wood"], photos: [] },
  aarti: { tex: ["aarti"], photos: [] },
  bell: { tex: ["bell"], photos: [] },
  bangles: { tex: ["bangle-1", "bangle-2", "bangle-3", "bangle-4", "velvet"], photos: [] },
  coins: { tex: ["coin-0", "coin-1", "coin-2", "coin-3"], photos: [] },
  eyes: { tex: [], photos: [] },
  tiles: { tex: ["stone"], photos: [] },
  wheel: { tex: ["rath", "rope", "velvet", "linen"], photos: [] },
};
export type Kit = { tex: Partial<Record<Texture, Picture>>; photos: Record<string, Picture>; seal: Picture | null };
export async function loadKit(card: Card, small: boolean): Promise<Kit> {
  // of two photographs that would do, each card keeps to one
  const need = card.opener === "sparkler" ? { tex: [], photos: [NEEDS.sparkler.photos[(card.seed ?? 0) % 2]] } : NEEDS[card.opener];
  const all = async (names: string[], src: (n: string) => string) => {
    const got: Record<string, Picture> = {};
    await Promise.all(names.map(async (n) => {
      const im = await loadImage(src(n));
      if (im) got[n] = im;
    }));
    return got;
  };
  const [tex, photos, seal] = await Promise.all([
    all(need.tex, (n) => `/textures/${n}.webp`),
    all(need.photos, (n) => (small ? shotOf(n).small : shotOf(n).src)),
    loadImage("/textures/seal.webp"),
  ]);
  return { tex, photos, seal };
}

/** Lays a material's light and shade over a colour, keeping its outline if it has one. */
export function tinted(tex: Picture | undefined | null, fill: string, w: number, h: number, outline = false): HTMLCanvasElement {
  const [c, x] = canvas(w, h);
  x.fillStyle = fill;
  x.fillRect(0, 0, c.width, c.height);
  if (!tex) return c;
  x.globalCompositeOperation = "hard-light";
  x.drawImage(tex, 0, 0, c.width, c.height);
  if (outline) {
    x.globalCompositeOperation = "destination-in";
    x.drawImage(tex, 0, 0, c.width, c.height);
  }
  x.globalCompositeOperation = "source-over";
  return c;
}

/** A wax seal with raised letters, lit from the same side as the wax. */
export function waxSeal(tex: Picture | null, color: string, text: string, font: string, px: number): HTMLCanvasElement {
  const wax = luminance(color) > 0.5 ? mix(color, "#6b3a10", 0.35) : luminance(color) < 0.03 ? mix(color, "#8a1c30", 0.45) : color;
  const c = tinted(tex, wax, px, px, true);
  const x = c.getContext("2d")!;
  const n = Array.from(text).length;
  x.font = font.replace("{}", `${px * (n > 3 ? 0.15 : n > 2 ? 0.2 : n > 1 ? 0.27 : 0.33)}`);
  x.textAlign = "center";
  x.textBaseline = "middle";
  const d = px * 0.0055;
  const y = px * 0.51;
  for (const [o, col, a] of [[1.6, "#000000", 0.42], [1, "#000000", 0.4], [-1, mix(wax, "#ffffff", 0.75), 0.75]] as const) {
    x.globalAlpha = a;
    x.fillStyle = col;
    x.fillText(text, px / 2 + d * o, y + d * o * 1.2);
  }
  x.globalAlpha = 1;
  x.fillStyle = mix(wax, "#ffffff", 0.3);
  x.fillText(text, px / 2, y);
  return c;
}

/** Leaf of a door seen in perspective as it turns on its outer edge. `turn` is in radians. */
function swing(ctx: Ctx, leaf: HTMLCanvasElement, x: number, y: number, w: number, h: number, side: 1 | -1, turn: number, toward: boolean) {
  if (turn < 0.002) return ctx.drawImage(leaf, side > 0 ? x : x - w, y, w, h);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn) * (toward ? -1 : 1);
  const n = 44;
  const at = (u: number) => {
    const k = 1 / (1 + (u * sin) / 2.5);
    return [side * u * w * cos * k, k] as const;
  };
  for (let i = 0; i < n; i++) {
    const [a, k] = at(i / n);
    const [b] = at((i + 1) / n);
    const src = ((side > 0 ? i : n - 1 - i) / n) * leaf.width;
    ctx.drawImage(leaf, src, 0, leaf.width / n, leaf.height, x + Math.min(a, b) - 0.3, y + (h * (1 - k)) / 2, Math.abs(b - a) + 0.9, h * k);
  }
}

/** Everything `outside` draws, except a round opening with light spilling over its edge. */
function iris(ctx: Ctx, st: Stage, x: number, y: number, r: number, glow: string, outside: () => void) {
  if (r <= 1) return outside();
  ctx.save();
  ctx.beginPath();
  ctx.rect(-10, -10, st.W + 20, st.H + 20);
  ctx.moveTo(x + r, y);
  ctx.arc(x, y, r, 0, TAU, true);
  ctx.clip("evenodd");
  outside();
  ctx.restore();
  const reach = Math.hypot(st.W, st.H);
  const a = 1 - span(r, reach * 0.3, reach * 0.62);
  if (a <= 0) return;
  const band = 60 + r * 0.16;
  const hot = mix(glow, "#ffffff", 0.5);
  const from = Math.max(0, r - band);
  const edge = (r - from) / (r + band - from);
  const g = ctx.createRadialGradient(x, y, from, x, y, r + band);
  g.addColorStop(0, alpha(glow, 0));
  g.addColorStop(clamp(edge - 0.04), alpha(hot, 0.75));
  g.addColorStop(clamp(edge + 0.04), alpha(hot, 0.75));
  g.addColorStop(1, alpha(glow, 0));
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha *= a;
  ctx.fillStyle = g;
  ctx.fillRect(-10, -10, st.W + 20, st.H + 20);
  ctx.restore();
}

/** A soft contact shadow under a round object. */
const under = (ctx: Ctx, x: number, y: number, r: number, a = 0.6) => {
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.drawImage(sprite("#000000"), x - r * 1.35, y - r * 1.25, r * 2.7, r * 2.7);
  ctx.restore();
};

export function buildOpener(card: Card, st: Stage, kit: Kit, hero: Plate, font: string, names: (ctx: Ctx, max: number) => void): OpenerStage {
  const { W, H, scale } = st;
  const p = card.palette;
  const cx = W / 2;
  const tall = H >= W;
  const warm = mix(p.foil, "#fff2cf", 0.6);
  const gold = luminance(p.foil) > 0.62 ? mix(p.foil, "#8a5a17", 0.35) : p.foil;
  const stuff = luminance(p.deep) > 0.16 ? mix(p.deep, "#000000", 0.35) : p.deep;
  const wax = luminance(p.bloom[0]) < 0.45 ? mix(p.bloom[0], "#3a0410", 0.4) : gold;
  const px = (u: number) => Math.round(u * scale);
  const seal = (size: number, color = wax) => waxSeal(kit.seal, color, card.text.monogram, font, px(size));
  const foot = (ctx: Ctx, from: number, a = 0.86) => {
    ctx.fillStyle = vgrad(ctx, H * from, H, [[0, "rgba(6,2,6,0)"], [0.45, `rgba(6,2,6,${a * 0.75})`], [1, `rgba(6,2,6,${a})`]]);
    ctx.fillRect(0, H * from, W, H * (1 - from) + 2);
  };
  const brooch = (size: number) => {
    const metal = tinted(kit.tex.brooch, gold, px(size), px(size), true);
    const x = metal.getContext("2d")!;
    const g = px(size * 0.262);
    x.drawImage(tinted(kit.tex.gem, luminance(p.bloom[0]) > 0.6 ? mix(p.bloom[0], p.deep, 0.5) : p.bloom[0], g, g, true), (metal.width - g) / 2, (metal.height - g) / 2);
    return metal;
  };
  /** Light catching a jewel: slow, and only now and then. */
  const flash = (ctx: Ctx, r: number, t: number, more = 0) => {
    const k = Math.max(0, Math.sin(t * 1.35)) ** 8 * 0.55 + more;
    if (k < 0.02) return;
    light(ctx, 0, 0, r * 1.2, "#fff6e0", k * 0.55);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha *= clamp(k);
    ctx.translate(-r * 0.1, -r * 0.12);
    ctx.rotate(0.3 + t * 0.05);
    for (const [a, b] of [[r * 1.5, r * 0.05], [r * 0.05, r * 1.5]]) ctx.drawImage(sprite("#ffffff"), -a, -b, a * 2, b * 2);
    ctx.restore();
  };

  const tools: Tools = { cx, tall, warm, gold, stuff, px, seal, foot, names, tinted, iris, under };
  switch (card.opener) {
    case "scroll": return scroll(card, st, kit, hero, tools);
    case "mist": return mist(card, st, kit, hero, tools);
    case "powder": return powder(card, st, kit, tools);
    case "balloons": return balloons(card, st, kit, tools);
    case "shutter": return shutter(card, st, tools);
    case "ripple": return ripple(card, st, hero, tools);
    case "clouds": return clouds(card, st, kit, tools);
    case "spotlight": return spotlight(card, st, kit, tools);
    // openings for the festivals
    case "kite": return fest.kite(card, st, kit, hero, tools);
    case "rakhi": return fest.rakhi(card, st, kit, hero, tools);
    case "pot": return fest.pot(card, st, kit, hero, tools);
    case "flag": return craft.flag(card, st, kit, hero, tools);
    case "pookalam": return craft.pookalam(card, st, kit, hero, tools);
    case "garland": return fest.garland(card, st, kit, hero, tools);
    case "twirl": return craft.twirl(card, st, kit, hero, tools);
    case "embers": return craft.embers(card, st, kit, hero, tools);
    case "bananaleaf": return craft.bananaleaf(card, st, kit, hero, tools);
    case "sunrise": return craft.sunrise(card, st, kit, hero, tools);
    case "sieve": return fest.sieve(card, st, kit, hero, tools);
    case "palmleaf": return craft.palmleaf(card, st, kit, hero, tools);
    case "drum": return fest.drum(card, st, kit, hero, tools);
    case "panes": return craft.panes(card, st, kit, hero, tools);
    case "duster": return craft.duster(card, st, kit, hero, tools);
    case "aarti": return fest.aarti(card, st, kit, hero, tools);
    case "bell": return fest.bell(card, st, kit, hero, tools);
    case "bangles": return fest.bangles(card, st, kit, hero, tools);
    case "coins": return fest.coins(card, st, kit, hero, tools);
    case "eyes": return craft.eyes(card, st, kit, hero, tools);
    case "tiles": return craft.tiles(card, st, kit, hero, tools);
    case "wheel": return fest.wheel(card, st, kit, hero, tools);
    case "sparkler": {
      const lit = sparkler(card, st, kit, tools);
      if (lit) return lit;
      break;
    }
    case "doors": {
      const im = kit.photos.door3;
      if (!im) break;
      // placed so the doorway is centred; the walls carry on as a mirror image on wide screens
      const ph = tall ? Math.max(H * 1.24, W / 0.75) : H * 1.34;
      const pw = ph * 0.75;
      const ox = cx - pw * 0.523;
      const oy = H * 0.47 - ph * 0.49;
      const X = (u: number) => ox + u * pw;
      const Y = (v: number) => oy + v * ph;
      const mouth = new Path2D();
      mouth.moveTo(X(0.303), Y(0.745));
      mouth.lineTo(X(0.313), Y(0.4));
      mouth.bezierCurveTo(X(0.322), Y(0.305), X(0.42), Y(0.244), X(0.523), Y(0.241));
      mouth.bezierCurveTo(X(0.626), Y(0.244), X(0.716), Y(0.305), X(0.724), Y(0.4));
      mouth.lineTo(X(0.742), Y(0.745));
      mouth.closePath();
      const place = (x: Ctx) => {
        for (const n of [0, 1]) {
          x.save();
          x.translate(ox + n * 2 * pw, oy);
          x.scale(-1, 1);
          x.drawImage(im, 0, 0, pw, ph);
          x.restore();
        }
        x.drawImage(im, ox, oy, pw, ph);
        // bare stone where the photograph has a doormat, and a medallion on the crown of the arch
        x.globalCompositeOperation = "color";
        x.fillStyle = "#3a2a22";
        x.fillRect(0, Y(0.795), W, H);
        x.globalCompositeOperation = "multiply";
        x.fillStyle = vgrad(x, Y(0.79), Y(0.86), [[0, "#fff"], [1, "#6b5a50"]]);
        x.fillRect(0, Y(0.79), W, H);
        x.globalCompositeOperation = "source-over";
        const md = pw * 0.15;
        under(x, X(0.527), Y(0.178) + 6, md * 0.5, 0.8);
        x.drawImage(brooch(md), X(0.527) - md / 2, Y(0.178) - md / 2, md, md);
        x.globalCompositeOperation = "soft-light";
        x.globalAlpha = 0.62;
        x.fillStyle = vgrad(x, 0, H, [[0, stuff], [0.4, mix(stuff, warm, 0.45)], [1, stuff]]);
        x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = "multiply";
        x.globalAlpha = 1;
        const g = x.createRadialGradient(cx, H * 0.45, Math.min(W, H) * 0.24, cx, H * 0.47, Math.hypot(W, H) * 0.56);
        g.addColorStop(0, "#fff3df");
        g.addColorStop(0.42, "#c9a98c");
        g.addColorStop(1, mix(stuff, "#1a0d10", 0.5));
        x.fillStyle = g;
        x.fillRect(0, 0, W, H);
      };
      const k = scale * 1.25;
      const [wall, w] = canvas(W * k, H * k);
      w.scale(k, k);
      place(w);
      const left = X(0.303);
      const right = X(0.742);
      const mid = X(0.523);
      const top = Y(0.241);
      const dh = Y(0.745) - top;
      const leaf = (a: number, b: number) => {
        const [c, x] = canvas((b - a) * k, dh * k);
        x.scale(k, k);
        x.translate(-a, -top);
        x.clip(mouth);
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.drawImage(wall, -a * k, -top * k);
        return c;
      };
      const leaves = [leaf(left, mid), leaf(mid, right)];
      w.globalCompositeOperation = "destination-out";
      w.fill(mouth);
      const s = seal(230);
      const cy = H * 0.47;
      return {
        plate: { y: tall ? 0.845 : 0.87, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.7 },
        flood: (o) => 0.95 * (1 - span(o, 0.25, 0.85)),
        draw(ctx, open, t) {
          const turn = ease(span(open, 0.06, 0.66)) * 1.42;
          const walk = ease(span(open, 0.3, 1)) ** 1.4;
          ctx.save();
          ctx.globalAlpha *= 1 - span(open, 0.86, 1);
          ctx.translate(cx, cy);
          ctx.scale(1 + walk * 2.9, 1 + walk * 2.9);
          ctx.translate(-cx, -cy);
          swing(ctx, leaves[0], left, top, mid - left, dh, 1, turn, false);
          swing(ctx, leaves[1], right, top, right - mid, dh, -1, turn, false);
          ctx.drawImage(wall, 0, 0, W, H);
          // light through the parting, then falling on the arch
          const glowing = span(open, 0.03, 0.2) * (1 - span(open, 0.45, 0.8));
          if (glowing > 0) {
            ctx.save();
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha *= glowing * 0.85;
            const wide = lerp(26, (right - left) * 0.95, ease(span(open, 0.05, 0.5)));
            ctx.drawImage(sprite(warm), mid - wide, top - dh * 0.2, wide * 2, dh * 1.4);
            ctx.restore();
          }
          const off = span(open, 0, 0.15);
          if (off < 1) {
            const sy = Y(0.53);
            const q = 230 * (1 + off * 0.35);
            ctx.save();
            ctx.globalAlpha *= 1 - off;
            light(ctx, mid, sy, 250, warm, 0.33 + 0.13 * Math.sin(t * 1.8));
            under(ctx, mid, sy + 10, 105);
            ctx.drawImage(s, mid - q / 2, sy - q / 2, q, q);
            ctx.restore();
          }
          ctx.restore();
          ctx.save();
          ctx.globalAlpha *= 1 - span(open, 0.05, 0.4);
          foot(ctx, tall ? 0.7 : 0.68, 0.92);
          ctx.restore();
        },
      };
    }

    case "envelope": {
      const w = Math.min(W * 0.86, H * 0.8, 930);
      const h = w * 0.68;
      const lh = h * 1.28;
      const x0 = cx - w / 2;
      const y0 = H * (tall ? 0.45 : 0.42) - h / 2;
      const m = 50;
      const paper = mix(stuff, "#ffffff", luminance(stuff) < 0.02 ? 0.09 : 0.03);
      const sheet = (paint: (x: Ctx) => void, height = h): HTMLCanvasElement => {
        const [c, x] = canvas(px(w + m * 2), px(height + m * 2));
        x.scale(scale, scale);
        x.translate(m, m);
        paint(x);
        return c;
      };
      /** Cotton fibre showing through whatever is already painted inside the clip. */
      const tooth = (x: Ctx, a: number, height: number) => {
        if (!kit.tex.paper) return;
        x.globalCompositeOperation = "overlay";
        x.globalAlpha = a;
        for (let i = 0; i < w; i += 460) for (let j = 0; j < height; j += 460) x.drawImage(kit.tex.paper, i, j, 460, 460);
        x.globalAlpha = 1;
        x.globalCompositeOperation = "source-over";
      };
      const gilded = kit.tex.jaal && tinted(kit.tex.jaal, gold, px(w * 0.8), px(w * 0.8 * (16 / 9)), true);
      const back = sheet((x) => {
        x.shadowColor = "rgba(0,0,0,.75)";
        x.shadowBlur = 46 * scale;
        x.shadowOffsetY = 22 * scale;
        x.fillStyle = mix(paper, "#000000", 0.35);
        x.beginPath();
        x.roundRect(0, 0, w, h, 12);
        x.fill();
      });
      const flapShape = new Path2D();
      flapShape.moveTo(6, 0);
      flapShape.lineTo(w - 6, 0);
      flapShape.quadraticCurveTo(w, 4, w - 10, 14);
      flapShape.lineTo(w / 2 + 46, h * 0.6);
      flapShape.quadraticCurveTo(w / 2, h * 0.65, w / 2 - 46, h * 0.6);
      flapShape.lineTo(10, 14);
      flapShape.quadraticCurveTo(0, 4, 6, 0);
      const front = sheet((x) => {
        const fold = (pts: [number, number][], tone: string, from: [number, number], to: [number, number]) => {
          x.save();
          x.shadowColor = "rgba(0,0,0,.55)";
          x.shadowBlur = 16 * scale;
          x.beginPath();
          pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
          x.closePath();
          const g = x.createLinearGradient(...from, ...to);
          g.addColorStop(0, mix(tone, "#ffffff", 0.07));
          g.addColorStop(1, mix(tone, "#000000", 0.2));
          x.fillStyle = g;
          x.fill();
          x.restore();
        };
        const pocket = new Path2D();
        pocket.moveTo(0, 0);
        pocket.lineTo(w * 0.5, h * 0.5);
        pocket.lineTo(w, 0);
        pocket.lineTo(w, h - 12);
        pocket.quadraticCurveTo(w, h, w - 12, h);
        pocket.lineTo(12, h);
        pocket.quadraticCurveTo(0, h, 0, h - 12);
        pocket.closePath();
        x.clip(pocket);
        fold([[0, 0], [w * 0.53, h * 0.53], [0, h]], mix(paper, "#000000", 0.08), [0, 0], [w * 0.5, 0]);
        fold([[w, 0], [w * 0.47, h * 0.53], [w, h]], mix(paper, "#000000", 0.14), [w, 0], [w * 0.5, 0]);
        fold([[0, h + 4], [w * 0.46, h * 0.48], [w * 0.54, h * 0.48], [w, h + 4]], paper, [0, h * 0.45], [0, h]);
        tooth(x, 0.8, h);
      });
      const outside = sheet((x) => {
        x.save();
        x.shadowColor = "rgba(0,0,0,.6)";
        x.shadowBlur = 24 * scale;
        x.shadowOffsetY = 9 * scale;
        x.fillStyle = vgrad(x, 0, h * 0.64, [[0, mix(paper, "#ffffff", 0.03)], [1, mix(paper, "#ffffff", 0.13)]]);
        x.fill(flapShape);
        x.restore();
        x.clip(flapShape);
        tooth(x, 0.8, h * 0.66);
        x.strokeStyle = foil(x, gold, 0, 0, w, h * 0.6);
        x.lineWidth = 3;
        x.translate(w / 2, h * 0.27);
        x.scale(0.93, 0.9);
        x.translate(-w / 2, -h * 0.27);
        x.stroke(flapShape);
      });
      const inside = sheet((x) => {
        x.clip(flapShape);
        x.fillStyle = mix(p.paper, gold, 0.16);
        x.fillRect(0, 0, w, h);
        if (gilded) x.drawImage(gilded, w * 0.1, -w * 0.3, w * 0.8, w * 0.8 * (16 / 9));
        x.fillStyle = vgrad(x, 0, h * 0.62, [[0, "rgba(20,8,8,.5)"], [0.4, "rgba(20,8,8,0)"]]);
        x.fillRect(0, 0, w, h);
      });
      const letter = sheet((x) => {
        x.save();
        x.shadowColor = "rgba(0,0,0,.45)";
        x.shadowBlur = 20 * scale;
        x.fillStyle = p.paper;
        x.fillRect(26, 0, w - 52, lh);
        x.restore();
        x.beginPath();
        x.rect(26, 0, w - 52, lh);
        x.clip();
        tooth(x, 0.7, lh);
        x.strokeStyle = foil(x, gold, 0, 0, w, lh);
        for (const [i, l] of [[50, 4], [62, 1.5]]) {
          x.lineWidth = l;
          x.strokeRect(i, i - 26, w - i * 2, lh - (i - 26) * 2);
        }
        x.translate(w / 2, lh / 2);
        names(x, w * 0.68);
      }, lh);
      // gold wax when the coloured one would vanish into the envelope
      const s = seal(210, contrast(wax, paper) < 1.9 ? gold : wax);
      const bed = soften(hero.img, px(W) / 2, px(H) / 2, 16);
      return {
        plate: { y: tall ? 0.76 : 0.84, max: Math.min(W * 0.86, 1000), on: "dark", scale: tall ? 1 : 0.76 },
        flood: (o) => 0.4 * Math.sin(Math.PI * span(o, 0.5, 1)),
        draw(ctx, open, t) {
          ctx.save();
          ctx.globalAlpha *= 1 - span(open, 0.74, 1);
          ctx.drawImage(bed, -20, -20, W + 40, H + 40);
          ctx.fillStyle = alpha(mix(stuff, "#000000", 0.35), 0.62);
          ctx.fillRect(0, 0, W, H);
          light(ctx, cx, y0 - 20, Math.min(W, H) * 0.75, warm, 0.13);
          foot(ctx, 0.55, 0.7);
          ctx.restore();
          const flip = Math.cos(ease(span(open, 0.05, 0.36)) * Math.PI);
          const rise = ease(span(open, 0.32, 0.66));
          const near = ease(span(open, 0.6, 1));
          const drift = Math.sin(t * 1.1) * 5 * (1 - span(open, 0, 0.1));
          const drop = ease(span(open, 0.56, 0.86)) * H * 0.7;
          const flap = (c: HTMLCanvasElement) => {
            ctx.save();
            ctx.translate(x0 - m, y0);
            ctx.scale(1, flip);
            ctx.drawImage(c, 0, -m, w + m * 2, h + m * 2);
            ctx.restore();
          };
          ctx.save();
          ctx.translate(0, drift + drop);
          ctx.drawImage(back, x0 - m, y0 - m, w + m * 2, h + m * 2);
          if (flip < 0) flap(inside);
          ctx.restore();
          // the letter climbs out behind the pocket, then comes to meet you
          if (rise > 0) {
            const zoom = 1 + near * 0.75;
            const ly = lerp(y0 + 26 - rise * h * 0.86 + drift, H * 0.47 - lh / 2, near);
            ctx.save();
            ctx.globalAlpha *= 1 - span(open, 0.84, 1);
            if (near <= 0) {
              ctx.beginPath();
              ctx.rect(0, -10, W, y0 + h - 10 + drift + drop + 10);
              ctx.clip();
            }
            ctx.translate(cx, ly + lh / 2);
            ctx.scale(zoom, zoom);
            ctx.drawImage(letter, -w / 2 - m, -lh / 2 - m, w + m * 2, lh + m * 2);
            ctx.restore();
          }
          ctx.save();
          ctx.translate(0, drift + drop);
          ctx.globalAlpha *= 1 - span(open, 0.78, 0.95);
          ctx.drawImage(front, x0 - m, y0 - m, w + m * 2, h + m * 2);
          if (flip >= 0) {
            flap(outside);
            const sy = y0 + h * 0.6 * flip;
            light(ctx, cx, sy, 230, warm, (0.14 + 0.1 * Math.sin(t * 1.8)) * flip);
            ctx.translate(cx, sy);
            ctx.scale(1, Math.max(0.02, flip));
            under(ctx, 0, 12, 97, 0.55);
            ctx.drawImage(s, -105, -105, 210, 210);
          }
          ctx.restore();
        },
      };
    }

    case "curtain": {
      const base = mix(stuff, p.bloom[0], luminance(stuff) < 0.012 ? 0.35 : 0.12);
      const vw = Math.min(900, px(W / 2 + 40));
      const cloth = tinted(kit.tex.velvet, mix(base, "#ffffff", 0.07), vw, vw * (1600 / 900));
      const size = Math.min(W, H) * 0.46;
      const jewel = brooch(size);
      const jy = H * (tall ? 0.42 : 0.4);
      const half = W / 2 + 14;
      const side = (ctx: Ctx, s: 1 | -1, open: number, t: number) => {
        ctx.save();
        if (s < 0) {
          ctx.translate(W, 0);
          ctx.scale(-1, 1);
        }
        // fine rows while the cloth moves, so its edge stays a curve
        const rows = open > 0 ? Math.round(H / 7) : 40;
        const edge: [number, number][] = [];
        for (let i = 0; i < rows; i++) {
          const v = i / rows;
          // drawn back by a cord two thirds of the way down, so that part leads
          const lag = 0.3 * (Math.hypot(v - 0.62, 0.12) - 0.12);
          const e = ease(span(open, 0.12 + lag, 0.8 + lag));
          const tie = 0.3 - 0.17 * Math.exp(-(((v - 0.62) / 0.26) ** 2));
          const sway = Math.sin(t * 0.8 + v * 3.2) * 5 * v * (1 - e);
          const w = half * (lerp(1, tie, e) - 0.5 * span(open, 0.72, 1) ** 2) + sway;
          const y = v * H;
          edge.push([w, y]);
          if (w < 2) continue;
          const rh = H / rows + 0.8;
          ctx.drawImage(cloth, 0, v * cloth.height, cloth.width, cloth.height / rows, 0, y, w, rh);
        }
        // gold braid sewn along the edge
        ctx.lineJoin = "round";
        for (const [off, wide, tone] of [[-5, 21, mix(gold, "#1c0c02", 0.62)], [-7, 14, gold], [-9, 4, mix(gold, "#fff6dc", 0.65)]] as const) {
          ctx.beginPath();
          edge.forEach(([a, b], i) => (i ? ctx.lineTo(a + off, b) : ctx.moveTo(a + off, b - 4)));
          ctx.lineTo(edge[edge.length - 1][0] + off, H + 10);
          ctx.lineWidth = wide;
          ctx.strokeStyle = tone;
          ctx.stroke();
        }
        ctx.restore();
      };
      return {
        plate: { y: tall ? 0.735 : 0.76, max: Math.min(W * 0.84, 1050), on: "dark", scale: tall ? 1 : 0.85 },
        flood: (o) => 0.75 * (1 - span(o, 0.3, 0.9)),
        draw(ctx, open, t) {
          ctx.save();
          ctx.globalAlpha *= 1 - span(open, 0.93, 1);
          side(ctx, 1, open, t);
          side(ctx, -1, open, t);
          ctx.restore();
          const closed = 1 - span(open, 0.08, 0.4);
          if (closed > 0) {
            ctx.save();
            ctx.globalAlpha *= closed;
            const g = ctx.createRadialGradient(cx, jy, size * 0.4, cx, H * 0.5, Math.hypot(W, H) * 0.56);
            g.addColorStop(0, "rgba(0,0,0,0)");
            g.addColorStop(1, "rgba(0,0,0,.72)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
            foot(ctx, 0.5, 0.62);
            ctx.restore();
          }
          const off = ease(span(open, 0.02, 0.3));
          if (off < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - off;
            light(ctx, cx, jy, size * 1.1, warm, 0.16 + 0.07 * Math.sin(t * 1.8));
            under(ctx, cx, jy + 18, size * 0.5, 0.75);
            ctx.translate(cx, jy);
            ctx.scale(1 + off * 0.7, 1 + off * 0.7);
            ctx.save();
            ctx.rotate(off * 0.9);
            ctx.drawImage(jewel, -size / 2, -size / 2, size, size);
            ctx.restore();
            flash(ctx, size * 0.16, t, span(open, 0, 0.12) * 1.2);
            ctx.restore();
          }
        },
      };
    }

    case "ribbon": {
      // one gilded cover across both panels, cut down the middle
      const across = tall ? 1 : Math.max(2, Math.round(W / (H * 1.125)) * 2);
      const [cover, x] = canvas(px(W), px(H));
      x.scale(scale, scale);
      x.fillStyle = vgrad(x, 0, H, [[0, mix(stuff, "#ffffff", 0.07)], [0.5, stuff], [1, mix(stuff, "#000000", 0.3)]]);
      x.fillRect(0, 0, W, H);
      if (kit.tex.paper) {
        x.globalCompositeOperation = "overlay";
        x.globalAlpha = 0.8;
        for (let a = 0; a < W; a += 520) for (let b = 0; b < H; b += 520) x.drawImage(kit.tex.paper, a, b, 520, 520);
        x.globalAlpha = 1;
        x.globalCompositeOperation = "source-over";
      }
      if (kit.tex.jaal) {
        const pw = W / across;
        const g = tinted(kit.tex.jaal, gold, px(pw), px(H), true);
        x.save();
        x.shadowColor = "rgba(0,0,0,.6)";
        x.shadowBlur = 5 * scale;
        x.shadowOffsetY = 3 * scale;
        for (let i = 0; i < across; i++) x.drawImage(g, i * pw, 0, pw, H);
        x.restore();
      }
      const shade = x.createRadialGradient(cx, H * 0.4, 100, cx, H * 0.5, Math.hypot(W, H) * 0.58);
      shade.addColorStop(0, "rgba(255,240,210,.12)");
      shade.addColorStop(0.4, "rgba(0,0,0,.08)");
      shade.addColorStop(1, "rgba(0,0,0,.62)");
      x.fillStyle = shade;
      x.fillRect(0, 0, W, H);
      const panels = [0, 1].map((a) => {
        const [c, y] = canvas(cover.width / 2, cover.height);
        y.drawImage(cover, (-a * cover.width) / 2, 0);
        return c;
      });
      const satin = mix(p.bloom[0], p.deep, luminance(p.bloom[0]) > 0.55 ? 0.5 : 0.12);
      const bw = Math.min(W, H) * 0.13;
      const by = H * (tall ? 0.6 : 0.64);
      const [band, b] = canvas(px(W / 2), px(bw));
      b.translate(band.width, 0);
      b.rotate(Math.PI / 2);
      b.drawImage(tinted(kit.tex.satin, satin, px(bw), px(W / 2)), 0, 0);
      const size = Math.min(W, H) * 0.42;
      const jewel = brooch(size);
      return {
        plate: { y: tall ? 0.25 : 0.25, max: Math.min(W * 0.62, 760), on: "paper", scale: tall ? 0.86 : 0.72 },
        flood: (o) => 0.95 * (1 - span(o, 0.35, 0.92)),
        draw(ctx, open, t) {
          const turn = ease(span(open, 0.24, 0.92)) * 1.5;
          const loose = ease(span(open, 0.12, 0.42));
          ctx.save();
          ctx.globalAlpha *= 1 - span(open, 0.86, 1);
          swing(ctx, panels[0], 0, 0, W / 2, H, 1, turn, true);
          swing(ctx, panels[1], W, 0, W / 2, H, -1, turn, true);
          const edge = span(open, 0.2, 0.3) * (1 - span(open, 0.5, 0.8));
          if (edge > 0) {
            ctx.globalCompositeOperation = "lighter";
            ctx.globalAlpha *= edge * 0.8;
            const wide = 30 + turn * W * 0.42;
            ctx.drawImage(sprite(warm), cx - wide, -H * 0.2, wide * 2, H * 1.4);
          }
          ctx.restore();
          if (loose < 1) {
            for (const s of [-1, 1]) {
              ctx.save();
              ctx.translate(cx + s * loose * (W / 2 + 60), by + loose * loose * 90);
              ctx.rotate(s * loose * 0.12);
              ctx.scale(s, 1);
              ctx.fillStyle = vgrad(ctx, bw / 2 - 4, bw / 2 + 26, [[0, "rgba(0,0,0,.45)"], [1, "rgba(0,0,0,0)"]]);
              ctx.fillRect(0, bw / 2 - 4, W / 2 + 40, 30);
              ctx.drawImage(band, 0, -bw / 2, W / 2 + 30, bw);
              ctx.restore();
            }
          }
          const off = ease(span(open, 0.1, 0.36));
          if (off < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - off;
            light(ctx, cx, by, size, warm, 0.14 + 0.07 * Math.sin(t * 1.8));
            under(ctx, cx, by + 18, size * 0.5, 0.75);
            ctx.translate(cx, by);
            ctx.scale(1 + off * 0.6, 1 + off * 0.6);
            ctx.save();
            ctx.rotate(ease(span(open, 0, 0.2)) * 1.6);
            ctx.drawImage(jewel, -size / 2, -size / 2, size, size);
            ctx.restore();
            flash(ctx, size * 0.16, t, span(open, 0, 0.12) * 1.2);
            ctx.restore();
          }
        },
      };
    }

    case "bloom": {
      const [bud, flower] = [kit.photos.lotusbud, kit.photos.lotus];
      if (!bud || !flower) break;
      const small = bud.naturalWidth < 1300;
      const tone = [p.bloom[0], p.leaf, p.deep] as [string, string, string];
      const a = buildPlate(shotOf("lotusbud"), bud, st, { sky: tone, strength: 0.22 }, small);
      const b = buildPlate(shotOf("lotus"), flower, st, { sky: tone, strength: 0.18 }, small);
      const y = H * 0.48;
      const [mask, mx] = canvas(px(W) / 2, px(H) / 2);
      const [mw, mh] = [mask.width, mask.height];
      return {
        plate: { y: tall ? 0.8 : 0.84, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.76 },
        flood: (o) => 0.8 * span(o, 0.4, 0.55) * (1 - span(o, 0.6, 1)),
        draw(ctx, open, t) {
          const wake = ease(span(open, 0, 0.42));
          const r = ease(span(open, 0.5, 1)) * Math.hypot(W, H) * 0.66;
          const z = 1 + 0.012 * Math.sin(t * 1.2) + wake * 0.42;
          iris(ctx, st, cx, y, r, mix(p.bloom[0], "#fff0d8", 0.7), () => {
            ctx.save();
            ctx.translate(cx, y);
            ctx.scale(z, z);
            ctx.translate(-cx, -y);
            a.draw(ctx, 0, 0);
            ctx.restore();
            if (wake > 0) {
              // the open flower spreads out of the bud through a soft-edged mask
              mx.globalCompositeOperation = "source-over";
              mx.clearRect(0, 0, mw, mh);
              const g = mx.createRadialGradient(mw / 2, mh * 0.48, 0, mw / 2, mh * 0.48, Math.max(4, wake * Math.hypot(mw, mh) * 0.85));
              g.addColorStop(0, "#000");
              g.addColorStop(0.55, "#000");
              g.addColorStop(1, "rgba(0,0,0,0)");
              mx.fillStyle = g;
              mx.fillRect(0, 0, mw, mh);
              mx.globalCompositeOperation = "source-in";
              const k = lerp(1.5, 1.03, easeOut(span(open, 0.02, 0.6)));
              mx.drawImage(b.img, mw / 2 - (mw * k) / 2, mh * 0.48 * (1 - k), mw * k, mh * k);
              ctx.drawImage(mask, 0, 0, W, H);
            }
            ctx.fillStyle = vgrad(ctx, 0, H, [[0, "rgba(4,10,8,.5)"], [0.3, "rgba(4,10,8,0)"]]);
            ctx.fillRect(0, 0, W, H);
            ctx.save();
            ctx.globalAlpha *= 1 - span(open, 0, 0.3);
            foot(ctx, 0.6, 0.86);
            ctx.restore();
            light(ctx, cx, y - 20, 420, mix(p.bloom[0], "#ffffff", 0.6), 0.12 + 0.08 * Math.sin(t * 1.8) + 0.65 * Math.sin(Math.PI * span(open, 0.06, 0.66)));
          });
        },
      };
    }

    case "flame": {
      const im = kit.photos.diyaflame;
      if (!im) break;
      const small = im.naturalWidth < 1300;
      const shot = shotOf("diyaflame");
      const lamp = buildPlate(shot, im, st, { sky: [stuff, mix(stuff, "#ff8a2a", 0.4), "#ff8a2a"], strength: 0.3 }, small);
      const [fx, fy] = lamp.at(small ? shot.sx : shot.fx, 0.53);
      return {
        plate: { y: tall ? 0.8 : 0.84, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.76 },
        flood: (o) => 0.8 * span(o, 0.3, 0.5) * (1 - span(o, 0.6, 1)),
        draw(ctx, open, t) {
          const lit = ease(span(open, 0, 0.36));
          const flicker = 0.5 + 0.22 * Math.sin(t * 9.1) + 0.16 * Math.sin(t * 13.7 + 1) + 0.12 * Math.sin(t * 4.3);
          const r = ease(span(open, 0.42, 1)) * Math.hypot(W, H) * 0.72;
          iris(ctx, st, fx, fy, r, "#ffb45a", () => {
            const z = 1 + lit * 0.14;
            ctx.save();
            ctx.translate(fx, fy);
            ctx.scale(z, z);
            ctx.translate(-fx, -fy);
            lamp.draw(ctx, 0.2, 0);
            ctx.restore();
            // darkness everywhere the little flame cannot reach
            const reach = Math.min(W, H) * (0.5 + flicker * 0.05 + lit * 1.1);
            const dark = mix(stuff, "#050104", 0.72);
            const g = ctx.createRadialGradient(fx, fy, reach * 0.12, fx, fy, reach);
            g.addColorStop(0, alpha(dark, 0));
            g.addColorStop(0.5, alpha(dark, 0.55 * (1 - lit * 0.7)));
            g.addColorStop(1, alpha(dark, 0.93 * (1 - lit * 0.75)));
            ctx.fillStyle = g;
            ctx.fillRect(-10, -10, W + 20, H + 20);
            light(ctx, fx, fy, 210 + flicker * 40, "#ffb04a", 0.4 + flicker * 0.3);
            light(ctx, fx, fy, 620 + lit * 700, "#ff8a2a", 0.12 + flicker * 0.08 + lit * 0.5);
          });
        },
      };
    }
  }

  // a missing picture must never leave a card that can't be opened
  return {
    plate: { y: 0.5, max: W * 0.84, on: "dark" },
    flood: () => 0,
    draw(ctx, open) {
      ctx.save();
      ctx.globalAlpha *= 1 - ease(open);
      ctx.fillStyle = stuff;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    },
  };
}
