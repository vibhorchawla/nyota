import { alpha, luminance, mix, type Card } from "../card";
import { shotOf } from "../photos";
import type { Kit, OpenerStage } from "./openers";
import { canvas, clamp, ease, easeOut, foil, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { buildPlate, soften, type Picture, type Plate, type Stage } from "./photo";

/** What every opening is built with: the card's colours as materials, and a few shared strokes. */
export type Tools = {
  cx: number; tall: boolean; warm: string; gold: string; stuff: string;
  px: (u: number) => number;
  seal: (size: number, color?: string) => HTMLCanvasElement;
  foot: (ctx: Ctx, from: number, a?: number) => void;
  names: (ctx: Ctx, max: number) => void;
  tinted: (tex: Picture | undefined | null, fill: string, w: number, h: number, outline?: boolean) => HTMLCanvasElement;
  iris: (ctx: Ctx, st: Stage, x: number, y: number, r: number, glow: string, outside: () => void) => void;
  under: (ctx: Ctx, x: number, y: number, r: number, a?: number) => void;
};

/** Paper on two gilt rods, tied and sealed; it unrolls from the middle. */
export function scroll(card: Card, st: Stage, kit: Kit, hero: Plate, k: Tools): OpenerStage {
  const { W, H, scale } = st;
  const { cx, tall, gold, stuff, px } = k;
  const p = card.palette;
  const w = Math.min(W * 0.76, H * 0.78, 900);
  const cy = H * (tall ? 0.43 : 0.42);
  const full = H * 1.16;
  const [sheet, x] = canvas(px(w), px(full));
  x.scale(scale, scale);
  const g = x.createLinearGradient(0, 0, w, 0);
  for (const [o, c] of [[0, mix(p.paper, "#8a5a2a", 0.4)], [0.07, mix(p.paper, "#b98a4a", 0.12)], [0.5, p.paper], [0.93, mix(p.paper, "#b98a4a", 0.14)], [1, mix(p.paper, "#8a5a2a", 0.45)]] as const) g.addColorStop(o, c);
  x.fillStyle = g;
  x.fillRect(0, 0, w, full);
  if (kit.tex.paper) {
    x.globalCompositeOperation = "overlay";
    for (let a = 0; a < w; a += 520) for (let b = 0; b < full; b += 520) x.drawImage(kit.tex.paper, a, b, 520, 520);
    x.globalCompositeOperation = "source-over";
  }
  if (kit.tex.jaal) {
    // the lattice runs down both margins, as on an illuminated farmaan
    const lace = k.tinted(kit.tex.jaal, gold, px(w), px(w * (16 / 9)), true);
    for (const [a, b] of [[0, w * 0.125], [w * 0.875, w * 0.125]]) {
      x.save();
      x.beginPath();
      x.rect(a, 0, b, full);
      x.clip();
      for (let y = 0; y < full; y += w * (16 / 9)) x.drawImage(lace, 0, y, w, w * (16 / 9));
      x.restore();
    }
  }
  x.strokeStyle = foil(x, gold, 0, 0, w, full);
  for (const [i, l] of [[w * 0.135, 4], [w * 0.15, 1.6]]) {
    x.lineWidth = l;
    x.strokeRect(i, -20, w - i * 2, full + 40);
  }
  x.save();
  x.translate(w / 2, full / 2);
  k.names(x, w * 0.6);
  x.restore();

  const roll = (r: number) => {
    const m = 120;
    const [c, y] = canvas(px(w + m * 2), px(r * 2 + 8));
    y.scale(scale, scale);
    y.translate(m, 4);
    const metal = (a: number, b: number) => vgrad(y, a, b, [[0, mix(gold, "#2a1204", 0.45)], [0.24, mix(gold, "#fff8dc", 0.72)], [0.45, gold], [0.8, mix(gold, "#2a1204", 0.55)], [1, mix(gold, "#fff0c0", 0.18)]]);
    // turned finials: a neck, a bead and a bulb at each end
    for (const s of [0, 1]) {
      y.save();
      if (s) {
        y.translate(w, 0);
        y.scale(-1, 1);
      }
      y.fillStyle = metal(r * 0.62, r * 1.38);
      y.fillRect(-46, r * 0.62, 50, r * 0.76);
      y.fillStyle = metal(r * 0.36, r * 1.64);
      y.beginPath();
      y.ellipse(-20, r, 11, r * 0.66, 0, 0, TAU);
      y.fill();
      y.fillStyle = metal(r * 0.3, r * 1.7);
      y.beginPath();
      y.moveTo(-44, r * 0.6);
      y.bezierCurveTo(-60, r * 0.14, -92, r * 0.3, -112, r);
      y.bezierCurveTo(-92, r * 1.7, -60, r * 1.86, -44, r * 1.4);
      y.closePath();
      y.fill();
      y.restore();
    }
    y.fillStyle = vgrad(y, 0, r * 2, [[0, mix(p.paper, "#3a2208", 0.5)], [0.2, mix(p.paper, "#c79a5a", 0.12)], [0.36, mix(p.paper, "#ffffff", 0.45)], [0.62, mix(p.paper, "#9a6a34", 0.3)], [1, mix(p.paper, "#241004", 0.78)]]);
    y.fillRect(0, 0, w, r * 2);
    y.fillStyle = "rgba(60,30,8,.28)";
    for (const e of [0.55, 0.72, 0.88]) y.fillRect(0, r * 2 * e, w, 1.4);
    return { c, m, r };
  };
  const rod = roll(68);
  const put = (ctx: Ctx, y: number) => {
    ctx.save();
    ctx.globalAlpha *= 0.55;
    ctx.fillStyle = vgrad(ctx, y + rod.r * 0.6, y + rod.r * 1.9, [[0, "rgba(0,0,0,1)"], [1, "rgba(0,0,0,0)"]]);
    ctx.fillRect(cx - w / 2, y, w, rod.r * 1.9);
    ctx.restore();
    ctx.drawImage(rod.c, cx - w / 2 - rod.m, y - rod.r - 4, w + rod.m * 2, rod.r * 2 + 8);
  };
  const satin = mix(p.bloom[0], p.deep, luminance(p.bloom[0]) > 0.55 ? 0.5 : 0.12);
  const tie = k.tinted(kit.tex.satin, satin, px(58), px(300));
  const stamp = k.seal(200);
  const bed = soften(hero.img, px(W) / 2, px(H) / 2, 16);
  return {
    plate: { y: tall ? 0.73 : 0.8, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.8 },
    flood: (o) => 0.5 * Math.sin(Math.PI * span(o, 0.6, 1)),
    draw(ctx, open, t) {
      const gone = span(open, 0.68, 1);
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0.6, 0.85);
      ctx.drawImage(bed, -20, -20, W + 40, H + 40);
      ctx.fillStyle = alpha(mix(stuff, "#000000", 0.4), 0.7);
      ctx.fillRect(0, 0, W, H);
      light(ctx, cx, cy - 60, Math.min(W, H) * 0.8, k.warm, 0.16);
      k.foot(ctx, 0.55, 0.7);
      ctx.restore();
      const bob = Math.sin(t * 1.1) * 5 * (1 - span(open, 0, 0.1));
      const out = ease(span(open, 0.16, 0.66));
      const gap = lerp(58, full * 0.56, out);
      const mid = lerp(cy, H / 2, out) + bob;
      ctx.save();
      ctx.globalAlpha *= 1 - ease(gone);
      ctx.translate(cx, mid);
      ctx.scale(1 + ease(gone) * 0.5, 1 + ease(gone) * 0.5);
      ctx.translate(-cx, -mid);
      if (out > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, mid - gap, W, gap * 2);
        ctx.clip();
        ctx.drawImage(sheet, cx - w / 2, mid - full / 2, w, full);
        for (const s of [-1, 1]) {
          ctx.fillStyle = vgrad(ctx, mid + s * gap, mid + s * (gap - 190), [[0, "rgba(40,18,4,.6)"], [1, "rgba(40,18,4,0)"]]);
          ctx.fillRect(cx - w / 2, s > 0 ? mid + gap - 190 : mid - gap, w, 190);
        }
        ctx.restore();
      }
      put(ctx, mid + gap);
      put(ctx, mid - gap);
      ctx.restore();
      const off = span(open, 0, 0.17);
      if (off < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - off;
        ctx.translate(cx, cy + bob + off * 40);
        ctx.drawImage(tie, -29, -132, 58, 264);
        light(ctx, 0, 0, 230, k.warm, 0.16 + 0.1 * Math.sin(t * 1.8));
        k.under(ctx, 0, 12, 92, 0.6);
        ctx.scale(1 + off * 0.3, 1 + off * 0.3);
        ctx.drawImage(stamp, -100, -100, 200, 200);
        ctx.restore();
      }
    },
  };
}

