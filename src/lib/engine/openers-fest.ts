/**
 * Openings built round one object from an Indian festival: a clay pot of butter, a rakhi, a dhol.
 * The objects are photographs of ours, or were lit and rendered once as pictures; here they only move.
 */
import { alpha, luminance, mix, type Card } from "../card";
import type { Kit, OpenerStage } from "./openers";
import type { Tools } from "./openers-more";
import { canvas, clamp, ease, easeOut, foil, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { soften, type Picture, type Plate, type Stage } from "./photo";

type Open = (card: Card, st: Stage, kit: Kit, hero: Plate, k: Tools) => OpenerStage;
type Pic = Picture | HTMLCanvasElement | null | undefined;
const sizeOf = (im: NonNullable<Pic>) => (im instanceof HTMLCanvasElement ? [im.width, im.height] : [im.naturalWidth, im.naturalHeight]);

/** A picture `w` wide with its point (ax, ay) at (x, y), turned and stretched about it. */
function put(ctx: Ctx, im: Pic, x: number, y: number, w: number, o: { turn?: number; a?: number; ax?: number; ay?: number; sx?: number; sy?: number } = {}) {
  if (!im || (o.a ?? 1) <= 0) return;
  const [iw, ih] = sizeOf(im);
  const h = (w * ih) / iw;
  ctx.save();
  ctx.globalAlpha *= clamp(o.a ?? 1);
  ctx.translate(x, y);
  if (o.turn) ctx.rotate(o.turn);
  ctx.scale(o.sx ?? 1, o.sy ?? 1);
  ctx.drawImage(im, -w * (o.ax ?? 0.5), -h * (o.ay ?? 0.5), w, h);
  ctx.restore();
}
/** The same picture at the size it is used, with the shadow it throws. */
function lifted(im: Pic, px: number, blur: number, dy: number, a = 0.55, tone?: string): HTMLCanvasElement | null {
  if (!im) return null;
  const [iw, ih] = sizeOf(im);
  const [c, x] = canvas(px, (px * ih) / iw);
  const [d, y] = canvas(c.width, c.height);
  y.imageSmoothingQuality = "high";
  y.drawImage(im, 0, 0, c.width, c.height);
  if (tone) {
    y.globalCompositeOperation = "color";
    y.fillStyle = tone;
    y.fillRect(0, 0, c.width, c.height);
    y.globalCompositeOperation = "destination-in";
    y.drawImage(im, 0, 0, c.width, c.height);
  }
  x.shadowColor = `rgba(0,0,0,${a})`;
  x.shadowBlur = blur * px;
  x.shadowOffsetY = dy * px;
  x.drawImage(d, 0, 0);
  return c;
}
/** The card's own picture far out of focus, turned down like a room before the lights. */
function room(card: Card, st: Stage, hero: Plate, k: Tools, dark = 0.72, y = 0.42): HTMLCanvasElement {
  const q = Math.min(1, 640 / st.H);
  const [c, x] = canvas(st.W * q, st.H * q);
  x.drawImage(soften(hero.img, c.width, c.height, 14), 0, 0, c.width, c.height);
  x.scale(q, q);
  x.fillStyle = alpha(mix(k.stuff, "#050207", 0.45), dark);
  x.fillRect(0, 0, st.W, st.H);
  light(x, k.cx, st.H * y, Math.min(st.W, st.H) * 0.9, k.warm, 0.3);
  const g = x.createRadialGradient(k.cx, st.H * y, Math.min(st.W, st.H) * 0.35, k.cx, st.H * y, Math.hypot(st.W, st.H) * 0.62);
  g.addColorStop(0, "rgba(4,1,6,0)");
  g.addColorStop(1, "rgba(4,1,6,.78)");
  x.fillStyle = g;
  x.fillRect(0, 0, st.W, st.H);
  return c;
}
const fill = (ctx: Ctx, st: Stage, im: HTMLCanvasElement, a = 1) => {
  if (a <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.drawImage(im, 0, 0, st.W, st.H);
  ctx.restore();
};
/** A picture repeated along a line, for cords and ropes. */
function along(im: Pic, px: number, length: number): HTMLCanvasElement | null {
  if (!im) return null;
  const [c, x] = canvas(length, px);
  for (let a = 0; a < length; a += px) x.drawImage(im, a, 0, px + 1, px);
  return c;
}

/** A paper kite on its string. Let go, it swings round and climbs past, taking the sky with it. */
export const kite: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const p = card.palette;
  const q = Math.min(st.scale, 0.6);
  const [sky, x] = canvas(W * q, H * q);
  x.scale(q, q);
  x.fillStyle = vgrad(x, 0, H, [[0, mix(p.sky[0], "#1c6fc4", 0.62)], [0.55, mix(p.sky[1], "#8cc6f0", 0.66)], [1, mix(p.sky[2], "#fff0d8", 0.5)]]);
  x.fillRect(0, 0, W, H);
  const r = rngFrom(card.seed ?? 4);
  const puffs = [kit.tex.cloud1, kit.tex.cloud2].map((c) => c && k.tinted(c, "#ffffff", 420, 420, true));
  for (let i = 0; i < 9; i++) put(x, puffs[i % 2], r() * W, H * (0.3 + 0.62 * r()), W * (0.5 + r() * 0.7), { a: 0.35 + r() * 0.4, sx: r() > 0.5 ? 1 : -1, sy: 0.62 });
  light(x, W * 0.16, H * 0.06, Math.max(W, H) * 0.55, "#fff3d2", 0.55);
  const far = [[0.16, 0.2, 0.13, 1], [0.85, 0.14, 0.1, 2], [0.8, 0.56, 0.16, 2], [0.13, 0.57, 0.1, 1], [0.62, 0.08, 0.06, 1], [0.34, 0.1, 0.05, 2], [0.94, 0.34, 0.06, 1]];
  const small = [null, kit.tex["kite-2"], kit.tex["kite-3"]];
  const big = lifted(kit.tex["kite-1"], k.px(W > H ? H * 0.72 : W * 0.86), 0.05, 0.03, 0.22);
  const size = W > H ? H * 0.72 : W * 0.86;
  const [work, y] = canvas(sky.width, sky.height);
  const thread = (ctx: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, w: number, a = 0.75) => {
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 + sag * 0.5, (y0 + y1) / 2 + sag, x1, y1);
    ctx.stroke();
  };
  return {
    plate: { y: k.tall ? 0.82 : 0.84, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.8 },
    flood: (o) => 0.25 * Math.sin(Math.PI * o),
    draw(ctx, open, t) {
      const go = ease(span(open, 0.1, 0.92));
      y.setTransform(1, 0, 0, 1, 0, 0);
      y.globalCompositeOperation = "source-over";
      y.globalAlpha = 1;
      y.drawImage(sky, 0, 0);
      y.setTransform(q, 0, 0, q, 0, 0);
      far.forEach(([a, b, s, n], i) => {
        const [fx, fy] = [W * a + Math.sin(t * 0.5 + i * 2) * 16, H * b + Math.sin(t * 0.8 + i) * 12 - go * 160];
        thread(y, fx, fy, fx - W * 0.1, H * 1.02, 60, 1.3, 0.3);
        put(y, small[n], fx, fy, W * s, { turn: Math.sin(t * 0.7 + i) * 0.12 - 0.1 });
      });
      y.fillStyle = vgrad(y, H * 0.66, H, [[0, "rgba(8,20,48,0)"], [1, "rgba(8,20,48,.62)"]]);
      y.fillRect(0, H * 0.6, W, H * 0.4);
      // the sky goes with the kite, along the line it flies
      const [ax, ay] = [-W * 0.35, H * 1.2];
      const [bx, by] = [W * 1.3, -H * 0.3];
      if (go > 0) {
        y.globalCompositeOperation = "destination-out";
        const f = lerp(-0.1, 1.22, go);
        const g = y.createLinearGradient(ax, ay, bx, by);
        g.addColorStop(0, "#000");
        g.addColorStop(clamp(f - 0.16), "#000");
        g.addColorStop(clamp(f), "rgba(0,0,0,0)");
        y.fillStyle = f >= 1.15 ? "#000" : g;
        y.fillRect(0, 0, W, H);
      }
      ctx.drawImage(work, 0, 0, W, H);
      const dip = Math.sin(Math.PI * span(open, 0, 0.2)) * 90;
      const kx = lerp(k.cx + Math.sin(t * 0.7) * 20, W * 1.5, go) - Math.sin(go * Math.PI) * W * 0.16;
      const ky = lerp(H * 0.4 + Math.sin(t * 1.1) * 15 + dip, -H * 0.42, go * go);
      const held = 1 - span(open, 0.08, 0.14);
      const [hx, hy] = [lerp(W * 0.3, kx - W * 0.7, go), lerp(H * 1.03, ky + H * 0.75, go)];
      thread(ctx, kx, ky + 10, hx, hy, lerp(50, -160, go) * (held ? 1 - dip / 120 : 1), 2.6, 0.9 * (1 - span(open, 0.8, 1)));
      put(ctx, big, kx, ky, size * lerp(1, 2.1, go * go), { turn: Math.sin(t * 0.9) * 0.05 + go * 0.75 + dip * 0.0012, ax: 0.464, ay: 0.5 });
    },
  };
};

