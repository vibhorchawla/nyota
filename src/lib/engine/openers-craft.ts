/** Openings made of cloth and flowers. Fire, leaf, sunlight and eyes are in `openers-craft2`; page, glass, chalk and tiles in `openers-craft3`. */
import { mix } from "../card";
import { grainIn, hills, thrown, type Open } from "./craft-tools";
import { canvas, clamp, ease, easeOut, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { petal } from "./petal";
import type { Picture } from "./photo";

export { bananaleaf, embers, eyes, sunrise } from "./openers-craft2";
export { duster, palmleaf, panes, tiles } from "./openers-craft3";

/* ---------- the flag ---------- */
function tricolour(px: number, weave: Picture | undefined): HTMLCanvasElement {
  const h = Math.max(60, px);
  const [c, x] = canvas(h * 1.5, h);
  const w = c.width;
  ["#f2801e", "#f6f3ea", "#12803a"].forEach((col, i) => { x.fillStyle = col; x.fillRect(0, (i * h) / 3, w, h / 3 + 1); });
  const r = (h / 3) * 0.4625;
  x.translate(w / 2, h / 2);
  x.strokeStyle = x.fillStyle = "#0a1172";
  x.lineWidth = r * 0.085;
  x.beginPath();
  x.arc(0, 0, r * 0.955, 0, TAU);
  x.stroke();
  for (let i = 0; i < 24; i++) {
    x.save();
    x.rotate((i / 24) * TAU);
    x.beginPath();
    x.moveTo(0, r * 0.1);
    x.lineTo(r * 0.036, r * 0.5);
    x.lineTo(0, r * 0.92);
    x.lineTo(-r * 0.036, r * 0.5);
    x.fill();
    x.rotate(TAU / 48);
    x.beginPath();
    x.arc(0, r * 0.9, r * 0.038, 0, TAU);
    x.fill();
    x.restore();
  }
  x.beginPath();
  x.arc(0, 0, r * 0.17, 0, TAU);
  x.fill();
  x.setTransform(1, 0, 0, 1, 0, 0);
  grainIn(x, weave, w, h, h * 0.5, "multiply", 0.3);
  grainIn(x, weave, w, h, h * 0.5, "soft-light", 0.4);
  // hems down both ends
  x.fillStyle = "rgba(60,30,10,.16)";
  x.fillRect(h * 0.02, 0, h * 0.004, h);
  x.fillRect(w - h * 0.02, 0, h * 0.004, h);
  return c;
}
/** The same cloth gathered along the pole and pinched by its cord. */
function furled(weave: Picture | undefined): HTMLCanvasElement {
  const [w, h] = [225, 630];
  const [c, x] = canvas(w, h, true);
  const im = x.createImageData(w, h);
  const bands = [[242, 128, 30], [248, 244, 234], [18, 128, 58]];
  const n = hills(w, h, 4, 4, 3);
  for (let j = 0; j < h; j++) {
    const v = j / h;
    const ends = Math.min(1, v * 7) ** 0.6 * (0.8 + 0.2 * Math.min(1, (1 - v) * 4));
    const pinch = 1 - 0.44 * Math.exp(-(((v - 0.44) / 0.045) ** 2)) - 0.2 * Math.exp(-(((v - 0.44) / 0.15) ** 2));
    const half = 78 * ends * pinch * (1 + 0.06 * Math.sin(v * 9 + 1));
    for (let i = 0; i < w; i++) {
      const u = (i - w / 2 + Math.sin(v * 4) * 6) / half;
      if (!(Math.abs(u) <= 1)) continue;
      const q = j * w + i;
      // soft folds run down the cloth and draw together at the cord; cotton, so no shine
      const bend = Math.asin(u) + Math.sin(v * 4.2) * 0.3 + (n[q] - 0.5) * 1.5;
      const f = Math.sin(bend * 7) * 0.5 + 0.5;
      const fine = Math.sin(bend * 17 + v * 3);
      const lit = (0.7 + 0.3 * Math.sqrt(1 - u * u)) * (0.76 + f ** 0.7 * 0.28 + fine * 0.035 - Math.max(0, u) * 0.16) - 0.16 * Math.exp(-(((v - 0.44) / 0.03) ** 2));
      const at = v * 3 + Math.sin(bend * 7) * 0.035 + (n[q] - 0.5) * 0.25;
      const b = clamp(Math.floor(at), 0, 2);
      const mixing = clamp((at - b - 0.97) / 0.03) * (b < 2 ? 1 : 0);
      const shade = [lit, lit ** 1.06, lit ** 1.1];
      for (let m = 0; m < 3; m++) im.data[q * 4 + m] = Math.min(255, lerp(bands[b][m], bands[Math.min(2, b + 1)][m], mixing) * shade[m]);
      im.data[q * 4 + 3] = 255 * clamp((1 - Math.abs(u)) * half * 0.6) * clamp((0.972 - 0.012 * u * u + 0.005 * Math.sin(u * 7) - v) * h * 0.5);
    }
  }
  x.putImageData(im, 0, 0);
  x.save();
  x.globalCompositeOperation = "source-atop";
  x.globalAlpha = 0.12;
  if (weave) for (let a = 0; a < h; a += w) x.drawImage(weave, 0, a, w, w);
  x.restore();
  return c;
}
/** A flag gathered at its cord. Pull it: petals fall, the cloth runs out, fills the sky and flies on. */
export const flag: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { tall } = k;
  const h0 = tall ? 430 : 340;
  const w0 = h0 * 1.5;
  const poleTop = H * (tall ? 0.15 : 0.13);
  const Z = Math.max((H * 1.5) / h0, (W * 1.45) / w0);
  const cloth = tricolour(Math.min(1300, k.px(h0 * Z * 0.62)), kit.tex.linen);
  const bundle = furled(kit.tex.linen);
  const [sky, s] = canvas(k.px(W) / 2, k.px(H) / 2);
  s.fillStyle = vgrad(s, 0, sky.height, [[0, "#2f68a8"], [0.4, "#86b2d4"], [0.6, "#e6d3bd"], [0.68, "#f6c795"], [1, "#f0b988"]]);
  s.fillRect(0, 0, sky.width, sky.height);
  // low hills in the early haze, each nearer and darker than the last
  const land = hills(256, 4, 9, 33, 5);
  const [ridge, rg] = canvas(sky.width, sky.height);
  ([[0.66, 0.05, "#b3a3a6"], [0.69, 0.06, "#7c7f8c"], [0.735, 0.05, "#3f5458"], [0.755, 0.03, "#1d322f"]] as const).forEach(([y, amp, col], i) => {
    const c = i < 3 ? s : rg;
    c.fillStyle = vgrad(c, sky.height * (y - 0.03), sky.height * (y + 0.16), [[0, col], [1, mix(col, i < 3 ? "#e8c3a4" : "#081211", i < 3 ? 0.3 : 0.8)]]);
    c.beginPath();
    c.moveTo(0, sky.height);
    for (let a = 0; a <= 64; a++) c.lineTo((a / 64) * sky.width, sky.height * (y - amp * (land[i * 256 + Math.min(255, Math.round(a * (i === 3 ? 3 : 2.4)))] - 0.35)));
    c.lineTo(sky.width, sky.height);
    c.fill();
  });
  const puffs = (["cloud1", "cloud2"] as const).flatMap((n) => (kit.tex[n] ? [k.tinted(kit.tex[n], "#f4ece6", k.px(700), k.px(700), true)] : []));
  const r = rngFrom(9);
  const petals = [petal("#f59a2e", "#c9560c"), petal("#fff6ea", "#e2cdb8"), petal("#d3244f", "#8c0f30"), petal("#f7b52c", "#d97d10")];
  const burst = thrown(Array.from({ length: k.px(1) > 0 ? 90 : 46 }, (_, i) => ({ a: r() * TAU, v: 0.12 + r() ** 0.7 * 0.6, s: 24 + r() * 34, f: r() * TAU, c: i })), petals, W / 2, poleTop + h0 * 0.5, Math.max(W, H) * 0.62);
  const cols = st.scale < 0.4 ? 70 : 130;
  const [sw, sh] = [72, 20];
  const [shade, sx] = canvas(sw, sh);
  const [lit, lx] = canvas(cloth.width, cloth.height);
  const px = sx.createImageData(sw, sh);
  const fold = (u: number, v: number, t: number, loose: number) => Math.max(Math.max(0, u) ** 0.7, loose) * (Math.sin(u * 7.2 - t * 3.3 + v * 1.5) + 0.42 * Math.sin(u * 13.5 - t * 4.9 - v * 2.2 + 1) + 0.16 * Math.sin(u * 25 - t * 6 + v * 5));
  /** Cloth running out from the pole; `out` is how much of it is free. */
  const wave = (ctx: Ctx, out: number, t: number, loose: number) => {
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
      const [u, v] = [i / (sw - 1), j / (sh - 1)];
      const d = (fold(u + 0.015, v, t, loose) - fold(u - 0.015, v, t, loose)) * 2.3 + (fold(u, v + 0.05, t, loose) - fold(u, v - 0.05, t, loose)) * 1.2;
      const q = (j * sw + i) * 4;
      const a = d > 0 ? d * 0.5 : -d * 0.9;
      px.data.set(d > 0 ? [255, 248, 228] : [32, 14, 24], q);
      px.data[q + 3] = 255 * clamp(a * 0.95, 0, 0.62);
    }
    sx.putImageData(px, 0, 0);
    // shaded flat first, so that the strips can overlap without a seam
    lx.drawImage(cloth, 0, 0);
    lx.drawImage(shade, 0.5, 0.5, sw - 1, sh - 1, 0, 0, lit.width, lit.height);
    let x = 0;
    for (let i = 0; i < cols; i++) {
      const u = i / cols;
      const d = (fold(u + 0.02, 0.5, t, loose) - fold(u - 0.02, 0.5, t, loose)) * 25 * 0.05;
      const step = (w0 / cols) * out * Math.sqrt(Math.max(0.12, 1 - Math.min(0.88, d * d)));
      const near = 1 + 0.055 * fold(u, 0.5, t, loose);
      const y = h0 * (0.035 * Math.sin(u * 5 - t * 2.6) * Math.max(u, loose) + (1 - out) * u * 0.55 + 0.02 * u);
      const hh = h0 * near;
      ctx.drawImage(lit, (i * lit.width) / cols, 0, lit.width / cols, lit.height, x, y - (hh - h0) / 2, step + 0.5, hh);
      x += step;
    }
  };
  return {
    plate: { y: tall ? 0.82 : 0.88, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.8 },
    flood: () => 0,
    draw(ctx, open, t) {
      const gone = span(open, 0.42, 0.52);
      const near = ease(span(open, 0.17, 0.52));
      const off = span(open, 0.48, 0.81);
      const fly = off * off * (2.2 - 1.2 * off);
      const out = easeOut(span(open, 0.07, 0.36));
      const T = t + open * 2.2;
      const base = ctx.getTransform();
      if (gone < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - gone;
        ctx.drawImage(sky, 0, 0, W, H);
        light(ctx, W * 0.86, H * 0.7, Math.max(W, H) * 0.5, "#ffcf94", 0.3);
        if (puffs.length) [[0.2, 0.26, 1.15, 0.5], [0.85, 0.14, 0.9, 0.6], [0.62, 0.52, 1.35, 0.42], [0.1, 0.64, 1.5, 0.5], [1.02, 0.72, 1.3, 0.5]].forEach(([a, b, z, o], i) => {
          const size = 620 * z;
          const x = ((((a * W + t * (5 + i * 2) + size) % (W + size * 2)) + W + size * 2) % (W + size * 2)) - size;
          ctx.save();
          ctx.globalAlpha *= o;
          ctx.drawImage(puffs[i % puffs.length], x - size * 0.5, b * H - size * 0.4, size * 1.5, size * 0.9);
          ctx.restore();
        });
        ctx.restore();
      }
      if (off >= 1) return;
      // the camera goes in on the cloth, which then sails past it
      const z = lerp(1, Z, near);
      const px0 = lerp(W / 2 - 40 * (1 - out), W / 2 - w0 * 0.47 * z, Math.max(near, out * 0.35));
      const py0 = lerp(poleTop, H / 2 - h0 * 0.52 * z, near);
      ctx.save();
      if (fly > 0) {
        ctx.translate(W * 1.75 * fly + H * 0.2 * fly, -H * 0.3 * fly);
        ctx.rotate(-0.16 * ease(off));
      }
      ctx.translate(px0, py0);
      ctx.scale(z, z);
      if (off <= 0.02 && near < 0.95) {
        const poleA = 1 - span(near, 0.6, 0.95);
        ctx.save();
        ctx.globalAlpha *= poleA;
        const g = ctx.createLinearGradient(-17, 0, 1, 0);
        for (const [o, c] of [[0, "#8d8478"], [0.25, "#ffffff"], [0.5, "#d9d2c6"], [1, "#6a6258"]] as const) g.addColorStop(o, c);
        ctx.fillStyle = g;
        ctx.fillRect(-16, -34, 15, H * 1.2);
        const b = ctx.createRadialGradient(-13, -56, 2, -8, -50, 20);
        b.addColorStop(0, "#fff7d2");
        b.addColorStop(0.4, "#e6b34a");
        b.addColorStop(1, "#6e430c");
        ctx.fillStyle = b;
        ctx.beginPath();
        ctx.arc(-8, -50, 19, 0, TAU);
        ctx.fill();
        // the cord, slack and stirring; it drops away when it is pulled
        ctx.strokeStyle = "rgba(250,244,230,.95)";
        ctx.lineWidth = 3;
        const sway = Math.sin(t * 1.2) * 9;
        const pull = span(open, 0, 0.1);
        ctx.beginPath();
        ctx.moveTo(-22, -24);
        ctx.bezierCurveTo(-34, h0 * 0.5, -30 + sway, h0 * 0.9, -26, H * 1.1);
        ctx.stroke();
        if (pull < 1) {
          ctx.globalAlpha *= 1 - pull;
          ctx.translate(0, pull * 120);
          ctx.beginPath();
          ctx.moveTo(40, h0 * 0.47);
          ctx.bezierCurveTo(70 + sway, h0 * 0.62, 20, h0 * 0.8, 52 + sway, h0 * 1.06);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (gone < 1) {
        ctx.save();
        ctx.setTransform(base);
        ctx.globalAlpha *= 1 - gone;
        ctx.translate(0, near * H * 0.4);
        ctx.drawImage(ridge, 0, 0, W, H);
        ctx.restore();
      }
      const wrap = 1 - span(open, 0.07, 0.12);
      if (out > 0.02) {
        wave(ctx, out, T, ease(off));
      }
      if (wrap > 0) {
        ctx.save();
        ctx.globalAlpha *= wrap;
        ctx.translate(0, 4);
        ctx.transform(1, 0, Math.sin(t * 1.1) * 0.018, 1, 0, 0);
        const fat = 1 + (1 - wrap) * 0.5;
        ctx.drawImage(bundle, -34, 0, h0 * 0.36 * fat, h0);
        ctx.strokeStyle = "#f6ecd6";
        ctx.lineWidth = 5;
        for (const d of [0, 7, 14]) { ctx.beginPath(); ctx.moveTo(10, h0 * 0.425 + d); ctx.quadraticCurveTo(44, h0 * 0.44 + d, 74, h0 * 0.425 + d); ctx.stroke(); }
        ctx.strokeStyle = "rgba(80,50,20,.5)";
        ctx.lineWidth = 1.5;
        for (const d of [3.5, 10.5, 17]) { ctx.beginPath(); ctx.moveTo(10, h0 * 0.425 + d); ctx.quadraticCurveTo(44, h0 * 0.44 + d, 74, h0 * 0.425 + d); ctx.stroke(); }
        ctx.restore();
      }
      ctx.restore();
      burst(ctx, span(open, 0.07, 0.95), t);
    },
  };
};

/* ---------- a carpet of flowers ---------- */
/** The photographed flower carpet seen straight down, its missing edges laid again from its own sides. Radius 1.42 of the star. */
function carpet(im: Picture, size: number): HTMLCanvasElement {
  const R = size / 2 / 1.42;
  const k = im.naturalHeight / 360;
  const shift = 246 * k - (480 * k - im.naturalWidth) / 2;
  const [flat, x] = canvas(size, size);
  const c = size / 2;
  for (let y = 0; y < size; y += 2) {
    const z = ((y - c) / R) * 0.1502;
    if (Math.abs(z) > 0.177) continue;
    const u = 1 / (1 / 1105 - z / 1245);
    const u2 = 1 / (1 / 1105 - (z + (2 / R) * 0.1502) / 1245);
    const half = (c / R) * 0.1502 * u * k;
    x.drawImage(im, shift - half, (u - 953) * k, half * 2, Math.max(0.5, (u2 - u) * k), 0, y, size, 2.6);
  }
  const [out, o] = canvas(size, size);
  const r = rngFrom(12);
  const ragged = (rad: number, j: number) => { const p = new Path2D(); for (let i = 0; i < 260; i++) { const a = (i / 260) * TAU; const q = rad * R * (1 - r() * j); p.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q); } p.closePath(); return p; };
  o.save();
  o.clip(ragged(1.42, 0.05));
  for (let i = 0; i < 4; i++) {
    o.save();
    o.translate(c, c);
    o.rotate((i * TAU) / 4);
    o.beginPath();
    o.moveTo(0, 0);
    o.arc(0, 0, size, -TAU / 8 - 0.01, TAU / 8 + 0.01);
    o.clip();
    o.drawImage(flat, -c, -c);
    o.restore();
  }
  o.restore();
  o.save();
  o.clip(ragged(1.15, 0.02));
  o.drawImage(flat, 0, 0);
  o.restore();
  return out;
}
const CUTS = [0.36, 0.95, 1.1, 1.27, 1.42];
export const pookalam: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall } = k;
  const cy = H * (tall ? 0.42 : 0.44);
  const D = Math.min(W * 0.96, H * 0.8);
  const px = Math.min(1500, k.px(D));
  const whole = kit.photos.pookalam ? carpet(kit.photos.pookalam, px) : canvas(px, px)[0];
  const unit = D / 2 / 1.42;
  // each ring is cut along the flowers, with the shade it drops when it lifts
  const rings = CUTS.map((r1, i) => {
    const r0 = i ? CUTS[i - 1] : 0;
    const [c, x] = canvas(px, px);
    const q = px / 2 / 1.42;
    const edge = (rad: number, seed: number) => { const j = rngFrom(seed); for (let n = 0; n <= 220; n++) { const a = ((n % 220) / 220) * TAU; const b = rad * q * (1 + (n % 220 ? (j() - 0.5) * 0.022 : 0)); x[n ? "lineTo" : "moveTo"](px / 2 + Math.cos(a) * b, px / 2 + Math.sin(a) * b); } x.closePath(); };
    x.save();
    x.beginPath();
    edge(i === CUTS.length - 1 ? 1.6 : r1, 40 + i);
    if (r0) edge(r0, 39 + i);
    x.clip("evenodd");
    x.drawImage(whole, 0, 0);
    x.restore();
    const [s, y] = canvas(120, 120);
    y.filter = "none";
    y.strokeStyle = "#000";
    for (const [w, a] of [[1.5, 0.2], [1.25, 0.25], [1, 0.35]] as const) { y.globalAlpha = a; y.lineWidth = Math.max(1, (r1 - r0) * 42.25 * w); y.beginPath(); y.arc(60, 60, ((r0 + r1) / 2) * 42.25, 0, TAU); y.stroke(); }
    return { c, s, r0, r1 };
  });
  const [floor, f] = canvas(k.px(W) / 1.5, k.px(H) / 1.5);
  const q = floor.width / W;
  f.fillStyle = "#6b241a";
  f.fillRect(0, 0, floor.width, floor.height);
  grainIn(f, kit.tex.stone, floor.width, floor.height, 1100 * q, "soft-light", 0.95);
  grainIn(f, kit.tex.stone, floor.width, floor.height, 1500 * q, "screen", 0.18);
  const g = f.createRadialGradient(cx * q, cy * q * 0.7, 0, cx * q, cy * q, Math.hypot(W, H) * 0.62 * q);
  g.addColorStop(0, "rgba(255,214,160,.34)");
  g.addColorStop(0.5, "rgba(80,20,10,0)");
  g.addColorStop(1, "rgba(14,2,4,.85)");
  f.fillStyle = g;
  f.fillRect(0, 0, floor.width, floor.height);
  const r = rngFrom(31);
  const loose = [petal("#f08a1c", "#b9500a"), petal("#f6c21e", "#cf8a0c"), petal("#c3183c", "#7c0b22"), petal("#fff4e2", "#e0c8ac")];
  // stray petals, each resting on its own shadow
  for (let i = 0; i < 120; i++) {
    const a = r() * TAU;
    const d = (D / 2) * (0.99 + r() ** 2.2 * 0.95);
    const s = (20 + r() * 20) * q;
    f.save();
    f.translate((cx + Math.cos(a) * d) * q, (cy + Math.sin(a) * d) * q);
    f.rotate(r() * TAU);
    f.globalAlpha = 0.5;
    f.drawImage(sprite("#000000"), -s * 0.62, -s * 0.5, s * 1.35, s * 1.35);
    f.globalAlpha = 1;
    f.drawImage(loose[i % 4], -s / 2, -s * 0.3, s, s * 0.62);
    f.restore();
  }
  const reach = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.03;
  const burst = thrown(Array.from({ length: 80 }, (_, i) => ({ a: r() * TAU, v: 0.15 + r() * 0.75, s: 22 + r() * 34, f: r() * TAU, c: i })), loose, cx, cy, Math.max(W, H) * 0.6);
  return {
    plate: { y: tall ? 0.8 : 0.9, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.62 },
    flood: (o) => 0.35 * Math.sin(Math.PI * span(o, 0.1, 0.8)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const e = ease(span(open, 0.1, 1)) ;
      const first = CUTS[0] * unit;
      const hole = first * Math.min(1, ease(span(open, 0.04, 0.24))) * (reach / first) ** e;
      const s = Math.max(1, hole / first);
      const gap = e * 190;
      const turn = ease(span(open, 0.06, 0.95)) * 1.9;
      const breath = Math.sin(t * 0.5) * 0.012;
      // the floor goes with the outermost ring
      ctx.save();
      const last = s > 1 || gap > 0 ? CUTS[4] * unit * 0.95 * s + gap * 4 : 0;
      ctx.beginPath();
      ctx.rect(-10, -10, W + 20, H + 20);
      if (open > 0) { ctx.moveTo(cx + last, cy); ctx.arc(cx, cy, Math.max(1, last), 0, TAU, true); }
      ctx.clip("evenodd");
      ctx.drawImage(floor, 0, 0, W, H);
      light(ctx, cx, cy, D * 0.7, "#ffe2b0", 0.1 + 0.03 * Math.sin(t * 0.9));
      ctx.globalAlpha *= 1 - span(open, 0, 0.3);
      k.foot(ctx, 0.62, 0.7);
      ctx.restore();
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        const z = s + (gap * i) / (((ring.r0 + ring.r1) / 2) * unit);
        if (ring.r0 * unit * z > reach) continue;
        const lift = span(open, 0.05, 0.3);
        ctx.save();
        ctx.translate(cx, cy);
        if (i === 0) {
          // the heart of it is lifted away as loose flowers
          ctx.globalAlpha *= 1 - span(open, 0.05, 0.2);
          ctx.scale(1 + lift * 0.5, 1 + lift * 0.5);
        } else ctx.scale(z, z);
        ctx.save();
        ctx.globalAlpha *= 0.55 + lift * 0.25;
        const d = 8 + lift * 30 / z;
        ctx.drawImage(ring.s, -D / 2 - 6 + d * 0.5, -D / 2 - 6 + d, D + 12, D + 12);
        ctx.restore();
        ctx.rotate((i % 2 ? turn : -turn) * (1 - i * 0.12) + breath * (i % 2 ? 1 : -1));
        ctx.drawImage(ring.c, -D / 2, -D / 2, D, D);
        ctx.restore();
      }
      burst(ctx, span(open, 0.05, 0.85), t);
    },
  };
};