/** A window the rain has fogged. A hand wipes it, and there is the view. */
export function mist(card: Card, st: Stage, kit: Kit, hero: Plate, k: Tools): OpenerStage {
  const { W, H } = st;
  const q = Math.min(st.scale, 1);
  const [fog, x] = canvas(W * q, H * q);
  x.drawImage(soften(hero.img, fog.width, fog.height, 16), 0, 0);
  x.fillStyle = alpha(mix(k.stuff, "#dfe8f0", 0.42), 0.42);
  x.fillRect(0, 0, fog.width, fog.height);
  if (kit.tex.drops) {
    const s = 760 * q;
    const wet = k.tinted(kit.tex.drops, mix(card.palette.sky[1], "#aebccb", 0.6), s, s, true);
    x.globalAlpha = 0.85;
    for (let a = 0; a < fog.width; a += s) for (let b = 0; b < fog.height; b += s) x.drawImage(wet, a, b, s, s);
    x.globalAlpha = 1;
  }
  const [work, y] = canvas(fog.width, fog.height);
  // one long unhurried wipe, side to side and down
  const path: [number, number][] = [];
  const turns = Math.ceil(H / 330);
  for (let i = 0; i <= turns * 24; i++) {
    const v = i / (turns * 24);
    path.push([W * (0.5 - 0.62 * Math.cos(v * turns * Math.PI)), H * (-0.02 + v * 1.04) + Math.sin(v * 40) * 12]);
  }
  const wipe = (o: number) => {
    y.globalCompositeOperation = "source-over";
    y.clearRect(0, 0, work.width, work.height);
    y.drawImage(fog, 0, 0);
    y.globalCompositeOperation = "destination-out";
    y.lineCap = y.lineJoin = "round";
    const n = Math.floor(o * (path.length - 1));
    if (n < 1) return;
    for (const [wide, a] of [[430, 0.25], [390, 0.5], [340, 1]] as const) {
      y.globalAlpha = a;
      y.lineWidth = wide * q;
      y.beginPath();
      for (let i = 0; i <= n; i++) y.lineTo(path[i][0] * q, path[i][1] * q);
      y.stroke();
    }
    y.globalAlpha = 1;
  };
  return {
    plate: { y: k.tall ? 0.5 : 0.46, max: Math.min(W * 0.84, 1000), on: "dark" },
    flood: () => 0,
    draw(ctx, open, t) {
      const o = ease(span(open, 0.02, 0.72));
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0.66, 1);
      if (open > 0) {
        wipe(o);
        ctx.drawImage(work, 0, 0, W, H);
      } else ctx.drawImage(fog, 0, 0, W, H);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0, 0.3);
      const g = ctx.createRadialGradient(W / 2, H * 0.48, 60, W / 2, H * 0.48, Math.max(W, H) * 0.62);
      g.addColorStop(0, alpha(k.stuff, 0.6));
      g.addColorStop(0.45, alpha(k.stuff, 0.3));
      g.addColorStop(1, alpha(k.stuff, 0.06));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      k.foot(ctx, 0.74, 0.7);
      light(ctx, W * (0.3 + 0.06 * Math.sin(t * 0.4)), H * 0.12, W * 0.7, k.warm, 0.14);
      ctx.restore();
    },
  };
}