/** A silk parcel tied with a rakhi. The thread runs out and the silk falls open, corner by corner. */
export const rakhi: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const p = card.palette;
  const cy = H * (k.tall ? 0.43 : 0.4);
  const silk = luminance(p.bloom[1]) < 0.5 ? mix(p.bloom[1], p.deep, 0.2) : mix(p.bloom[1], p.deep, 0.38);
  const [sheet, x] = canvas(W * st.scale, H * st.scale);
  x.scale(st.scale, st.scale);
  x.fillStyle = silk;
  x.fillRect(0, 0, W, H);
  if (kit.tex.jaal) {
    const gilded = k.tinted(kit.tex.jaal, k.gold, px(540), px(960), true);
    x.globalAlpha = 0.5;
    for (let a = 0; a < W; a += 540) for (let b = -cy; b < H; b += 960) x.drawImage(gilded, a, b, 540, 960);
    x.globalAlpha = 1;
  }
  // gathers in the silk, all drawn in to the knot
  const r = rngFrom(card.seed ?? 8);
  for (const [mode, n, a] of [["soft-light", 74, 0.95], ["multiply", 46, 0.34], ["screen", 40, 0.16]] as const) {
    const g = x.createConicGradient(r() * TAU, cx, cy);
    for (let i = 0; i <= n; i++) g.addColorStop(i / n, mode === "screen" ? (r() > 0.6 ? "#ffe9c8" : "#000") : mode === "multiply" ? (r() > 0.45 ? "#fff" : "#3a1420") : i % 2 ? mix("#ffffff", "#808080", r() * 0.7) : mix("#000000", "#808080", r() * 0.7));
    x.globalCompositeOperation = mode;
    x.globalAlpha = a;
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }
  x.globalCompositeOperation = "source-over";
  x.globalAlpha = 1;
  const shade = x.createRadialGradient(cx, cy, 40, cx, cy, Math.hypot(W, H) * 0.6);
  shade.addColorStop(0, "rgba(20,4,12,.5)");
  shade.addColorStop(0.28, "rgba(20,4,12,0)");
  shade.addColorStop(1, "rgba(12,2,8,.5)");
  x.fillStyle = shade;
  x.fillRect(0, 0, W, H);
  const corners: [number, number][] = [[0, 0], [W, 0], [W, H], [0, H]];
  const flaps = [0, 1, 2, 3].map((i) => {
    const [a, b] = [corners[i], corners[(i + 1) % 4]];
    const [c, y] = canvas(W * st.scale, H * st.scale);
    y.scale(st.scale, st.scale);
    y.beginPath();
    y.moveTo(...a);
    y.lineTo(...b);
    y.quadraticCurveTo(lerp(b[0], cx, 0.5) + (r() - 0.5) * 40, lerp(b[1], cy, 0.5), cx, cy);
    y.quadraticCurveTo(lerp(a[0], cx, 0.5), lerp(a[1], cy, 0.5) + (r() - 0.5) * 40, ...a);
    y.save();
    y.clip();
    y.drawImage(sheet, 0, 0, W, H);
    y.restore();
    y.lineWidth = 9;
    y.strokeStyle = foil(y, k.gold, 0, 0, W, H);
    y.stroke();
    y.lineWidth = 2;
    y.strokeStyle = "rgba(40,10,0,.5)";
    y.stroke();
    return c;
  });
  const size = k.tall ? W * 0.52 : H * 0.5;
  const jewel = lifted(kit.tex.rakhi, px(size), 0.05, 0.035, 0.7);
  const cordH = 190;
  const cord = along(kit.tex.cord, px(cordH), px(W * 0.75));
  const tassel = (ctx: Ctx, tx: number, ty: number, s: number, t: number) => {
    ctx.lineWidth = 3;
    for (let i = -7; i <= 7; i++) {
      ctx.strokeStyle = i % 3 ? p.bloom[0] : k.gold;
      ctx.beginPath();
      ctx.moveTo(tx, ty + i);
      ctx.quadraticCurveTo(tx + s * 50, ty + i * 3, tx + s * (100 + (i % 4) * 5), ty + i * 5 + Math.sin(t * 4 + i) * 5);
      ctx.stroke();
    }
    put(ctx, sprite("#fff3c8"), tx, ty, 50, { a: 0.8 });
    ctx.fillStyle = k.gold;
    ctx.beginPath();
    ctx.arc(tx, ty, 15, 0, TAU);
    ctx.fill();
  };
  return {
    plate: { y: k.tall ? 0.79 : 0.82, max: Math.min(W * 0.7, 860), on: "paper", scale: k.tall ? 1 : 0.8 },
    flood: (o) => 0.5 * Math.sin(Math.PI * span(o, 0.3, 1)),
    draw(ctx, open, t) {
      // right and left come away first, then top, then the fold that held them all
      [2, 0, 3, 1].forEach((i) => {
        const e = ease(span(open, [0.5, 0.4, 0.56, 0.44][i], [0.98, 0.84, 1, 0.9][i]));
        if (e >= 1) return;
        const s = 1 - e;
        ctx.save();
        if (i % 2) { ctx.translate(i === 1 ? W : 0, cy); ctx.scale(s, 1 + e * 0.16); ctx.translate(i === 1 ? -W : 0, -cy); } else { ctx.translate(cx, i ? H : 0); ctx.scale(1 + e * 0.16, s); ctx.translate(-cx, i ? -H : 0); }
        ctx.drawImage(flaps[i], 0, 0, W, H);
        if (e > 0) {
          ctx.globalCompositeOperation = "source-atop";
          ctx.globalAlpha *= 0;
        }
        ctx.restore();
      });
      const run = ease(span(open, 0.02, 0.36));
      if (run < 1 && cord) {
        for (const s of [-1, 1]) {
          const end = cx + s * (20 + run * (W * 0.5 + 180));
          const dy = Math.sin(run * 7 + s) * 22 * run;
          ctx.save();
          ctx.translate(end, cy + dy);
          ctx.rotate(s * run * 0.1);
          ctx.scale(s, 1);
          ctx.globalAlpha *= 0.5;
          ctx.fillStyle = vgrad(ctx, 0, 46, [[0, "rgba(0,0,0,.9)"], [1, "rgba(0,0,0,0)"]]);
          ctx.fillRect(0, 8, W * 0.75, 34);
          ctx.globalAlpha /= 0.5;
          ctx.drawImage(cord, 0, -cordH / 2, W * 0.75, cordH);
          ctx.restore();
          if (run > 0.02) tassel(ctx, end, cy + dy, -s, t);
        }
      }
      const up = ease(span(open, 0.04, 0.34));
      const off = span(open, 0.32, 0.78) ** 2;
      if (off < 1) {
        const ry = cy - up * 60 + off * (H * 0.9) + Math.sin(t * 1.1) * 3;
        put(ctx, jewel, cx, ry, size * (1 + up * 0.22 + off * 0.5), { turn: Math.sin(t * 0.6) * 0.02 + up * 0.5 + off * 1.6 });
        light(ctx, cx - size * 0.02, ry - size * 0.02, size * 0.34, "#fff4dc", (Math.max(0, Math.sin(t * 1.3)) ** 6 * 0.4 + up * 0.25) * (1 - off));
      }
    },
  };
};