/* ---------- a skirt full of mirrors ---------- */
type Tier = { img: HTMLCanvasElement; shade: HTMLCanvasElement; R: number; mirrors: { a: number; r: number; s: number; f: number }[] };
export const twirl: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall, gold } = k;
  const p = card.palette;
  const cy = H * (tall ? 0.43 : 0.47);
  const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const rich = (c: string) => mix(c, "#3a0418", 0.22);
  const sets: [number, number, number, [string, string], string][] = [
    [far * 0.56, far * 1.1, 46, [rich(p.bloom[0]), mix(rich(p.bloom[0]), p.deep, 0.5)], p.bloom[1]],
    [far * 0.3, far * 0.68, 38, [rich(p.bloom[1]), mix(rich(p.bloom[1]), p.bloom[0], 0.4)], p.bloom[0]],
    [far * 0.09, far * 0.4, 30, [mix(p.leaf, "#04302c", 0.35), mix(p.deep, p.leaf, 0.25)], p.bloom[1]],
  ];
  const r = rngFrom(17);
  const tiers = sets.map(([r0, r1, n, tones, thread]): Tier => {
    const k1 = Math.min(st.scale, 820 / r1);
    const S = Math.ceil(r1 * 2 * k1);
    const [c, x] = canvas(S, S);
    x.translate(S / 2, S / 2);
    x.scale(k1, k1);
    const twist = 0.16;
    const ray = (a: number, q: number) => [Math.cos(a + twist * (q / r1)) * q, Math.sin(a + twist * (q / r1)) * q] as const;
    const blade = (a: number, b: number) => { x.beginPath(); for (let i = 0; i <= 5; i++) x.lineTo(...ray(a, lerp(r0 * 0.9, r1, i / 5))); for (let i = 5; i >= 0; i--) x.lineTo(...ray(b, lerp(r0 * 0.9, r1, i / 5))); x.closePath(); };
    const step = TAU / n;
    for (let i = 0; i < n; i++) { blade(i * step, (i + 1) * step + 0.004); x.fillStyle = tones[i % 2]; x.fill(); }
    const mirrors: Tier["mirrors"] = [];
    const around = (rad: number, m: number, draw: (i: number) => void) => { for (let i = 0; i < m; i++) { x.save(); x.rotate((i / m) * TAU + twist * (rad / r1)); x.translate(rad, 0); draw(i); x.restore(); } };
    const line = (rad: number, w: number, col: string) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(0, 0, rad, 0, TAU); x.stroke(); };
    const mirror = (rad: number, m: number, s: number) => {
      const off = r();
      for (let i = 0; i < m; i++) mirrors.push({ a: ((i + off) / m) * TAU, r: rad, s, f: r() * TAU });
      for (const o of mirrors.slice(-m)) {
        x.save();
        x.rotate(o.a);
        x.translate(rad, 0);
        x.rotate(-o.a);
        // stitched all round, then a dull silver glass
        x.fillStyle = mix(thread, "#fff2c0", 0.2);
        for (let q = 0; q < 14; q++) { x.save(); x.rotate((q / 14) * TAU); x.beginPath(); x.ellipse(s * 1.22, 0, s * 0.34, s * 0.17, 0, 0, TAU); x.fill(); x.restore(); }
        const g = x.createLinearGradient(-s, -s, s, s);
        g.addColorStop(0, "#f4f7fa");
        g.addColorStop(0.35, "#8e9aa6");
        g.addColorStop(0.6, "#dfe6ec");
        g.addColorStop(1, "#4c5560");
        x.fillStyle = g;
        x.beginPath();
        x.arc(0, 0, s, 0, TAU);
        x.fill();
        x.strokeStyle = "rgba(30,10,20,.55)";
        x.lineWidth = s * 0.12;
        x.stroke();
        x.restore();
      }
    };
    const wide = r1 - r0;
    const u = wide / 100;
    const hem = r1 - u * 9;
    // gota at the hem, a row of mirrors, zigzags and little flowers up the cloth
    line(hem, u * 9, mix(gold, "#7a4a10", 0.15));
    line(hem - u * 5.6, u * 1.1, "#fff0c8");
    line(hem + u * 4.6, u * 0.8, "#fff0c8");
    around(hem, Math.round((hem * TAU) / (u * 7)), () => { x.fillStyle = "rgba(90,50,8,.6)"; x.beginPath(); x.moveTo(u * 3.4, 0); x.lineTo(0, u * 2); x.lineTo(-u * 3.4, 0); x.lineTo(0, -u * 2); x.fill(); });
    const zig = (rad: number, hgt: number, col: string) => { const m = Math.round((rad * TAU) / (hgt * 1.5)); x.strokeStyle = col; x.lineWidth = hgt * 0.22; x.beginPath(); for (let i = 0; i <= m * 2; i++) { const a = (i / (m * 2)) * TAU; const q = rad + (i % 2 ? hgt / 2 : -hgt / 2); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.stroke(); };
    zig(hem - u * 11, u * 6, mix(thread, "#ffffff", 0.1));
    line(hem - u * 15.5, u, gold);
    mirror(hem - u * 23, Math.round(((hem - u * 23) * TAU) / (u * 17)), u * 3.9);
    line(hem - u * 30.5, u, gold);
    zig(hem - u * 34, u * 4.4, "#fff3da");
    line(hem - u * 37.5, u * 1.6, mix(thread, "#ffffff", 0.05));
    const mid = hem - u * 50;
    if (mid > r0) around(mid, n, (i) => {
      const s = u * 5;
      x.fillStyle = i % 2 ? mix(thread, "#fff0b0", 0.25) : "#fff3da";
      for (let q = 0; q < 6; q++) { x.save(); x.rotate((q / 6) * TAU); x.beginPath(); x.ellipse(s * 0.75, 0, s * 0.62, s * 0.3, 0, 0, TAU); x.fill(); x.restore(); }
      x.fillStyle = gold;
      x.beginPath();
      x.arc(0, 0, s * 0.3, 0, TAU);
      x.fill();
    });
    if (hem - u * 64 > r0) mirror(hem - u * 64, Math.round(((hem - u * 64) * TAU) / (u * 24)), u * 3);
    // the cloth stands in pleats: each has a lit side, a turned edge and a dark valley
    for (let i = 0; i < n; i++) {
      const slices = 12;
      for (let s = 0; s < slices; s++) {
        const v = (s + 0.5) / slices;
        const lit = Math.sin(v * TAU * 0.5) ** 1.5 * 0.9 - 0.42 - (v > 0.8 ? (v - 0.8) * 2.6 : 0);
        const side = 0.22 * Math.cos(i * step + 2.3);
        const z = lit + side;
        blade((i + s / slices) * step, (i + (s + 1) / slices) * step + 0.003);
        x.fillStyle = z > 0 ? `rgba(255,238,210,${(z * 0.5).toFixed(3)})` : `rgba(22,0,14,${Math.min(0.85, -z * 1.15).toFixed(3)})`;
        x.fill();
      }
    }
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    grainIn(x, kit.tex.linen, S, S, 420, "multiply", 0.5);
    x.restore();
    // a scalloped hem
    x.globalCompositeOperation = "destination-in";
    x.beginPath();
    for (let i = 0; i <= n * 8; i++) { const a = (i / (n * 8)) * TAU; const q = r1 * (0.982 + 0.016 * Math.abs(Math.sin((a * n) / 2 - twist * n / 2))); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    x.arc(0, 0, r0 * 0.93, 0, TAU, true);
    x.fill("evenodd");
    const [shade, y] = canvas(160, 160);
    const g = y.createRadialGradient(80, 80, 80 * 0.74, 80, 80, 80);
    // a ring: whatever shows through the middle stays clear
    g.addColorStop(0, "rgba(10,0,8,0)");
    g.addColorStop(0.45, "rgba(10,0,8,.85)");
    g.addColorStop(1, "rgba(10,0,8,0)");
    y.fillStyle = g;
    y.fillRect(0, 0, 160, 160);
    return { img: c, shade, R: r1, mirrors };
  });
  // the jewel at the waist
  const M = far * 0.16;
  const [boss, b] = canvas(k.px(M * 2), k.px(M * 2));
  const jewel = k.tinted(kit.tex.brooch, mix(gold, "#8a5a14", 0.25), boss.width, boss.width, true);
  b.scale(boss.width / 2, boss.width / 2);
  b.translate(1, 1);
  b.fillStyle = mix(rich(p.bloom[0]), "#1a0008", 0.5);
  b.beginPath();
  b.arc(0, 0, 0.62, 0, TAU);
  b.fill();
  const glass = b.createLinearGradient(-0.3, -0.3, 0.3, 0.3);
  for (const [o, c] of [[0, "#eef3f6"], [0.3, "#6f7b88"], [0.52, "#dfe7ec"], [0.7, "#8a949f"], [1, "#39414b"]] as const) glass.addColorStop(o, c);
  b.drawImage(jewel, -1, -1, 2, 2);
  b.fillStyle = glass;
  b.beginPath();
  b.arc(0, 0, 0.235, 0, TAU);
  b.fill();
  b.strokeStyle = "rgba(40,16,0,.55)";
  b.lineWidth = 0.02;
  b.stroke();
  const inner = sets[2][0] * 0.93;
  return {
    plate: { y: tall ? 0.82 : 0.84, max: Math.min(W * 0.8, 960), on: "dark", scale: tall ? 1 : 0.8 },
    flood: (o) => 0.3 * Math.sin(Math.PI * span(o, 0.2, 0.9)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const spin = span(open, 0, 1) ** 1.6 * TAU * 1.5;
      const e = span(open, 0.16, 0.86);
      const grow = Math.exp(Math.log((far * 1.06) / inner) * (e * e * (3 - 2 * e) * 0.45 + e ** 2.4 * 0.55));
      tiers.forEach((q, i) => {
        const sway = Math.sin(t * (0.55 + i * 0.1) + i * 1.4) * (0.022 + i * 0.008);
        const z = grow ** (1.3 - i * 0.15) * (1 + Math.sin(t * 0.8 + i) * 0.006) * (1 + ease(span(open, 0, 0.3)) * 0.06);
        if (sets[i][0] * 0.93 * z > far * 1.05) return;
        const a = sway + spin * (1 - i * 0.1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(z, z);
        if (i && open < 0.8) ctx.drawImage(q.shade, -q.R * 1.07, -q.R * 1.04, q.R * 2.14, q.R * 2.14);
        ctx.rotate(a);
        ctx.drawImage(q.img, -q.R, -q.R, q.R * 2, q.R * 2);
        // turning fast, the cloth smears along its turn
        const fast = span(open, 0.15, 0.5) * 0.4;
        if (fast > 0) { ctx.save(); ctx.globalAlpha *= fast; ctx.rotate(-0.04); ctx.drawImage(q.img, -q.R, -q.R, q.R * 2, q.R * 2); ctx.restore(); }
        ctx.restore();
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        const base = ctx.globalAlpha;
        for (const m of q.mirrors) {
          const f = Math.max(0, Math.sin((m.a + a) * 2 + t * 1.1 + m.f)) ** 14;
          if (f < 0.08) continue;
          const [x, y] = [cx + Math.cos(m.a + a) * m.r * z, cy + Math.sin(m.a + a) * m.r * z];
          if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
          const s = m.s * z ** 0.5 * 2.6;
          ctx.globalAlpha = base * f * 0.85;
          ctx.drawImage(sprite("#fff0cf"), x - s, y - s, s * 2, s * 2);
          ctx.drawImage(sprite("#ffffff"), x - s * 0.5, y - s * 0.5, s, s);
        }
        ctx.restore();
      });
      const up = span(open, 0.02, 0.24);
      if (up < 1) {
        const s = M * (1 + ease(up) * 2.2) * (1 + Math.sin(t * 0.8) * 0.008);
        ctx.save();
        ctx.globalAlpha *= 1 - span(up, 0.5, 0.95);
        k.under(ctx, cx, cy + 8 + up * 90, s, 0.8);
        ctx.translate(cx, cy - up * 60);
        ctx.rotate(spin * 1.2 + Math.sin(t * 0.55) * 0.03);
        ctx.drawImage(boss, -s, -s, s * 2, s * 2);
        light(ctx, 0, 0, s * 0.8, "#ffffff", 0.22 + 0.3 * Math.max(0, Math.sin(t * 1.3)) ** 6);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= 1 - up;
        k.foot(ctx, 0.58, 0.86);
        ctx.restore();
      }
    },
  };
};