/** A real sparkler in the dark; its sparks are streaks with the length a shutter would give them. */
export function sparkler(card: Card, st: Stage, kit: Kit, k: Tools): OpenerStage | null {
  const { W, H } = st;
  const id = kit.photos.sparkler ? "sparkler" : "candlesparks";
  const im = kit.photos[id];
  if (!im) return null;
  const small = im.naturalWidth < 1100;
  const shot = shotOf(id);
  const pic = buildPlate(shot, im, st, null, small);
  const [fx, fy] = pic.at(small ? shot.sx : id === "sparkler" ? 0.51 : 0.52, id === "sparkler" ? 0.29 : 0.52);
  const r = rngFrom(11);
  const sparks = Array.from({ length: 260 }, () => ({ a: r() * TAU, v: 0.35 + r() ** 1.6 * 1.25, f: r(), l: 0.42 + r() * 0.6, fork: r() < 0.3, w: 0.7 + r() * 1.6 }));
  const reach = Math.hypot(W, H);
  return {
    plate: { y: k.tall ? 0.79 : 0.82, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.76 },
    flood: (o) => 0.95 * span(o, 0.36, 0.52) * (1 - span(o, 0.56, 1)),
    draw(ctx, open, t) {
      const more = ease(span(open, 0, 0.45));
      k.iris(ctx, st, fx, fy, ease(span(open, 0.46, 1)) * reach * 0.8, "#ffd9a0", () => {
        const z = 1 + more * 0.22;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(z, z);
        ctx.translate(-fx, -fy);
        pic.draw(ctx, 0.2, 0);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= 1 - span(open, 0, 0.3);
        k.foot(ctx, 0.56, 0.85);
        ctx.restore();
        const flick = 0.75 + 0.25 * Math.sin(t * 31) * Math.sin(t * 17.3);
        light(ctx, fx, fy, 430 + more * 900, "#ff9d4a", (0.32 + more * 0.5) * flick);
        light(ctx, fx, fy, 120 + more * 240, "#fff3da", 0.85 * flick);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.lineCap = "round";
        const base = ctx.globalAlpha;
        const count = Math.round(lerp(74, sparks.length, more));
        const far = lerp(250, reach * 0.62, more);
        for (let i = 0; i < count; i++) {
          const s = sparks[i];
          const age = (t / s.l + s.f) % 1;
          const turn = s.a + Math.floor(t / s.l + s.f) * 2.4;
          const d1 = easeOut(age * 0.8) * s.v * far;
          const d0 = Math.max(0, d1 - far * 0.13 * (1 - age));
          const drop = age * age * 70 * (1 + more * 2);
          const [c, n] = [Math.cos(turn), Math.sin(turn)];
          const [ex, ey] = [fx + c * d1, fy + n * d1 + drop];
          ctx.globalAlpha = base * (1 - age) ** 1.3;
          ctx.strokeStyle = age < 0.35 ? "#fff6e2" : age < 0.7 ? "#ffd28a" : "#ff9a4a";
          ctx.lineWidth = s.w * (1 + more);
          ctx.beginPath();
          ctx.moveTo(fx + c * d0, fy + n * d0 + drop * 0.8);
          ctx.lineTo(ex, ey);
          if (s.fork && age > 0.4) for (let b = 0; b < 7; b++) {
            // a spark that bursts again throws its own little star
            const l = (7 + ((b * 5) % 4) * 4) * (1 + more);
            ctx.moveTo(ex + Math.cos(turn + b * 0.9) * l * 0.3, ey + Math.sin(turn + b * 0.9) * l * 0.3);
            ctx.lineTo(ex + Math.cos(turn + b * 0.9) * l, ey + Math.sin(turn + b * 0.9) * l);
          }
          ctx.stroke();
        }
        ctx.restore();
      });
    },
  };
}