/** The butter pot on its rope. It cracks, and what was in it runs down the screen. */
export const pot: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const back = room(card, st, hero, k, 0.6, 0.44);
  const hh = k.tall ? H * 0.62 : H * 0.86;
  const im = kit.tex.matka;
  const w = im ? (hh * im.naturalWidth) / im.naturalHeight : hh * 0.66;
  const top = H * (k.tall ? 0.1 : -0.04);
  const whole = lifted(im, px(w), 0.05, 0.03, 0.5);
  const rope = along(kit.tex.rope, px(120), px(H));
  const r = rngFrom(card.seed ?? 6);
  // where the clay breaks: wedges round the middle of the pot
  const [mx, my, R] = [0.5, 0.7, 0.34];
  type Shard = { c: HTMLCanvasElement; x: number; y: number; w: number; h: number; vx: number; vy: number; spin: number };
  const shards: Shard[] = [];
  const turns = Array.from({ length: 11 }, (_, i) => ((i + (r() - 0.5) * 0.6) / 11) * TAU);
  const inner = turns.map(() => 0.36 + r() * 0.3);
  const point = (i: number, d: number): [number, number] => { const a = turns[(i + 11) % 11]; return [mx * w + Math.cos(a) * R * d * hh, my * hh + Math.sin(a) * R * d * hh * 0.92]; };
  if (whole) for (let i = 0; i < 11; i++) for (const ring of [0, 1]) {
    const pts = ring ? [point(i, inner[i]), point(i, 1.5), point(i + 1, 1.5), point(i + 1, inner[(i + 1) % 11])] : [[mx * w, my * hh] as [number, number], point(i, inner[i]), point(i + 1, inner[(i + 1) % 11])];
    const [x0, x1] = [Math.max(0, Math.min(...pts.map((a) => a[0]))), Math.min(w, Math.max(...pts.map((a) => a[0])))];
    const [y0, y1] = [Math.max(hh * 0.4, Math.min(...pts.map((a) => a[1]))), Math.min(hh, Math.max(...pts.map((a) => a[1])))];
    if (x1 - x0 < 8 || y1 - y0 < 8) continue;
    const [c, x] = canvas(px(x1 - x0), px(y1 - y0));
    x.scale(st.scale, st.scale);
    x.translate(-x0, -y0);
    x.beginPath();
    pts.forEach((a, n) => (n ? x.lineTo(...a) : x.moveTo(...a)));
    x.closePath();
    x.save();
    x.clip();
    x.drawImage(whole, 0, 0, w, hh);
    x.restore();
    x.globalCompositeOperation = "source-atop";
    x.lineWidth = 9;
    x.strokeStyle = "#8a3a1c";
    x.stroke();
    x.lineWidth = 2;
    x.strokeStyle = "#e09a6a";
    x.stroke();
    const a = (turns[i] + turns[(i + 1) % 11] + (i === 10 ? TAU : 0)) / 2;
    const v = (ring ? 900 : 520) * (0.7 + r() * 0.7);
    shards.push({ c, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 480, spin: (r() - 0.5) * 9 });
  }
  const cream = "#fbf5e6";
  const fingers = Array.from({ length: 34 }, (_, i) => ({ a: ((i + (r() - 0.5) * 0.7) / 34) * TAU, long: 0.5 + r() ** 2 * 1.1, neck: 0.3 + r() * 0.25, fat: 0.02 + r() * 0.035 }));
  const drops = Array.from({ length: 70 }, () => ({ a: r() * TAU, d: 0.7 + r() * 1.3, s: 5 + r() ** 3 * 46, lag: r() * 0.25, sq: 0.7 + r() * 0.5 }));
  const thick = (ctx: Ctx, path: Path2D) => {
    ctx.save();
    ctx.shadowColor = "rgba(50,24,0,.55)";
    ctx.shadowBlur = 30 * st.scale;
    ctx.shadowOffsetY = 14 * st.scale;
    ctx.fillStyle = cream;
    ctx.fill(path);
    ctx.shadowColor = "transparent";
    ctx.clip(path);
    for (let i = 6; i > 0; i--) { ctx.lineWidth = i * i * 3.4; ctx.strokeStyle = "rgba(168,132,74,.085)"; ctx.stroke(path); }
    // the lit lip just inside its edge
    ctx.translate(0, 9);
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.filter = `blur(${3 * st.scale}px)`;
    ctx.stroke(path);
    ctx.restore();
  };
  const cols = Math.max(9, Math.round(W / 105));
  const runs = Array.from({ length: cols + 1 }, () => ({ wait: r() * 0.34, v: 0.75 + r() * 0.5 }));
  const cracks = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * TAU + r(); let d = 0; return Array.from({ length: 7 }, () => { d += 0.05 * hh * (0.6 + r() * 0.8); const b = a + (r() - 0.5) * 0.7; return [Math.cos(b) * d, Math.sin(b) * d * 0.9]; }); });
  return {
    plate: { y: k.tall ? 0.85 : 0.87, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.76 },
    flood: () => 0,
    draw(ctx, open, t) {
      const hit = span(open, 0.02, 0.1);
      const fly = span(open, 0.1, 0.5);
      const swell = easeOut(span(open, 0.1, 0.36));
      const drain = span(open, 0.36, 1);
      const px0 = cx - w / 2;
      const [ox, oy] = [cx, top + my * hh];
      if (drain <= 0) {
        fill(ctx, st, back);
        k.foot(ctx, 0.6, 0.8);
        const swing = Math.sin(t * 0.9) * 0.025 + Math.sin(hit * 20) * 0.03 * (1 - hit);
        ctx.save();
        ctx.translate(cx, -40);
        ctx.rotate(swing);
        ctx.translate(-cx, 40);
        if (rope) { ctx.save(); ctx.translate(cx, top + hh * 0.045); ctx.rotate(-Math.PI / 2); ctx.drawImage(rope, 0, -60, H, 120); ctx.restore(); }
        if (fly <= 0) {
          ctx.drawImage(whole ?? back, px0, top, w, hh);
          if (hit > 0) {
            ctx.lineJoin = "round";
            for (const c of cracks) {
              ctx.beginPath();
              ctx.moveTo(ox, oy);
              for (const [a, b] of c.slice(0, Math.ceil(hit * 7))) ctx.lineTo(ox + a * 0.8, oy + b * 0.8);
              ctx.lineWidth = 8;
              ctx.strokeStyle = "#2c0d04";
              ctx.stroke();
              ctx.translate(-3, -3);
              ctx.lineWidth = 2;
              ctx.strokeStyle = "rgba(255,206,160,.8)";
              ctx.stroke();
              ctx.translate(3, 3);
            }
          }
        } else if (whole) {
          // the neck stays on its rope
          ctx.save();
          ctx.beginPath();
          ctx.rect(px0, top, w, hh * 0.42);
          ctx.clip();
          ctx.drawImage(whole, px0, top, w, hh);
          ctx.restore();
        }
        ctx.restore();
      }
      if (fly > 0 && swell > 0 && drain < 1) {
        const reach = Math.hypot(W, H) * 0.62;
        if (drain <= 0) {
          const core = swell * reach * 0.95;
          const sheet = new Path2D();
          const n = fingers.length;
          const on = (a: number, d: number): [number, number] => [ox + Math.cos(a) * d, oy + Math.sin(a) * d * 1.04 + swell * swell * 60];
          fingers.forEach((f, i) => {
            const next = fingers[(i + 1) % n];
            const na = i === n - 1 ? next.a + TAU : next.a;
            const tip = core * (0.62 + f.long * 0.5);
            const w = f.fat * (1 + 1 / (1 + core / 300));
            const root = core * 0.72;
            if (!i) sheet.moveTo(...on(f.a - w * 1.5, root));
            sheet.bezierCurveTo(...on(f.a - w * 0.7, lerp(root, tip, f.neck)), ...on(f.a - w * 1.25, tip), ...on(f.a, tip + w * core * 0.5));
            sheet.bezierCurveTo(...on(f.a + w * 1.25, tip), ...on(f.a + w * 0.7, lerp(root, tip, f.neck)), ...on(f.a + w * 1.5, root));
            sheet.quadraticCurveTo(...on((f.a + na) / 2, root * 0.93), ...on(na - next.fat * 1.5, root));
          });
          sheet.closePath();
          thick(ctx, sheet);
          const loose = new Path2D();
          for (const d of drops) {
            const e = clamp(swell * 1.15 - d.lag * 0.4);
            if (e <= 0.04) continue;
            const [a, b] = [ox + Math.cos(d.a) * d.d * e * reach, oy + Math.sin(d.a) * d.d * e * reach + e * e * 160];
            loose.moveTo(a + d.s, b);
            loose.ellipse(a, b, d.s, d.s * d.sq, d.a, 0, TAU);
          }
          thick(ctx, loose);
        } else {
          // thick and slow: each part of it slides at its own pace
          const edge = (i: number) => { const c = runs[i]; const e = span(drain, c.wait * 0.55, 0.62 + c.wait * 0.55 + (1 - c.v) * 0.2); return -140 + e * e * (3 - 2 * e) * (H + 420); };
          const path = new Path2D();
          const step = W / cols;
          path.moveTo(-60, H + 80);
          path.lineTo(-60, edge(0));
          for (let i = 0; i < cols; i++) { const [a, b] = [edge(i), edge(i + 1)]; path.bezierCurveTo(i * step + step * 0.55, a, i * step + step * 0.45, b, (i + 1) * step, b); }
          path.lineTo(W + 60, H + 80);
          path.closePath();
          thick(ctx, path);
          ctx.save();
          ctx.clip(path);
          // folds running down through it
          for (let i = 0; i < cols; i++) put(ctx, sprite(i % 2 ? "#fffdf6" : "#d9c9a4"), i * step + step * 0.5, edge(i) + H * 0.4, step * 1.7, { a: 0.34, sy: 9 });
          ctx.restore();
        }
      }
      if (fly > 0 && fly < 1) {
        const s = fly * 1.5;
        for (const b of shards) put(ctx, b.c, px0 + b.x + b.vx * s, top + b.y + b.vy * s + 1500 * s * s, b.w * (1 + s * 0.35), { turn: b.spin * s, a: 1 - span(fly, 0.85, 1) });
      }
      if (hit > 0 && fly < 0.3) light(ctx, ox, oy, 420, "#fff2d0", 0.7 * Math.sin(Math.PI * span(open, 0.06, 0.2)));
    },
  };
};

/** Strings of fresh marigolds hung across a doorway, drawn to either side. */
export const garland: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const p = card.palette;
  const back = room(card, st, hero, k, 0.5, 0.45);
  const r = rngFrom(card.seed ?? 11);
  const x7 = kit.tex;
  const shown = k.px(112);
  const skins = [x7["genda-1"], x7["genda-5"], x7["genda-3"], x7["genda-6"], x7["genda-1"], x7["genda-5"]].map((im) => lifted(im, shown, 0.14, 0.06, 0.8));
  const white = lifted(x7["genda-7"], shown, 0.14, 0.06, 0.7);
  const long = H * 1.06;
  const strand = (kind: number, dim: number) => {
    const [c, x] = canvas(k.px(130), k.px(long));
    x.scale(st.scale, st.scale);
    let i = 0;
    for (let y = -20; y < long - 90; y += 61, i++) {
      const block = Math.floor(i / 7) % 3;
      const im = kind === 0 ? skins[Math.floor(r() * 3) * 2] : kind === 1 ? (block === 1 ? skins[Math.floor(r() * 3) * 2 + 1] : skins[Math.floor(r() * 3) * 2]) : i % 8 === 0 ? white : skins[Math.floor(r() * 3) * 2 + 1];
      put(x, im, 65 + (r() - 0.5) * 7, y, 92 + r() * 12, { turn: r() * TAU });
    }
    // a string is round: it darkens at both edges
    x.save();
    x.globalCompositeOperation = "source-atop";
    const round = x.createLinearGradient(14, 0, 116, 0);
    for (const [a, v] of [[0, 0.62], [0.26, 0.1], [0.42, 0], [0.7, 0.16], [1, 0.72]]) round.addColorStop(a, `rgba(58,12,0,${v})`);
    x.fillStyle = round;
    x.fillRect(0, 0, 130, long);
    x.restore();
    // a pair of mango leaves and one last flower
    for (const s of [-1, 0, 1]) {
      x.save();
      x.translate(65, long - 92);
      x.rotate(s * 0.55);
      const g = x.createLinearGradient(-16, 0, 16, 0);
      g.addColorStop(0, mix(p.leaf, "#0a2408", 0.5));
      g.addColorStop(0.5, mix(p.leaf, "#3f8a2c", 0.5));
      g.addColorStop(0.52, mix(p.leaf, "#0a2408", 0.35));
      g.addColorStop(1, mix(p.leaf, "#6fae4a", 0.4));
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(24, 24, 18, 66, 0, 92);
      x.bezierCurveTo(-18, 66, -24, 24, 0, 0);
      x.fill();
      x.restore();
    }
    put(x, skins[0], 65, long - 92, 100, { turn: 1 });
    if (dim) { x.globalCompositeOperation = "source-atop"; x.fillStyle = `rgba(36,8,2,${dim})`; x.fillRect(0, 0, 130, long); }
    return c;
  };
  const near = [0, 1, 2].map((n) => strand(n, 0));
  const deep = [0, 1].map((n) => strand(n, 0.66));
  const n = Math.round(W / 116);
  const list = [...Array.from({ length: n + 1 }, (_, i) => ({ x: (i * W) / n, back: true, n: i % 2, f: r() * TAU })), ...Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * W) / n, back: false, n: [0, 1, 2, 1][i % 4], f: r() * TAU }))];
  const bits = 15;
  return {
    plate: { y: k.tall ? 0.5 : 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.4 * Math.sin(Math.PI * span(o, 0.1, 1)),
    draw(ctx, open, t) {
      fill(ctx, st, back, 1 - span(open, 0.12, 0.5));
      for (const s of list) {
        const side = s.x < k.cx - 1 ? -1 : 1;
        const near01 = 1 - Math.abs(s.x - k.cx) / k.cx;
        const im = s.back ? deep[s.n] : near[s.n];
        const sh = im.height / bits;
        for (let b = 0; b < bits; b++) {
          const v = b / (bits - 1);
          const at = 0.04 + (1 - near01) * 0.2 + v * 0.1;
          const e = ease(span(open, at, at + 0.64));
          if (e >= 1) continue;
          const sway = (Math.sin(t * 0.8 + s.f + v * 1.3) * 11 + Math.sin(open * 15 - v * 3 + s.x) * 46 * Math.sin(Math.PI * clamp(e))) * v;
          const x = lerp(s.x, k.cx + side * (W / 2 + 110), e) + sway;
          ctx.drawImage(im, 0, b * sh, im.width, sh + 1, x - 65, -14 + (b * long) / bits, 130, long / bits + 1.2);
        }
      }
    },
  };
};