/** Gulaal hanging thick in the air, then thrown. */
export function powder(card: Card, st: Stage, kit: Kit, k: Tools): OpenerStage {
  const { W, H } = st;
  const p = card.palette;
  const colours = [p.bloom[0], p.bloom[1], p.bloom[2], mix(p.bloom[0], p.bloom[2], 0.5), p.leaf];
  const S = k.px(520);
  const imgs = colours.flatMap((c, i) => {
    const tex = kit.tex[i % 2 ? "powder1" : "powder2"];
    return tex ? [k.tinted(tex, c, S, S, true)] : [];
  });
  const r = rngFrom(card.seed ?? 5);
  const cols = Math.ceil(W / 250) + 1;
  const rows = Math.ceil(H / 250) + 1;
  const puffs = imgs.length ? Array.from({ length: cols * rows * 2 }, (_, i) => {
    const x = ((i % cols) + r() * 0.9) * (W / (cols - 1));
    const y = ((Math.floor(i / cols) % rows) + r() * 0.9) * (H / (rows - 1));
    return { x, y, s: 330 + r() * 250, d: Math.hypot((x - W / 2) / W, (y - H / 2) / H), spin: (r() - 0.5) * 0.14, f: r() * TAU, img: imgs[Math.floor(r() * imgs.length)] };
  }) : [];
  return {
    plate: { y: k.tall ? 0.5 : 0.48, max: Math.min(W * 0.72, 900), on: "paper" },
    flood: (o) => 0.5 * (1 - span(o, 0.2, 0.7)),
    draw(ctx, open, t) {
      const base = 1 - span(open, 0.06, 0.34);
      if (base > 0) {
        ctx.save();
        ctx.globalAlpha *= base;
        ctx.fillStyle = vgrad(ctx, 0, H, [[0, mix(p.bloom[0], "#200414", 0.25)], [0.5, mix(p.bloom[2], "#401000", 0.2)], [1, mix(p.bloom[1], "#001420", 0.3)]]);
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      const a0 = ctx.globalAlpha;
      for (const q of puffs) {
        const o = span(open, q.d * 0.34, 0.62 + q.d * 0.5);
        if (o >= 1) continue;
        const e = easeOut(o * 0.8);
        const size = q.s * (1 + e * 1.5) * (1 + 0.03 * Math.sin(t * 0.7 + q.f));
        ctx.save();
        ctx.globalAlpha = a0 * (1 - o) ** 1.3;
        ctx.translate(W / 2 + (q.x - W / 2) * (1 + e * 1.1) + Math.sin(t * 0.35 + q.f) * 14, H / 2 + (q.y - H / 2) * (1 + e * 0.9) - e * 130 + o * o * 220);
        ctx.rotate(q.f + t * q.spin * 0.4 + e * q.spin * 6);
        ctx.drawImage(q.img, -size, -size, size * 2, size * 2);
        ctx.restore();
      }
    },
  };
}

/** A wall of balloons that lets go. */
export function balloons(card: Card, st: Stage, kit: Kit, k: Tools): OpenerStage {
  const { W, H } = st;
  const p = card.palette;
  const tones = [p.bloom[0], p.bloom[1], p.bloom[2], mix(p.foil, "#ffffff", 0.1), mix(p.bloom[0], "#ffffff", 0.45), mix(p.bloom[1], p.deep, 0.25)];
  const bw = 330;
  const bh = bw * (760 / 600);
  const skins = tones.map((c) => k.tinted(kit.tex.balloon, luminance(c) > 0.85 ? mix(c, "#d8cfc8", 0.55) : c, k.px(bw), k.px(bh), true));
  const r = rngFrom(card.seed ?? 3);
  const cols = Math.max(4, Math.round(W / 235));
  const rows = Math.ceil(H / 225) + 1;
  const list = Array.from({ length: cols * rows }, (_, i) => {
    const row = Math.floor(i / cols);
    return { x: ((i % cols) + 0.5 + (row % 2 ? 0.25 : -0.25) + (r() - 0.5) * 0.3) * (W / cols), y: H - row * 225 + (r() - 0.5) * 60, s: 0.88 + r() * 0.36, c: Math.floor(r() * tones.length), f: r() * TAU, go: r(), lean: (r() - 0.5) * 0.24 };
  });
  return {
    plate: { y: 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.35 * (1 - span(o, 0.2, 0.9)),
    draw(ctx, open, t) {
      const back = 1 - span(open, 0.12, 0.5);
      if (back > 0) {
        ctx.save();
        ctx.globalAlpha *= back;
        ctx.fillStyle = vgrad(ctx, 0, H, [[0, mix(p.bloom[0], "#000000", 0.45)], [1, mix(p.deep, "#000000", 0.4)]]);
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      for (const b of list) {
        // the top row leaves first, so nothing passes through its neighbour
        const at = (b.y / H) * 0.3 + b.go * 0.12;
        const o = span(open, at, at + 0.62);
        const y = b.y - o * o * (H + 900) + Math.sin(t * 0.9 + b.f) * 7;
        if (y < -bh) continue;
        ctx.save();
        ctx.translate(b.x + Math.sin(t * 0.6 + b.f) * 5 + Math.sin(o * 5 + b.f) * 60 * o, y);
        ctx.rotate(b.lean + Math.sin(t * 0.7 + b.f) * 0.03 + Math.sin(o * 7 + b.f) * 0.08 * Math.min(1, o * 4));
        ctx.scale(b.s, b.s);
        if (o > 0) {
          ctx.strokeStyle = "rgba(255,255,255,.55)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, bh * 0.42);
          ctx.bezierCurveTo(26, bh * 0.75, -30, bh * 1.05, 10, bh * 1.45);
          ctx.stroke();
        } else k.under(ctx, 10, 34, bw * 0.46, 0.42);
        ctx.drawImage(skins[b.c], -bw / 2, -bh / 2, bw, bh);
        ctx.restore();
      }
    },
  };
}

/** Nine steel blades inside a lens. */
export function shutter(card: Card, st: Stage, k: Tools): OpenerStage {
  const { W, H } = st;
  const N = 9;
  const R = Math.min(W * 0.4, H * 0.3);
  const cy = H * (k.tall ? 0.42 : 0.4);
  const body = mix("#101114", k.stuff, 0.35);
  // the barrel is drawn once: turned rings, a knurled grip and a hairline of the card's metal
  const B = R * 1.72;
  const [barrel, x] = canvas(k.px(B * 2), k.px(B * 2));
  x.scale(barrel.width / (B * 2), barrel.width / (B * 2));
  x.translate(B, B);
  const ring = (a: number, b: number, lo: string, hi: string) => {
    const g = x.createConicGradient(-2.2, 0, 0);
    for (const [o, c] of [[0, hi], [0.14, lo], [0.36, mix(lo, hi, 0.35)], [0.5, mix(lo, hi, 0.75)], [0.64, lo], [0.86, mix(lo, hi, 0.25)], [1, hi]] as const) g.addColorStop(o, c);
    x.fillStyle = g;
    x.beginPath();
    x.arc(0, 0, a, 0, TAU);
    x.arc(0, 0, b, 0, TAU, true);
    x.fill("evenodd");
  };
  x.save();
  x.shadowColor = "#000";
  x.shadowBlur = 70 * st.scale;
  x.fillStyle = "#050507";
  x.beginPath();
  x.arc(0, 0, R * 1.52, 0, TAU);
  x.fill();
  x.restore();
  ring(R * 1.52, R * 1.3, "#0b0c0f", "#4a4d55");
  for (let i = 0; i < 150; i++) {
    x.save();
    x.rotate((i / 150) * TAU);
    x.fillStyle = "rgba(0,0,0,.6)";
    x.fillRect(R * 1.335, -R * 0.009, R * 0.15, R * 0.018);
    x.restore();
  }
  ring(R * 1.3, R * 1.18, "#17181c", "#8b8f98");
  ring(R * 1.19, R * 1.17, mix(k.gold, "#2a1204", 0.4), mix(k.gold, "#ffffff", 0.6));
  ring(R * 1.17, R, "#050506", "#34363c");
  for (const a of [1.13, 1.09, 1.045]) {
    x.lineWidth = R * 0.006;
    x.strokeStyle = "rgba(160,170,185,.28)";
    x.beginPath();
    x.arc(0, 0, R * a, 0, TAU);
    x.stroke();
  }
  x.globalCompositeOperation = "destination-out";
  x.beginPath();
  x.arc(0, 0, R * 0.998, 0, TAU);
  x.fill();
  const zoom = Math.hypot(W, H) / R;
  return {
    plate: { y: k.tall ? 0.79 : 0.84, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.76 },
    flood: (o) => 0.5 * (1 - span(o, 0.3, 0.8)),
    draw(ctx, open, t) {
      const o = ease(span(open, 0.03, 0.55));
      const z = 1 + ease(span(open, 0.34, 1)) * zoom;
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0.9, 1);
      ctx.translate(W / 2, lerp(cy, H / 2, ease(span(open, 0.34, 0.9))));
      ctx.scale(z, z);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.rect(-W * 2, -H * 2, W * 4, H * 4);
      ctx.arc(0, 0, R * 1.4, 0, TAU, true);
      ctx.fill("evenodd");
      // blades: each lies over the next, hinged at the rim
      const a = o * R * 1.12;
      const rot = -0.4 + o * 1.15;
      if (a < R * 1.1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, R * 1.01, 0, TAU);
        ctx.clip();
        for (let i = 0; i < N; i++) {
          const dir = (j: number) => rot + ((j + 0.5) / N) * TAU + Math.PI / 2;
          const px = Math.cos(rot + ((i + 1) / N) * TAU) * a;
          const py = Math.sin(rot + ((i + 1) / N) * TAU) * a;
          const [d0, d1] = [dir(i), dir(i + 1)];
          const m = (d0 + d1) / 2;
          const far = R * 2.4;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(d0) * far, py + Math.sin(d0) * far);
          ctx.lineTo(px + Math.cos(m) * far * 1.2, py + Math.sin(m) * far * 1.2);
          ctx.lineTo(px + Math.cos(d1) * far, py + Math.sin(d1) * far);
          ctx.closePath();
          const shine = 0.5 + 0.5 * Math.cos(m * 2 + 0.9 + Math.sin(t * 0.5) * 0.25);
          const g = ctx.createLinearGradient(px + Math.cos(d0) * R * 0.5, py + Math.sin(d0) * R * 0.5, px + Math.cos(d1) * R * 0.5, py + Math.sin(d1) * R * 0.5);
          g.addColorStop(0, mix("#0c0d10", "#8f949e", shine * 0.5));
          g.addColorStop(0.55, mix("#15161a", "#a9afba", shine * 0.62));
          g.addColorStop(1, mix("#08080a", "#6c717b", shine * 0.42));
          ctx.fillStyle = g;
          ctx.fill();
          ctx.strokeStyle = "rgba(0,0,0,.75)";
          ctx.lineWidth = R * 0.013;
          ctx.stroke();
          ctx.strokeStyle = "rgba(225,232,245,.35)";
          ctx.lineWidth = R * 0.004;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(d1) * far, py + Math.sin(d1) * far);
          ctx.stroke();
        }
        ctx.restore();
      }
      // the front element: coated glass picks up the room in violet and amber
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const base = ctx.globalAlpha;
      const drift = Math.sin(t * 0.5) * R * 0.03;
      for (const [gx, gy, s, c, al] of [[-0.42, -0.46, 0.5, "#8a78ff", 0.34], [0.4, 0.5, 0.42, "#ffb066", 0.22], [-0.3, -0.34, 0.16, "#ffffff", 0.4]] as const) {
        ctx.globalAlpha = base * al * (1 - o * 0.7);
        ctx.drawImage(sprite(c), gx * R - s * R + drift, gy * R - s * R * 0.7, s * R * 2, s * R * 1.4);
      }
      ctx.restore();
      ctx.drawImage(barrel, -B, -B, B * 2, B * 2);
      ctx.restore();
    },
  };
}