/** The moon, looked for through a brass sieve on the night of Karwa Chauth. */
export const sieve: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const p = card.palette;
  const my = H * (k.tall ? 0.37 : 0.4);
  const q = Math.min(st.scale, 0.7);
  const [sky, x] = canvas(W * q, H * q);
  x.scale(q, q);
  x.fillStyle = vgrad(x, 0, H, [[0, mix(p.sky[0], "#040817", 0.74)], [0.6, mix(p.sky[1], "#0b1230", 0.74)], [1, mix(p.deep, "#1a0c16", 0.5)]]);
  x.fillRect(0, 0, W, H);
  const r = rngFrom(card.seed ?? 5);
  for (let i = 0; i < 170; i++) { x.fillStyle = `rgba(255,248,230,${0.12 + r() * 0.5})`; x.beginPath(); x.arc(r() * W, r() * H * 0.8, 0.7 + r() * 1.5, 0, TAU); x.fill(); }
  for (let i = 0; i < 6; i++) { const c = i % 2 ? kit.tex.cloud1 : kit.tex.cloud2; if (c) put(x, k.tinted(c, mix(p.sky[1], "#8a93b8", 0.6), 400, 400, true), r() * W, my + (r() - 0.35) * H * 0.5, W * (0.8 + r() * 0.6), { a: 0.24, sy: 0.4 }); }
  light(x, cx, my, Math.min(W, H) * 0.75, "#ffe6b8", 0.5);
  light(x, cx, H * 1.05, W * 0.8, "#ff9a3c", 0.34);
  const D = Math.min(W * 1.02, H * 0.86);
  const mr = D * 0.15;
  const moon = kit.tex.moon;
  // woven wire, seen close
  const [mesh, m] = canvas(px(D), px(D));
  m.scale(st.scale, st.scale);
  m.beginPath();
  m.arc(D / 2, D / 2, D * 0.366, 0, TAU);
  m.clip();
  m.fillStyle = "rgba(14,9,18,.34)";
  m.fillRect(0, 0, D, D);
  const gap = D / 74;
  for (const [o, c, lw] of [[1.3, "rgba(0,0,0,.55)", 2.8], [0, mix(k.gold, "#fff0cc", 0.25), 2.1]] as const) {
    m.strokeStyle = c;
    m.lineWidth = lw;
    m.beginPath();
    for (let a = gap / 2; a < D; a += gap) { m.moveTo(a + o, 0); m.lineTo(a + o, D); m.moveTo(0, a + o); m.lineTo(D, a + o); }
    m.stroke();
  }
  m.globalCompositeOperation = "source-atop";
  const g = m.createRadialGradient(D * 0.42, D * 0.38, 0, D / 2, D / 2, D * 0.4);
  g.addColorStop(0, "rgba(255,240,205,.5)");
  g.addColorStop(0.45, "rgba(255,220,160,.06)");
  g.addColorStop(1, "rgba(0,0,0,.6)");
  m.fillStyle = g;
  m.fillRect(0, 0, D, D);
  const frame = lifted(kit.tex.sieve, px(D), 0.05, 0.03, 0.8);
  return {
    plate: { y: k.tall ? 0.83 : 0.88, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.74 },
    flood: (o) => 0.5 * Math.sin(Math.PI * span(o, 0.4, 1)),
    draw(ctx, open, t) {
      const down = ease(span(open, 0.04, 0.52));
      const big = ease(span(open, 0.42, 1));
      const reach = Math.hypot(W, H) * 0.75;
      k.iris(ctx, st, cx, my, big * reach, "#fff0cf", () => {
        ctx.drawImage(sky, 0, 0, W, H);
        light(ctx, cx, my, mr * (3.4 + down), "#ffeccb", 0.3 + 0.06 * Math.sin(t * 0.8) + down * 0.3);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        put(ctx, moon, cx, my, mr * 2 * (1 + down * 0.16), { a: 0.8 + down * 0.2 });
        ctx.restore();
      });
      if (down >= 1) return;
      const y = H * (k.tall ? 0.395 : 0.42) + Math.sin(t * 0.7) * 7 + down * H * 1.15;
      const x0 = cx + Math.sin(t * 0.5) * 6;
      const s = D * (1 + down * 0.55);
      const o = { turn: Math.sin(t * 0.4) * 0.015 + down * 0.3, sy: 1 - down * 0.4 };
      put(ctx, mesh, x0, y, s, o);
      put(ctx, frame, x0, y, s, o);
      light(ctx, x0, y + s * 0.34, s * 0.4, "#ffb45e", 0.22 * (1 - down));
    },
  };
};

/** Three beats on a dhol, and the skin gives way. */
export const drum: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const back = room(card, st, hero, k, 0.62, 0.42);
  const cy = H * (k.tall ? 0.42 : 0.42);
  const D = k.tall ? W * 1.06 : H * 0.86;
  const im = lifted(kit.tex.dhol, px(D), 0.06, 0.04, 0.75);
  const r = rngFrom(card.seed ?? 9);
  const dust = Array.from({ length: 90 }, () => ({ a: r() * TAU, d: Math.sqrt(r()) * 0.4, v: 0.5 + r(), s: 2 + r() * 5, c: [card.palette.bloom[0], card.palette.bloom[1], "#fff3d0"][Math.floor(r() * 3)] }));
  const beats = [0.02, 0.13, 0.24];
  const teeth = 11;
  const star = Array.from({ length: teeth * 2 }, (_, i) => ({ a: (i / (teeth * 2)) * TAU + (r() - 0.5) * 0.12, r: i % 2 ? 0.55 + r() * 0.14 : 0.94 + r() * 0.12 }));
  return {
    plate: { y: k.tall ? 0.83 : 0.91, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.72 },
    flood: (o) => 0.5 * Math.sin(Math.PI * span(o, 0.34, 1)),
    draw(ctx, open, t) {
      const tear = easeOut(span(open, 0.33, 0.62));
      const past = ease(span(open, 0.46, 1));
      fill(ctx, st, back, 1 - span(open, 0.42, 0.72));
      if (past >= 1) return;
      let give = 0;
      for (const b of beats) give = Math.max(give, Math.sin(Math.PI * span(open, b, b + 0.1)) * 0.022);
      const s = (1 - give + Math.sin(t * 1.2) * 0.002) * (1 + past * 3.1);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(t * 0.5) * 0.008);
      ctx.scale(s, s);
      const hole = tear * D * 0.41;
      const at = (i: number): [number, number] => { const p = star[(i + star.length) % star.length]; const d = Math.min(hole * p.r, D * 0.408); return [Math.cos(p.a) * d, Math.sin(p.a) * d]; };
      // each tongue of skin is folded back across itself, more as the hole grows
      const fold = 0.18 + tear * 0.5;
      const flaps = Array.from({ length: teeth }, (_, i) => {
        const [a, b, c] = [at(i * 2), at(i * 2 + 1), at(i * 2 + 2)];
        const l: [number, number] = [lerp(b[0], a[0], fold), lerp(b[1], a[1], fold)];
        const q: [number, number] = [lerp(b[0], c[0], fold), lerp(b[1], c[1], fold)];
        const mid: [number, number] = [(l[0] + q[0]) / 2, (l[1] + q[1]) / 2];
        return { a, l, q, mid, tip: [mid[0] + (mid[0] - b[0]) * 0.86, mid[1] + (mid[1] - b[1]) * 0.86] as [number, number] };
      });
      const torn = (x: Ctx) => flaps.forEach((f, i) => { if (i) x.lineTo(...f.a); else x.moveTo(...f.a); x.lineTo(...f.l); x.lineTo(...f.q); });
      ctx.save();
      if (hole > 1) { ctx.beginPath(); ctx.rect(-D, -D, D * 2, D * 2); torn(ctx); ctx.closePath(); ctx.clip("evenodd"); }
      if (im) ctx.drawImage(im, -D / 2, -D / 2, D, D);
      for (const b of beats) {
        const u = span(open, b, b + 0.17);
        if (u <= 0 || u >= 1) continue;
        for (const [o, c] of [[0, "rgba(255,252,240,"], [9, "rgba(80,40,10,"]] as const) { ctx.lineWidth = 16 * (1 - u) + 2; ctx.strokeStyle = `${c}${0.55 * (1 - u)})`; ctx.beginPath(); ctx.arc(0, 0, Math.max(0, u * D * 0.4 - o), 0, TAU); ctx.stroke(); }
      }
      ctx.restore();
      if (hole > 1) {
        for (const f of flaps) {
          const [nx, ny] = [(f.q[1] - f.l[1]) * 0.16, (f.l[0] - f.q[0]) * 0.16];
          ctx.beginPath();
          ctx.moveTo(...f.l);
          ctx.quadraticCurveTo(f.mid[0] - nx, f.mid[1] - ny, ...f.q);
          ctx.quadraticCurveTo(lerp(f.q[0], f.tip[0], 0.55) + (f.q[0] - f.l[0]) * 0.1, lerp(f.q[1], f.tip[1], 0.55) + (f.q[1] - f.l[1]) * 0.1, ...f.tip);
          ctx.quadraticCurveTo(lerp(f.l[0], f.tip[0], 0.55) - (f.q[0] - f.l[0]) * 0.1, lerp(f.l[1], f.tip[1], 0.55) - (f.q[1] - f.l[1]) * 0.1, ...f.l);
          ctx.closePath();
          const g = ctx.createLinearGradient(...f.mid, ...f.tip);
          g.addColorStop(0, "#8d7048");
          g.addColorStop(0.16, "#fffaf0");
          g.addColorStop(0.5, "#e2cfac");
          g.addColorStop(1, "#b99d74");
          ctx.shadowColor = "rgba(40,16,0,.6)";
          ctx.shadowBlur = 20 * st.scale;
          ctx.shadowOffsetY = 8 * st.scale;
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowColor = "transparent";
        }
      }
      ctx.restore();
      // what was lying on the skin jumps with every beat
      for (const d of dust) for (const b of beats) {
        const u = span(open, b, b + 0.3);
        if (u <= 0 || u >= 1) continue;
        ctx.globalAlpha = (1 - u) * 0.9;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(d.a) * d.d * D * (1 + u * 0.5), cy + Math.sin(d.a) * d.d * D - Math.sin(Math.PI * u) * 260 * d.v, d.s, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (open < 0.4) k.foot(ctx, 0.62, 0.7 * (1 - span(open, 0.2, 0.4)));
    },
  };
};