/** Still, dark water. A touch sends out rings and the picture comes up through them. */
export function ripple(card: Card, st: Stage, hero: Plate, k: Tools): OpenerStage {
  const { W, H } = st;
  const { cx } = k;
  const cy = H * 0.46;
  const [water, x] = canvas(k.px(W) / 1.5, k.px(H) / 1.5);
  // the surface holds a dim, upside-down copy of what lies beneath
  x.translate(0, water.height);
  x.scale(1, -1);
  x.drawImage(soften(hero.img, water.width, water.height, 8), 0, 0);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = "multiply";
  x.fillStyle = mix(k.stuff, "#cfdde8", 0.9);
  x.fillRect(0, 0, water.width, water.height);
  x.globalCompositeOperation = "source-over";
  x.fillStyle = vgrad(x, 0, water.height, [[0, alpha(k.stuff, 0.05)], [1, alpha(mix(k.stuff, "#000000", 0.4), 0.2)]]);
  x.fillRect(0, 0, water.width, water.height);
  const reach = Math.hypot(W, H) * 0.62;
  const row = st.scale < 0.6 ? 14 : 8;
  const surface = (ctx: Ctx, t: number) => {
    const q = water.height / H;
    for (let y = 0; y < H; y += row) {
      const d = 0.35 + y / H;
      const lift = Math.sin(y * 0.034 - t * 1.3) * 5 * d + Math.sin(y * 0.011 + t * 0.7) * 6;
      const sway = Math.sin(y * 0.021 + t * 0.9 + Math.sin(y * 0.006) * 3) * 7 * d;
      ctx.drawImage(water, 0, clamp((y + lift) * q, 0, water.height - row * q - 1), water.width, row * q + 1, sway - 14, y, W + 28, row + 0.8);
    }
  };
  /** A ring catches light on one side of its crest and shade on the other. */
  const crest = (ctx: Ctx, r: number, wide: number, a: number) => {
    if (r < 4 || a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.lineWidth = wide;
    for (const [d, c] of [[-wide * 0.55, "rgba(255,250,235,.55)"], [wide * 0.5, "rgba(0,8,18,.5)"]] as const) {
      const g = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
      g.addColorStop(0, c);
      g.addColorStop(0.5, "rgba(128,128,128,0.06)");
      g.addColorStop(1, d < 0 ? "rgba(0,8,18,.42)" : "rgba(255,250,235,.42)");
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, r + d), 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  };
  return {
    plate: { y: k.tall ? 0.74 : 0.8, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.8 },
    flood: () => 0,
    draw(ctx, open, t) {
      const r = ease(span(open, 0.05, 1)) * reach * 1.25;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-10, -10, W + 20, H + 20);
      if (r > 1) {
        ctx.moveTo(cx + r, cy);
        ctx.arc(cx, cy, r, 0, TAU, true);
      }
      ctx.clip("evenodd");
      surface(ctx, t);
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0, 0.3);
      k.foot(ctx, 0.55, 0.75);
      ctx.restore();
      ctx.restore();
      if (r > 1) {
        // the rim bends what is seen through it
        const calm = 1 - span(open, 0.7, 1);
        for (let i = 0; i < 9 && calm > 0; i++) {
          const o = r - i * 34;
          if (o < 34) break;
          const z = 1 + 0.05 * Math.sin(i * 1.25) * (1 - i / 9) * calm;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, o, 0, TAU);
          ctx.arc(cx, cy, o - 34, 0, TAU, true);
          ctx.clip("evenodd");
          ctx.globalAlpha *= calm;
          ctx.translate(cx, cy);
          ctx.scale(z, z);
          ctx.translate(-cx, -cy);
          ctx.drawImage(hero.img, 0, 0, W, H);
          ctx.restore();
        }
      }
      // slow rings while it waits, a run of strong ones after the touch
      const wait = 1 - span(open, 0, 0.15);
      for (const f of [0, 0.5]) {
        const u = (t * 0.2 + f) % 1;
        crest(ctx, 30 + u * 330, 13, 0.62 * wait * (1 - u) * Math.min(1, u * 6));
      }
      if (open > 0) for (let i = 0; i < 6; i++) crest(ctx, r - i * (46 + i * 14), 17 - i * 1.6, (0.95 - i * 0.13) * (1 - span(open, 0.6, 1)));
      light(ctx, cx, cy, 180, k.warm, 0.12 * wait * (1 + 0.5 * Math.sin(t * 1.8)));
    },
  };
}