/** A flame on a wick: a blue root, a white heart, and a tip that never holds still. */
function burning(ctx: Ctx, x: number, y: number, h: number, t: number) {
  const lean = Math.sin(t * 7.3) * 0.08 + Math.sin(t * 12.7) * 0.05;
  const s = h * (1 + Math.sin(t * 9.1) * 0.07);
  light(ctx, x, y - s * 0.4, h * 2.4, "#ff9a35", 0.5);
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.translate(x, y);
  ctx.transform(1, 0, -lean, 1, 0, 0);
  for (const [w, q, c, a] of [[0.34, 1, "#ff7a18", 0.75], [0.25, 0.86, "#ffb43c", 0.9], [0.15, 0.66, "#fff2c4", 1]] as const) {
    const g = ctx.createLinearGradient(0, 0, 0, -s * q);
    g.addColorStop(0, alpha(mix(c, "#3a6cff", 0.5), a * 0.25));
    g.addColorStop(0.3, alpha(c, a));
    g.addColorStop(1, alpha(c, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * w * 1.1, -s * 0.12, -s * w * 0.72, -s * 0.46, 0, -s * q);
    ctx.bezierCurveTo(s * w * 0.72, -s * 0.46, s * w * 1.1, -s * 0.12, 0, 0);
    ctx.fill();
  }
  ctx.restore();
}

/** A tray of five lamps, circled. The light it leaves behind is the way in. */
export const aarti: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx } = k;
  const back = room(card, st, hero, k, 0.8, 0.45);
  const cy = H * (k.tall ? 0.43 : 0.4);
  const size = Math.min(W * 0.84, H * 0.62);
  const tray = lifted(kit.tex.aarti, k.px(size), 0.05, 0.05, 0.6);
  const orbit = Math.min(W, H) * (k.tall ? 0.3 : 0.24);
  // the five wicks on the tray, as a share of its picture
  const wicks = [[-0.215, -0.115], [0.215, -0.115], [-0.122, -0.19], [0.122, -0.19], [0, -0.045]];
  const pos = (a: number): [number, number] => [cx + Math.sin(a) * orbit, cy + orbit * 0.5 - Math.cos(a) * -orbit * 0.9 - orbit * 0.5];
  return {
    plate: { y: k.tall ? 0.85 : 0.89, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.74 },
    flood: (o) => 0.6 * Math.sin(Math.PI * span(o, 0.45, 1)),
    draw(ctx, open, t) {
      const round = ease(span(open, 0, 0.6));
      const grow = ease(span(open, 0.5, 1));
      const reach = Math.hypot(W, H) * 0.75;
      const outside = () => { fill(ctx, st, back); k.foot(ctx, 0.62, 0.7); };
      k.iris(ctx, st, cx, cy, grow > 0 ? grow * grow * reach : 0, "#ffcf7a", outside);
      const a = Math.sin(t * 0.6) * 0.12 + round * TAU;
      // light hangs in the air where the flames have been
      const fade = 1 - span(open, 0.62, 0.86);
      if (round > 0 && fade > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const n = 90;
        for (let i = 0; i < n; i++) {
          const q = i / n;
          if (q > round) break;
          const [x, y] = pos(q * TAU);
          const late = clamp(1 - (round - q) * 0.45);
          const wide = 1 + grow * 3;
          const [ex, ey] = [cx + (x - cx) * wide, cy + (y - cy) * wide];
          ctx.globalAlpha = 0.2 * late * fade;
          for (const [s, c] of [[190, "#ff8a2a"], [70, "#ffe2a0"]] as const) ctx.drawImage(sprite(c), ex - s, ey - 70 - s, s * 2, s * 2);
        }
        ctx.restore();
      }
      const gone = ease(span(open, 0.56, 0.86));
      if (gone >= 1) return;
      const [x, y0] = pos(a);
      const y = y0 + 40 + gone * H * 0.9;
      light(ctx, x, y - 80, size * 0.75, "#ffae55", 0.34);
      put(ctx, tray, x, y, size, { turn: Math.sin(a) * 0.05, ay: 0.44 });
      const order = [2, 3, 0, 1, 4];
      for (const i of order) burning(ctx, x + wicks[i][0] * size, y + (wicks[i][1] + 0.0) * size * 0.87, size * 0.15, t + i * 1.7);
    },
  };
};

/** A temple bell. Every stroke sends out a ring, and the picture comes in behind it. */
export const bell: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const back = room(card, st, hero, k, 0.66, 0.4);
  const hh = k.tall ? H * 0.66 : H * 0.86;
  const w = hh * 0.86;
  const im = lifted(kit.tex.bell, px(w), 0.04, 0.03, 0.6);
  const cy = hh * 0.62;
  const strokes = [0.06, 0.27, 0.48];
  return {
    plate: { y: k.tall ? 0.8 : 0.89, max: Math.min(W * 0.84, 1000), on: "dark", scale: k.tall ? 1 : 0.74 },
    flood: (o) => 0.45 * Math.sin(Math.PI * span(o, 0.05, 1)),
    draw(ctx, open, t) {
      const reach = Math.hypot(W, H) * 0.78;
      let r = 0;
      strokes.forEach((s, i) => { r += [0.13, 0.25, 0.68][i] * ease(span(open, s, [0.24, 0.45, 1][i])); });
      k.iris(ctx, st, cx, cy, r * reach, mix(k.gold, "#fff0cc", 0.5), () => { fill(ctx, st, back); k.foot(ctx, 0.55, 0.75); });
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const s of strokes) for (const late of [0, 0.045, 0.09]) {
        const u = span(open, s + late, s + late + 0.42);
        if (u <= 0 || u >= 1) continue;
        ctx.strokeStyle = alpha(mix(k.gold, "#fff6dd", 0.55), 0.5 * (1 - u) ** 1.5);
        ctx.lineWidth = 3 + 26 * (1 - u) * (late ? 0.3 : 1);
        ctx.beginPath();
        ctx.arc(cx, cy, 120 + u * reach * 0.9, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
      const lift = ease(span(open, 0.58, 0.88));
      if (lift >= 1) return;
      const swing = Math.sin(t * 1.05) * 0.018 + Math.sin(span(open, 0, 0.63) * TAU * 3) * 0.26 * (1 - span(open, 0.1, 0.7) * 0.6) * Math.min(1, open * 12) * (open < 0.63 ? 1 : 0);
      put(ctx, im, cx, -24 - lift * hh * 1.1, w, { turn: swing, ay: 0 });
    },
  };
};

/** A heap of glass bangles on velvet, pushed to either side. */
export const bangles: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const p = card.palette;
  const size = k.tall ? 400 : 360;
  const skins = [1, 2, 3, 4].map((n) => lifted(kit.tex[`bangle-${n}` as "bangle-1"], k.px(size), 0.035, 0.03, 0.75));
  const r = rngFrom(card.seed ?? 7);
  const step = 128;
  const list: { x: number; y: number; n: number; turn: number; s: number; go: number; z: number }[] = [];
  for (let y = -40; y < H + 80; y += step) for (let x = -40; x < W + 80; x += step) list.push({ x: x + (r() - 0.5) * 120, y: y + (r() - 0.5) * 120, n: [0, 0, 1, 2, 3][Math.floor(r() * 5)], turn: r() * TAU, s: 0.82 + r() * 0.34, go: r(), z: r() });
  list.sort((a, b) => a.z - b.z);
  const [cloth, x] = canvas(W / 2, H / 2);
  x.fillStyle = mix(p.deep, "#12030c", 0.35);
  x.fillRect(0, 0, cloth.width, cloth.height);
  if (kit.tex.velvet) { x.globalCompositeOperation = "overlay"; x.globalAlpha = 0.5; x.drawImage(kit.tex.velvet, 0, 0, cloth.width, cloth.height); }
  return {
    plate: { y: 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.4 * Math.sin(Math.PI * span(o, 0.1, 1)),
    draw(ctx, open, t) {
      fill(ctx, st, cloth, 1 - span(open, 0.16, 0.52));
      for (const b of list) {
        const side = b.x < k.cx ? -1 : 1;
        const near = 1 - Math.abs(b.x - k.cx) / k.cx;
        const at = 0.02 + (1 - near) * 0.18 + b.go * 0.1;
        const e = span(open, at, at + 0.62);
        if (e >= 1) continue;
        const d = ease(e) * (W * 0.5 + size) * side;
        // each one rolls as far as it travels
        put(ctx, skins[b.n], b.x + d, b.y + Math.sin(e * 6 + b.turn) * 20 * e + Math.sin(t * 0.7 + b.turn) * 2, size * b.s, { turn: b.turn + d / (size * 0.38) + Math.sin(t * 0.5 + b.turn) * 0.015 });
      }
      const g = Math.max(0, Math.sin(t * 0.9)) ** 5 * (1 - span(open, 0, 0.3));
      if (g > 0.02) light(ctx, W * (0.2 + ((t * 0.13) % 0.6)), H * (0.25 + ((t * 0.21) % 0.5)), 190, "#fff6e0", g * 0.5);
    },
  };
};