/** Two banks of cloud with something bright behind them. */
export function clouds(card: Card, st: Stage, kit: Kit, k: Tools): OpenerStage {
  const { W, H } = st;
  const p = card.palette;
  const night = luminance(mix(p.sky[0], p.sky[1], 0.5)) < 0.12;
  const tone = night ? mix(p.sky[1], "#dfe3ff", 0.3) : mix(p.sky[1], "#ffffff", 0.3);
  const S = k.px(620);
  const imgs = [kit.tex.cloud1, kit.tex.cloud2].flatMap((tex, i) => (tex ? [k.tinted(tex, tone, S, S, true), k.tinted(tex, mix(tone, p.sky[i ? 0 : 2], 0.3), S, S, true)] : []));
  const r = rngFrom(card.seed ?? 9);
  const rows = Math.ceil(H / 210) + 1;
  const list = imgs.length ? Array.from({ length: rows * Math.max(4, Math.round(W / 270)) }, (_, i) => {
    const x = r() * W;
    return { x, y: ((i % rows) + r() * 0.8 - 0.2) * (H / (rows - 1)), s: 330 + r() * 300, z: 0.5 + r() * 0.9, side: x < W / 2 ? -1 : 1, f: r() * TAU, flip: r() < 0.5 ? -1 : 1, img: imgs[Math.floor(r() * imgs.length)] };
  }).sort((a, b) => a.z - b.z) : [];
  return {
    plate: { y: k.tall ? (night ? 0.76 : 0.52) : 0.8, max: Math.min(W * (night ? 0.84 : 0.7), 1000), on: night ? "dark" : "paper", scale: k.tall ? 1 : 0.8 },
    flood: (o) => 0.7 * (1 - span(o, 0.2, 0.85)),
    draw(ctx, open, t) {
      const back = 1 - span(open, 0.04, 0.42);
      if (back > 0) {
        ctx.save();
        ctx.globalAlpha *= back;
        ctx.fillStyle = vgrad(ctx, 0, H, [[0, mix(p.sky[0], night ? "#000000" : "#2f6fb4", 0.25)], [0.6, night ? mix(p.sky[1], "#000000", 0.2) : mix(p.sky[0], "#4f8fcc", 0.18)], [1, p.sky[2]]]);
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
        light(ctx, W / 2, H * 0.4, Math.min(W, H) * 0.7, night ? "#fff1c8" : "#ffffff", (0.4 + 0.12 * Math.sin(t * 0.9)) * back);
      }
      const a0 = ctx.globalAlpha;
      for (const c of list) {
        const e = ease(span(open, (1.4 - c.z) * 0.18, 0.8 + (1.4 - c.z) * 0.2));
        if (e >= 1) continue;
        const s = c.s * (1 + e * c.z * 0.9);
        ctx.save();
        ctx.globalAlpha = a0 * (1 - span(e, 0.55, 1)) * 0.96;
        ctx.translate(c.x + c.side * e * W * (0.55 + c.z * 0.6) + Math.sin(t * 0.16 + c.f) * 22 * c.z, c.y + Math.sin(t * 0.22 + c.f) * 8);
        ctx.scale(c.flip, 1);
        ctx.drawImage(c.img, -s, -s, s * 2, s * 2);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = a0 * (1 - span(open, 0, 0.3));
      if (night) k.foot(ctx, 0.5, 0.86);
      ctx.restore();
    },
  };
}

/** Beams wandering over the house curtain until they find their mark. */
export function spotlight(card: Card, st: Stage, kit: Kit, k: Tools): OpenerStage {
  const { W, H } = st;
  const p = card.palette;
  const cloth = mix(luminance(p.bloom[0]) > 0.6 ? mix(p.bloom[0], p.deep, 0.5) : p.bloom[0], k.stuff, 0.42);
  const [lit, x] = canvas(k.px(W) / 1.25, k.px(H) / 1.25);
  const pleats = Math.max(1, Math.round(W / 900));
  const drape = k.tinted(kit.tex.velvet, cloth, lit.width / pleats, lit.height);
  for (let i = 0; i < pleats; i++) x.drawImage(drape, (i * lit.width) / pleats, 0, lit.width / pleats + 1, lit.height);
  const [work, y] = canvas(lit.width / 2, lit.height / 2);
  const q = work.width / W;
  const R = Math.min(W, H) * 0.42;
  const mid: [number, number] = [W / 2, H * 0.44];
  const lamps = [{ from: [W * 0.06, -H * 0.08], f: 0, c: mix(p.foil, "#ffffff", 0.7) }, { from: [W * 0.94, -H * 0.08], f: 2.4, c: mix(p.bloom[1], "#ffffff", 0.75) }];
  return {
    plate: { y: 0.44, max: Math.min(W * 0.72, 900), on: "dark" },
    flood: (o) => 0.9 * span(o, 0.24, 0.4) * (1 - span(o, 0.45, 1)),
    draw(ctx, open, t) {
      const meet = ease(span(open, 0, 0.34));
      k.iris(ctx, st, mid[0], mid[1], ease(span(open, 0.34, 1)) * Math.hypot(W, H) * 0.75, "#fff2d6", () => {
        ctx.drawImage(lit, 0, 0, W, H);
        // darkness with soft pools cut out of it
        y.globalCompositeOperation = "source-over";
        y.clearRect(0, 0, work.width, work.height);
        y.fillStyle = "rgba(3,2,6,.95)";
        y.fillRect(0, 0, work.width, work.height);
        y.globalCompositeOperation = "destination-out";
        const pools = lamps.map((l) => {
          const wx = W * (0.5 + 0.17 * Math.sin(t * 0.55 + l.f));
          const wy = H * (0.44 + 0.07 * Math.sin(t * 0.8 + l.f * 1.7));
          return [lerp(wx, mid[0], meet), lerp(wy, mid[1], meet)] as const;
        });
        const size = R * (1.05 + meet * 0.45);
        for (const [a, b] of pools) y.drawImage(sprite("#000000"), (a - size * 1.5) * q, (b - size * 1.5) * q, size * 3 * q, size * 3 * q);
        ctx.drawImage(work, 0, 0, W, H);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const base = ctx.globalAlpha;
        lamps.forEach((l, i) => {
          const [ax, ay] = l.from;
          const [bx, by] = pools[i];
          const d = Math.hypot(bx - ax, by - ay);
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(Math.atan2(by - ay, bx - ax));
          for (const [spread, a] of [1.12, 1, 0.88, 0.76, 0.64, 0.52, 0.4, 0.28].map((w) => [w, 0.042])) {
            const g = ctx.createLinearGradient(0, 0, d, 0);
            g.addColorStop(0, alpha(l.c, 0.95));
            g.addColorStop(1, alpha(l.c, 0));
            ctx.globalAlpha = base * a * (1 + meet);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(0, -12);
            ctx.lineTo(d, -size * 0.7 * spread);
            ctx.lineTo(d, size * 0.7 * spread);
            ctx.lineTo(0, 12);
            ctx.fill();
          }
          ctx.restore();
          light(ctx, ax, ay, 190, l.c, 0.85);
        });
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= 0.7 * (1 - span(open, 0, 0.2));
        k.foot(ctx, 0.7, 0.8);
        ctx.restore();
        light(ctx, mid[0], mid[1], R * 1.4, "#fff2d6", 0.75 * span(open, 0.2, 0.36));
      });
    },
  };
}