/** Gold coins piled over everything. They tip, and pour. */
export const coins: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const size = 236;
  const faces = [0, 1, 2, 3].map((n) => lifted(kit.tex[`coin-${n}` as "coin-0"], k.px(size), 0.05, 0.04, 0.7));
  const r = rngFrom(card.seed ?? 3);
  const list: { x: number; y: number; n: number; turn: number; s: number; go: number; z: number; f: number }[] = [];
  for (let y = -30; y < H + 60; y += 96) for (let x = -30; x < W + 60; x += 102) list.push({ x: x + (r() - 0.5) * 70, y: y + (r() - 0.5) * 70, n: [0, 0, 0, 1, 1, 2][Math.floor(r() * 6)], turn: r() * TAU, s: 0.86 + r() * 0.28, go: r(), z: r(), f: r() * TAU });
  list.sort((a, b) => a.z - b.z);
  const glints = list.filter((_, i) => i % 9 === 0);
  return {
    plate: { y: 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.5 * Math.sin(Math.PI * span(o, 0.1, 1)),
    draw(ctx, open, t) {
      const back = 1 - span(open, 0.12, 0.45);
      if (back > 0) { ctx.save(); ctx.globalAlpha *= back; ctx.fillStyle = vgrad(ctx, 0, H, [[0, "#4a2a06"], [1, "#1d0f02"]]); ctx.fillRect(0, 0, W, H); ctx.restore(); }
      for (const c of list) {
        // the bottom of the heap goes first and the rest follows it down
        const at = Math.max(0, 1 - c.y / H) * 0.34 + c.go * 0.1;
        const e = span(open, at, at + 0.52);
        if (e >= 1) continue;
        const fall = e * e * (H + 420);
        const spin = e * (5 + c.go * 7);
        const tilt = Math.abs(((c.n / 3 + spin) % 2) - 1);
        const face = e > 0.02 ? faces[Math.min(3, Math.floor((1 - tilt) * 4))] : faces[c.n];
        put(ctx, face, c.x + Math.sin(c.f) * e * 120, c.y + fall, size * c.s * (1 + e * 0.25), { turn: c.turn + e * 3 * Math.sin(c.f) });
      }
      for (const c of glints) {
        const g = Math.max(0, Math.sin(t * 1.5 + c.f * 3)) ** 14 * (1 - span(open, 0, 0.2));
        if (g < 0.03) continue;
        light(ctx, c.x, c.y, 120, "#fff4cf", g * 0.8);
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha *= g;
        for (const [a, b] of [[90, 5], [5, 90]]) ctx.drawImage(sprite("#ffffff"), c.x - a, c.y - b, a * 2, b * 2);
        ctx.restore();
      }
    },
  };
};

/** A chariot wheel before its painted cloth. The rope goes tight, and it rolls. */
export const wheel: Open = (card, st, kit, _hero, k) => {
  const { W, H } = st;
  const { cx, px } = k;
  const p = card.palette;
  const cy = H * (k.tall ? 0.43 : 0.44);
  const D = k.tall ? W * 0.98 : H * 0.8;
  const [red, gold] = [mix(p.bloom[0], "#a3120c", 0.45), mix(p.bloom[1], "#f2b21c", 0.6)];
  const wide = W * 1.7;
  const [cloth, x] = canvas(px(wide), px(H));
  x.scale(st.scale, st.scale);
  const band = 150;
  for (let a = 0, i = 0; a < wide; a += band, i++) { x.fillStyle = i % 2 ? gold : red; x.fillRect(a, 0, band + 1, H); }
  // appliqué along the top and the foot: a row of petals, each sewn down
  for (const [y, s] of [[H * 0.06, 1], [H * 0.9, 1]] as const) {
    x.fillStyle = mix(p.deep, "#0d1020", 0.35);
    x.fillRect(0, y - 74, wide, 148);
    for (let a = 75; a < wide; a += band) {
      x.save();
      x.translate(a, y);
      x.shadowColor = "rgba(0,0,0,.5)";
      x.shadowBlur = 8 * st.scale;
      for (let n = 0; n < 8; n++) { x.rotate(TAU / 8); x.fillStyle = n % 2 ? "#fdf6e6" : gold; x.beginPath(); x.ellipse(0, -32 * s, 13, 25, 0, 0, TAU); x.fill(); }
      x.fillStyle = red;
      x.beginPath();
      x.arc(0, 0, 14, 0, TAU);
      x.fill();
      x.restore();
    }
    for (const o of [-74, 66]) { x.fillStyle = gold; x.fillRect(0, y + o, wide, 8); }
  }
  if (kit.tex.velvet) { x.globalCompositeOperation = "hard-light"; x.globalAlpha = 0.5; for (let a = 0; a < wide; a += H * 0.8) x.drawImage(kit.tex.velvet, a, 0, H * 0.8 + 1, H); x.globalAlpha = 1; }
  if (kit.tex.linen) { x.globalCompositeOperation = "multiply"; x.globalAlpha = 0.55; for (let a = 0; a < wide; a += 700) for (let b = 0; b < H; b += 700) x.drawImage(kit.tex.linen, a, b, 701, 701); x.globalAlpha = 1; }
  x.globalCompositeOperation = "multiply";
  x.fillStyle = vgrad(x, 0, H, [[0, "#8a6a66"], [0.35, "#ffffff"], [1, "#5a3a40"]]);
  x.fillRect(0, 0, wide, H);
  const im = lifted(kit.tex.rath, px(D), 0.05, 0.035, 0.8);
  const rope = along(kit.tex.rope, px(130), px(W * 0.9));
  return {
    plate: { y: k.tall ? 0.79 : 0.9, max: Math.min(W * 0.72, 860), on: "paper", scale: k.tall ? 1 : 0.72 },
    flood: (o) => 0.35 * Math.sin(Math.PI * o),
    draw(ctx, open, t) {
      const pull = Math.sin(Math.PI * span(open, 0, 0.16)) * 0.03;
      const e = ease(span(open, 0.1, 1)) ** 1.15;
      const go = e * (W + D * 0.95);
      const edge = go <= 0 ? 0 : cx + go - D * 0.5 + D * 0.5;
      if (e < 1) {
        const from = e > 0 ? Math.max(0, edge - cx * (1 - span(open, 0.1, 0.34))) : 0;
        ctx.save();
        ctx.beginPath();
        ctx.rect(from, 0, W - from + 10, H);
        ctx.clip();
        ctx.drawImage(cloth, e * W * 0.16 - 60, 0, wide, H);
        if (from > 0) { const g = ctx.createLinearGradient(from, 0, from + 190, 0); g.addColorStop(0, "rgba(20,4,0,.75)"); g.addColorStop(0.12, "rgba(255,230,190,.3)"); g.addColorStop(0.35, "rgba(20,4,0,.4)"); g.addColorStop(0.6, "rgba(255,230,190,.14)"); g.addColorStop(1, "rgba(20,4,0,0)"); ctx.fillStyle = g; ctx.fillRect(from, 0, 200, H); }
        ctx.restore();
      }
      const wx = cx + go - pull * 300;
      const turn = Math.sin(t * 0.6) * 0.01 - pull * 0.6 + go / (D * 0.43);
      const tight = span(open, 0, 0.12);
      if (rope && e < 1) for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate(wx + D * 0.03, cy + (i ? 12 : -6)); ctx.rotate(lerp(0.5, 0.2, tight) + i * 0.05 + Math.sin(t * 0.8 + i) * 0.012 * (1 - tight)); ctx.drawImage(rope, 0, -65, W * 0.9, 130); ctx.restore(); }
      put(ctx, im, wx, cy, D * (1 + e * 0.12), { turn });
    },
  };
};
