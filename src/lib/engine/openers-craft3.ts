/** Openings made of palm leaf, stained glass, chalk and glazed tile. */
import { alpha, luminance, mix } from "../card";
import { grainIn, hills, type Open } from "./craft-tools";
import { canvas, clamp, ease, easeOut, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { soften } from "./photo";
import { cssFont, FACES } from "./type";

/** The names are part of the thing itself here, so the usual plate is left out. */
const HIDDEN = { y: 0.5, max: 800, on: "dark", scale: 0.001 } as const;

/* ---------- a palm-leaf book ---------- */
export const palmleaf: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall } = k;
  const n = tall ? 13 : 7;
  const h = H / n;
  // the leaves run past both sides, so that their ends never show as they turn
  const over = W * 0.08;
  const PW = W + over * 2;
  const q = Math.min(1, 1600 / (Math.max(PW, H) * st.scale));
  const [page, x] = canvas(k.px(PW) * q, k.px(H) * q);
  const s = page.width / PW;
  x.scale(s, s);
  x.translate(over, 0);
  const r = rngFrom(51);
  const ink = "#1d0d04";
  x.fillStyle = "#150902";
  x.fillRect(-over, 0, PW, H);
  const wave = Array.from({ length: n + 1 }, () => [r() * TAU, r() * TAU]);
  const [pw, ph] = [Math.min(W * 0.66, 900), h * (tall ? 4 : 3)];
  const top = Math.round((H / 2 - ph / 2) / h) * h;
  // pressed flat at the cords, a leaf lifts a little between them
  const named = (i: number) => i > top / h + 0.5 && i < (top + ph) / h - 0.5;
  const gap = (i: number, v: number) => (named(i) ? 0.7 : 1.5) + (named(i) ? 0.5 : 3.4) * Math.abs(Math.sin(v * 5 + wave[i][0])) * (0.5 + 0.5 * Math.sin(v * 13 + wave[i][1]));
  for (let i = 0; i < n; i++) {
    const y = i * h;
    const base = mix(mix("#dcc08a", "#c79c60", r() * 0.75), "#e8d3a4", r() * 0.35);
    x.save();
    x.beginPath();
    for (let a = 0; a <= 40; a++) x.lineTo(-over + (a / 40) * PW, y + gap(i, a / 40) * 0.7);
    for (let a = 40; a >= 0; a--) x.lineTo(-over + (a / 40) * PW, y + h - gap(i + 1, a / 40));
    x.closePath();
    x.clip();
    x.fillStyle = vgrad(x, y, y + h, [[0, mix(base, "#3b1d08", named(i) ? 0.24 : 0.55)], [0.09, mix(base, "#5a3412", 0.16)], [0.3, mix(base, "#fff3d2", 0.18)], [0.62, base], [0.92, mix(base, "#5a3412", 0.22)], [1, mix(base, "#2a1204", named(i + 1) ? 0.26 : 0.5)]]);
    x.fillRect(-over, y, PW, h);
    // fine ribs from end to end
    for (let f = 0; f < 64; f++) {
      x.strokeStyle = r() > 0.45 ? "rgba(96,58,20,.17)" : "rgba(255,244,210,.2)";
      x.lineWidth = 0.5 + r() * 1.1;
      const a = y + r() * h;
      x.beginPath();
      x.moveTo(-over, a);
      x.bezierCurveTo(W * 0.3, a + r() * 3 - 1.5, W * 0.7, a + r() * 3 - 1.5, W + over, a + r() * 3 - 1.5);
      x.stroke();
    }
    // stains, and the browning that comes of being handled
    for (let f = 0; f < 9; f++) { const z = 40 + r() * 170; x.globalAlpha = 0.05 + r() * 0.13; x.drawImage(sprite(r() > 0.3 ? "#6b3c12" : "#fff0c8"), r() * PW - over - z, y + r() * h - z * 0.4, z * 2, z * 0.8); }
    for (let f = 0; f < 14; f++) { x.globalAlpha = 0.25 + r() * 0.3; x.fillStyle = "#4a260c"; x.fillRect(r() * PW - over, y + r() * h, 1 + r() * 3, 1 + r() * 1.5); }
    x.restore();
  }
  // the card's own words, scratched in and rubbed with lamp black
  const holes = [W * (tall ? 0.11 : 0.1), W * (tall ? 0.89 : 0.9)];
  const words = [card.text.title, card.text.subtitle, card.text.message, card.text.venue].filter(Boolean).join("  ·  ");
  const size = Math.min(36, h * 0.22);
  x.font = cssFont({ ...FACES[card.font].body, weight: 600 }, size);
  x.textBaseline = "middle";
  const long = Array(12).fill(words).join("  ❖  ");
  let from = 0;
  for (let i = 0; i < n; i++) for (const v of [0.27, 0.51, 0.75]) {
    const y = (i + v) * h;
    if (y > top && y < top + ph) continue;
    const [a, b] = [holes[0] + 46, holes[1] - 46];
    let to = from;
    while (to < long.length && x.measureText(long.slice(from, to + 1)).width < b - a) to++;
    // break between words, and let the line fill its measure
    const cut = Math.max(from + 8, long.lastIndexOf(" ", to));
    const line = long.slice(from, cut).trim();
    from = cut % Math.max(1, words.length + 5);
    const wide = x.measureText(line).width;
    x.save();
    x.translate(a, y);
    x.scale(Math.min(1.14, (b - a) / wide), 1);
    for (const [d, c] of [[1.3, "rgba(255,246,216,.6)"], [0, alpha(ink, 0.86)]] as const) { x.fillStyle = c; x.fillText(line, 0, d); }
    x.restore();
  }
  for (const [d, w] of [[0, 4], [13, 1.8]] as const) for (const [o, c] of [[1.4, "rgba(255,246,216,.5)"], [0, alpha(ink, 0.88)]] as const) { x.strokeStyle = c; x.lineWidth = w; x.strokeRect(cx - pw / 2 + d, top + 18 + d + o, pw - d * 2, ph - 36 - d * 2); }
  const [mark, m] = canvas(page.width, page.height);
  m.scale(s, s);
  m.translate(over + cx, top + ph / 2);
  const room = Math.min(1.3, (ph - 120) / 300);
  m.scale(room, room);
  k.names(m, (pw * 0.84) / room);
  m.setTransform(1, 0, 0, 1, 0, 0);
  m.globalCompositeOperation = "source-in";
  for (const [c, d, a] of [["#fff3d0", 2.2, 0.7], [ink, 0, 1]] as const) { m.fillStyle = c; m.fillRect(0, 0, mark.width, mark.height); x.globalAlpha = a; x.drawImage(mark, -over, d, PW, H); }
  x.globalAlpha = 1;
  for (let i = 0; i < n; i++) for (const o of holes) for (const [d, rad, c] of [[1.8, 14, "rgba(255,240,200,.6)"], [0, 15, "rgba(80,44,14,.55)"], [0, 11, "#100602"]] as const) {
    x.fillStyle = c;
    x.beginPath();
    x.arc(o, (i + 0.5) * h + d, rad, 0, TAU);
    x.fill();
  }
  // one warm lamp, high on the left
  x.globalCompositeOperation = "multiply";
  const g = x.createRadialGradient(W * 0.4, H * 0.36, 0, W * 0.5, H * 0.46, Math.hypot(W, H) * 0.62);
  for (const [o, c] of [[0, "#fff6e4"], [0.42, "#ecd0a6"], [0.75, "#a47850"], [1, "#4f3020"]] as const) g.addColorStop(o, c);
  x.fillStyle = g;
  x.fillRect(-over, 0, PW, H);
  const cord = (ctx: Ctx, a: number, y0: number, y1: number) => {
    ctx.lineCap = "round";
    for (const [d, w, c] of [[7, 14, "rgba(30,12,2,.3)"], [0, 11, "#6c0f1b"], [-1.5, 6, "#b92c3c"]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a + d, y0); ctx.lineTo(a + d, y1); ctx.stroke(); }
    ctx.strokeStyle = "rgba(60,4,12,.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let y = y0; y < y1; y += 15) { ctx.moveTo(a - 5, y + 9); ctx.lineTo(a + 5, y); }
    ctx.stroke();
  };
  const rows = st.scale < 0.4 ? 4 : 10;
  return {
    plate: { ...HIDDEN, y: (top + ph / 2) / H },
    flood: (o) => 0.3 * Math.sin(Math.PI * span(o, 0.1, 0.84)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      for (let i = 0; i < n; i++) {
        const o = span(open, 0.1 + (i / n) * 0.44, 0.38 + (i / n) * 0.44);
        if (o >= 1) continue;
        const a = (ease(o) * TAU) / 4;
        const [c, sn] = [Math.cos(a), Math.sin(a)];
        const y = (i + 0.5) * h;
        if (o <= 0) {
          ctx.drawImage(page, 0, i * h * s, page.width, h * s, -over, i * h, PW, h + 0.6);
          continue;
        }
        // one long edge comes forward, the other goes back
        for (let j = 0; j < rows; j++) {
          const edge = (v: number) => { const z = 1 / (1 - (v * sn * h) / 1100); return [y + v * h * c * z, z] as const; };
          const [ya, za] = edge(j / rows - 0.5);
          const [yb, zb] = edge((j + 1) / rows - 0.5);
          const z = (za + zb) / 2;
          ctx.drawImage(page, 0, (i + j / rows) * h * s, page.width, (h / rows) * s, cx - (PW / 2) * z, ya, PW * z, yb - ya + Math.min(0.7, c));
        }
        // it catches the lamp as it tips, then goes dark edge-on
        const half = (h * c) / 2;
        ctx.save();
        const shine = Math.sin(Math.min(1, o * 1.9) * Math.PI);
        if (shine > 0.01) { ctx.globalCompositeOperation = "overlay"; ctx.fillStyle = `rgba(255,238,196,${0.5 * shine})`; ctx.fillRect(-10, y - half, W + 20, half * 2); ctx.globalCompositeOperation = "source-over"; }
        ctx.fillStyle = `rgba(30,12,2,${0.7 * span(o, 0.4, 1)})`;
        ctx.fillRect(-10, y - half * 1.03, W + 20, half * 2.07);
        ctx.fillStyle = "#e6c891";
        ctx.fillRect(-10, y + half * 1.04 - 1, W + 20, 3 * Math.min(1, o * 5) * (1 - span(o, 0.8, 1)));
        ctx.restore();
      }
      const pull = ease(span(open, 0, 0.16));
      if (pull < 1) for (const o of holes) cord(ctx, o + Math.sin(t * 0.8 + o) * 1.5, -60, H * (1.06 - pull * 1.15));
      light(ctx, W * 0.34, H * 0.3, Math.min(W, H) * 0.75, "#ffc070", (0.1 + 0.03 * Math.sin(t * 5.3) * Math.sin(t * 2.1)) * (1 - span(open, 0, 0.5)));
    },
  };
};

/* ---------- a stained-glass window ---------- */
export const panes: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall, gold } = k;
  const p = card.palette;
  const cy = H * (tall ? 0.37 : 0.44);
  const jewel = (c: string, d: string, a: number) => mix(c, d, a);
  const ruby = jewel(p.bloom[0], "#a3001e", 0.45);
  const blue = jewel(luminance(p.sky[0]) > 0.3 ? p.deep : p.sky[0], "#0b3fb0", 0.6);
  const amber = jewel(gold, "#ffa200", 0.45);
  const green = jewel(p.leaf, "#008a4e", 0.45);
  const violet = jewel(p.bloom[2], "#6a2bb0", 0.6);
  const q = Math.min(1, 1500 / (Math.max(W, H) * st.scale));
  const make = () => { const [c, x] = canvas(k.px(W) * q, k.px(H) * q); x.scale(c.width / W, c.width / W); return [c, x] as const; };
  const r = rngFrom(61);
  type Pane = { d: Path2D; c: string; x: number; y: number; f: number };
  const all: Pane[] = [];
  const add = (c: string, x: number, y: number, pts: (d: Path2D) => void) => { const d = new Path2D(); pts(d); d.closePath(); all.push({ d, c, x, y, f: r() }); };
  const poly = (...pts: number[][]) => (d: Path2D) => pts.forEach(([a, b]) => d.lineTo(a, b));
  // quarries: pale diamonds, a coloured one here and there
  const [dw, dh] = [W / Math.round(W / 155), 212];
  const edge = 92;
  for (let j = -1; j < H / (dh / 2) + 1; j++) for (let i = 0; i <= W / dw + 1; i++) {
    const [x, y] = [(i + (j % 2 ? 0.5 : 0)) * dw, (j * dh) / 2];
    const pick = (i * 7 + j * 5 + 70) % 9;
    add(pick === 0 ? mix(amber, "#fff4d0", 0.15) : pick === 4 ? mix(blue, "#dcecff", 0.3) : mix(["#a9c8b4", "#dcc68a", "#9fbcd4", "#c3aecb"][Math.floor(r() * 4)], amber, r() * 0.2), x, y, poly([x, y - dh / 2], [x + dw / 2, y], [x, y + dh / 2], [x - dw / 2, y]));
  }
  const quarries = all.length;
  // a band of small squares round each light
  const half = cx;
  const inside = new Path2D();
  for (const s of [0, 1]) {
    const [x0, x1] = s ? [half + 10, W - 14] : [14, half - 10];
    const nx = Math.round((x1 - x0) / edge);
    const ny = Math.round((H - 28) / edge);
    const [sx, sy] = [(x1 - x0) / nx, (H - 28) / ny];
    inside.rect(x0 + sx, 14 + sy, x1 - x0 - sx * 2, H - 28 - sy * 2);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i && j && i < nx - 1 && j < ny - 1) continue;
      const [a, b] = [x0 + i * sx, 14 + j * sy];
      add([ruby, blue][(i + j) % 2], a + sx / 2, b + sy / 2, poly([a, b], [a + sx, b], [a + sx, b + sy], [a, b + sy]));
    }
  }
  const lattice = all.length;
  // the rose
  const R = Math.min(W * 0.41, H * 0.38);
  const wedge = (a: number, b: number, r0: number, r1: number, c: string) => add(c, cx + Math.cos((a + b) / 2) * ((r0 + r1) / 2), cy + Math.sin((a + b) / 2) * ((r0 + r1) / 2), (d) => { d.arc(cx, cy, r1, a, b); d.arc(cx, cy, r0, b, a, true); });
  const leafy = (a: number, r0: number, r1: number, w: number, c: string) => add(c, cx + Math.cos(a) * ((r0 + r1) / 2), cy + Math.sin(a) * ((r0 + r1) / 2), (d) => { const at = (u: number, q: number) => [cx + Math.cos(a + q) * u, cy + Math.sin(a + q) * u] as const; d.moveTo(...at(r0, 0)); d.quadraticCurveTo(...at(lerp(r0, r1, 0.5), w), ...at(r1, 0)); d.quadraticCurveTo(...at(lerp(r0, r1, 0.5), -w), ...at(r0, 0)); });
  for (let i = 0; i < 24; i++) wedge((i / 24) * TAU, ((i + 1) / 24) * TAU, R * 0.86, R, i % 2 ? amber : ruby);
  for (let i = 0; i < 12; i++) wedge(((i - 0.5) / 12) * TAU, ((i + 0.5) / 12) * TAU, R * 0.5, R * 0.86, i % 2 ? blue : mix(blue, violet, 0.6));
  for (let i = 0; i < 12; i++) leafy((i / 12) * TAU, R * 0.5, R * 0.85, 0.24, i % 2 ? green : ruby);
  for (let i = 0; i < 8; i++) wedge((i / 8) * TAU, ((i + 1) / 8) * TAU, R * 0.18, R * 0.5, i % 2 ? violet : amber);
  for (let i = 0; i < 8; i++) leafy(((i + 0.5) / 8) * TAU, R * 0.18, R * 0.49, 0.42, mix(amber, "#fff2c0", 0.5));
  add(mix(ruby, "#ff5a6a", 0.2), cx, cy, (d) => d.arc(cx, cy, R * 0.18, 0, TAU));

  // glass: uneven in colour and thickness, with seeds and streaks in it
  const [lit, x] = make();
  const streak = hills(160, Math.round((160 * H) / W), 5, 7, 4);
  const [uneven, ux] = canvas(160, Math.round((160 * H) / W), true);
  const im = ux.createImageData(uneven.width, uneven.height);
  for (let i = 0; i < streak.length; i++) { const v = streak[i] * 255; im.data.set([v, v, v, 255], i * 4); }
  ux.putImageData(im, 0, 0);
  all.forEach((a, i) => {
    const g = x.createRadialGradient(a.x + 18, a.y - 22, 0, a.x, a.y, i < lattice ? 130 : R * 0.3);
    const own = mix(a.c, r() > 0.5 ? "#ffffff" : "#000000", r() * 0.16);
    g.addColorStop(0, mix(own, "#ffffff", 0.34));
    g.addColorStop(0.55, own);
    g.addColorStop(1, mix(own, "#10061a", 0.32));
    x.fillStyle = g;
    x.fill(a.d);
  });
  x.globalCompositeOperation = "overlay";
  x.globalAlpha = 0.75;
  x.drawImage(uneven, 0, 0, W, H);
  x.globalAlpha = 0.5;
  if (kit.tex.drops) for (let a = 0; a < W; a += 520) for (let b = 0; b < H; b += 520) x.drawImage(kit.tex.drops, a, b, 520, 520);
  x.globalAlpha = 1;
  x.globalCompositeOperation = "source-over";
  // lead: dull grey, rounded, with a blob of solder at the joints
  const [lead, l] = make();
  const line = (from: number, to: number, w: number) => { for (const [lw, c, d] of [[w, "#0c0b0d", 0], [w * 0.62, "#3b3a3e", 0], [w * 0.2, "#96949a", -w * 0.12]] as const) { l.strokeStyle = c; l.lineWidth = lw; l.save(); l.translate(d, d); for (const a of all.slice(from, to)) l.stroke(a.d); l.restore(); } };
  l.lineJoin = "round";
  l.save();
  l.clip(inside);
  line(0, quarries, 10);
  l.restore();
  line(quarries, lattice, 11);
  // the quarries and their lead stop where the rose begins
  l.save();
  l.globalCompositeOperation = "destination-out";
  l.beginPath();
  l.arc(cx, cy, R, 0, TAU);
  l.fill();
  l.restore();
  line(lattice, all.length, 12);
  for (const [w, c] of [[26, "#0c0b0d"], [18, "#46454a"], [5, "#a3a1a8"]] as const) { l.strokeStyle = c; l.lineWidth = w; l.beginPath(); l.arc(cx, cy, R, 0, TAU); l.stroke(); }
  // an iron frame to each side, meeting in the middle
  const bar = (a: number, b: number, w: number, h: number) => { const g = w < h ? l.createLinearGradient(a, 0, a + w, 0) : l.createLinearGradient(0, b, 0, b + h); for (const [o, c] of [[0, "#09080a"], [0.3, "#5d5b61"], [0.5, "#2c2b2f"], [1, "#060507"]] as const) g.addColorStop(o, c); l.fillStyle = g; l.fillRect(a, b, w, h); };
  bar(0, 0, W, 16); bar(0, H - 16, W, 16); bar(0, 0, 16, H); bar(W - 16, 0, 16, H); bar(cx - 15, 0, 14, H); bar(cx + 1, 0, 14, H);
  for (let y = H * 0.2; y < H; y += H * 0.2) bar(0, y - 5, W, 9);
  const far = Math.hypot(W, H) * 0.6;
  const [mask, mx] = canvas(W / 8, H / 8);
  const [work, y] = canvas(lit.width, lit.height);
  const soft = soften(lit, 64, Math.round((64 * H) / W), 8);
  const sf = soft.getContext("2d")!;
  sf.setTransform(soft.width, 0, 0, soft.height, 0, 0);
  sf.globalCompositeOperation = "destination-in";
  const fade = sf.createRadialGradient(0.5, 0.5, 0.1, 0.5, 0.5, 0.5);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  sf.fillStyle = fade;
  sf.fillRect(0, 0, 1, 1);
  const compose = (open: number, t: number) => {
    const lead0 = mx;
    lead0.setTransform(1 / 8, 0, 0, 1 / 8, 0, 0);
    lead0.clearRect(0, 0, W, H);
    lead0.lineWidth = 6;
    lead0.strokeStyle = "#000";
    for (const a of all) {
      const d = Math.hypot(a.x - cx, a.y - cy) / far;
      const on = easeOut(span(open, d * 0.24 + a.f * 0.07, d * 0.24 + a.f * 0.07 + 0.12));
      // a cloud goes over outside
      const wait = (a.y > cy + R || Math.hypot(a.x - cx, a.y - cy) > R ? 0.36 : 0.6) + 0.18 * Math.sin(t * 0.5 + a.x * 0.005 - a.y * 0.003) + 0.08 * Math.sin(t * 0.9 + a.f * TAU);
      lead0.globalAlpha = 1;
      lead0.globalCompositeOperation = "destination-out";
      lead0.fill(a.d);
      lead0.globalCompositeOperation = "source-over";
      lead0.globalAlpha = clamp(wait + (1 - wait) * on);
      lead0.fill(a.d);
    }
    y.globalCompositeOperation = "copy";
    y.drawImage(lit, 0, 0);
    y.globalCompositeOperation = "destination-in";
    y.drawImage(mask, 0, 0, work.width, work.height);
    y.globalCompositeOperation = "destination-over";
    y.fillStyle = "#0a0710";
    y.fillRect(0, 0, work.width, work.height);
    y.globalCompositeOperation = "source-over";
    y.drawImage(lead, 0, 0);
  };
  const cols = st.scale < 0.4 ? 24 : 64;
  return {
    plate: { y: tall ? 0.79 : 0.86, max: Math.min(W * 0.74, 880), on: "paper", scale: tall ? 1 : 0.72 },
    flood: (o) => 0.22 * Math.sin(Math.PI * span(o, 0.3, 0.9)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      compose(open, t);
      const a = ease(span(open, 0.32, 0.9)) * (TAU / 4);
      if (a <= 0) ctx.drawImage(work, 0, 0, W, H);
      else if (a < TAU / 4 - 0.004) for (const side of [-1, 1]) {
        // each half turns away on its outer edge
        const [c, sn] = [Math.cos(a), Math.sin(a)];
        const hinge = side < 0 ? 0 : W;
        const at = (v: number) => { const z = 1 / (1 + (v * half * sn) / 1500); return [hinge - side * v * half * c * z, z] as const; };
        for (let i = 0; i < cols; i++) {
          const [xa, za] = at(i / cols);
          const [xb, zb] = at((i + 1) / cols);
          const z = (za + zb) / 2;
          const src = side < 0 ? (i / cols) * half : W - ((i + 1) / cols) * half;
          ctx.drawImage(work, (src / W) * work.width, 0, ((half / cols) / W) * work.width, work.height, Math.min(xa, xb) - 0.3, cy - cy * z, Math.abs(xb - xa) + 0.8, H * z);
        }
        const [free] = at(1);
        const g = ctx.createLinearGradient(hinge, 0, free, 0);
        g.addColorStop(0, `rgba(4,2,8,${0.2 * sn})`);
        g.addColorStop(1, `rgba(4,2,8,${0.62 * sn})`);
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(hinge, free), 0, Math.abs(free - hinge), H);
      }
      // colour thrown into the room through the glass
      const spill = span(open, 0.12, 0.4) * (1 - span(open, 0.62, 1));
      if (spill > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha *= spill * 0.4;
        ctx.transform(1, 0, 0.16, 1, -H * 0.1, H * 0.16 * open);
        ctx.drawImage(soft, -W * 0.3, -H * 0.1, W * 1.6, H * 1.3);
        ctx.restore();
      }
      light(ctx, cx, cy, R * 1.5, "#fff3d6", 0.12 * (0.7 + 0.3 * Math.sin(t * 0.5)) * (1 - span(open, 0.4, 0.8)) + 0.16 * span(open, 0.1, 0.34) * (1 - span(open, 0.36, 0.7)));
    },
  };
};

/* ---------- a school blackboard ---------- */
export const duster: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall } = k;
  const q = Math.min(1, 1400 / (Math.max(W, H) * st.scale));
  const [board, x] = canvas(k.px(W) * q, k.px(H) * q);
  const s = board.width / W;
  const r = rngFrom(71);
  x.fillStyle = "#1f3831";
  x.fillRect(0, 0, board.width, board.height);
  grainIn(x, kit.tex.stone, board.width, board.height, 1000 * s, "soft-light", 0.7);
  grainIn(x, kit.tex.paper, board.width, board.height, 700 * s, "soft-light", 0.5);
  x.scale(s, s);
  // years of lessons rubbed out: long soft arcs of old chalk
  x.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const y = r() * H;
    const a = r() * W * 0.5;
    x.strokeStyle = `rgba(226,236,228,${0.012 + r() * 0.03})`;
    x.lineWidth = 40 + r() * 120;
    x.beginPath();
    x.moveTo(a, y);
    x.quadraticCurveTo(a + W * 0.3, y - 60 - r() * 90, a + W * (0.4 + r() * 0.4), y + r() * 60);
    x.stroke();
  }
  // everything in chalk is drawn solid first, then broken up by the grain of the board
  const [chalk, c] = canvas(board.width, board.height);
  c.scale(s, s);
  const ny = H * (tall ? 0.42 : 0.44);
  c.save();
  c.translate(cx, ny);
  const big = tall ? 1.16 : 1;
  c.scale(big, big);
  k.names(c, Math.min(W * 0.74, 980) / big);
  c.restore();
  c.globalCompositeOperation = "source-in";
  c.fillStyle = "#f6f4ea";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  c.lineCap = c.lineJoin = "round";
  const free = (w: number, col: string, pts: number[][]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); pts.forEach(([a, b], i) => c[i ? "lineTo" : "moveTo"](a + (r() - 0.5) * 3, b + (r() - 0.5) * 3)); c.stroke(); };
  const [yel, pink, sky] = ["#f7dc7a", "#f2a3b4", "#a6d3ea"];
  const bw = Math.min(W * 0.34, 470);
  for (const d of [0, 11]) free(5 - d * 0.15, yel, Array.from({ length: 24 }, (_, i) => [cx - bw + (i / 23) * bw * 2, ny + (tall ? 205 : 165) + d + Math.sin(i * 0.55) * 6 - Math.sin((i / 23) * Math.PI) * 10]));
  const star = (a: number, b: number, z: number, col: string) => free(5, col, Array.from({ length: 11 }, (_, i) => { const t = (i * 2 * TAU) / 5 - TAU / 4; return [a + Math.cos(t) * z, b + Math.sin(t) * z]; }).slice(0, 6));
  const flower = (a: number, b: number, z: number, col: string) => { for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU; free(4.5, col, Array.from({ length: 13 }, (_, j) => { const u = (j / 12) * TAU; return [a + Math.cos(t) * z + Math.cos(u) * z * 0.52, b + Math.sin(t) * z + Math.sin(u) * z * 0.52]; })); } free(5, yel, Array.from({ length: 11 }, (_, j) => [a + Math.cos((j / 10) * TAU) * z * 0.4, b + Math.sin((j / 10) * TAU) * z * 0.4])); };
  const sun = (a: number, b: number, z: number) => { free(5, yel, Array.from({ length: 21 }, (_, j) => [a + Math.cos((j / 20) * TAU) * z, b + Math.sin((j / 20) * TAU) * z])); for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU; free(4.5, yel, [[a + Math.cos(t) * z * 1.35, b + Math.sin(t) * z * 1.35], [a + Math.cos(t) * z * 1.85, b + Math.sin(t) * z * 1.85]]); } };
  const [l, t0, b0] = [110, 120, H - 210];
  sun(W - l - 60, t0 + 70, 44);
  flower(l + 50, t0 + 60, 32, pink);
  star(l + 200, t0 + 30, 26, sky);
  star(W - l - 20, H * 0.63, 30, sky);
  flower(W - l - 50, b0, 36, pink);
  free(4.5, "#eef0e6", [[l, b0 + 20], [l + 90, b0 - 90], [l + 180, b0 + 20], [l, b0 + 20]]);
  free(4.5, sky, [[l + 90, b0 - 90], [l + 90, b0 + 20]]);
  c.globalCompositeOperation = "destination-out";
  const spots = hills(300, Math.round((300 * H) / W), 90, 72, 2);
  const [holes, hx] = canvas(300, Math.round((300 * H) / W), true);
  const im = hx.createImageData(holes.width, holes.height);
  for (let i = 0; i < spots.length; i++) im.data[i * 4 + 3] = 255 * clamp((spots[i] - 0.52) * 3, 0, 0.6);
  hx.putImageData(im, 0, 0);
  c.globalAlpha = 0.9;
  for (let a = 0; a < W; a += W / 2.6) for (let b = 0; b < H; b += H / 2.6) c.drawImage(holes, a, b, W / 2.6 + 1, H / 2.6 + 1);
  // a bloom of dust round each stroke
  x.save();
  x.globalAlpha = 0.16;
  x.drawImage(soften(chalk, chalk.width, chalk.height, 8), 0, 2, W, H);
  x.restore();
  x.globalAlpha = 0.94;
  x.drawImage(chalk, 0, 0, W, H);
  x.globalAlpha = 1;
  const sh = x.createRadialGradient(W * 0.35, H * 0.25, 0, cx, H * 0.45, Math.hypot(W, H) * 0.62);
  sh.addColorStop(0, "rgba(255,246,222,.14)");
  sh.addColorStop(0.5, "rgba(0,0,0,0)");
  sh.addColorStop(1, "rgba(0,8,6,.62)");
  x.fillStyle = sh;
  x.fillRect(0, 0, W, H);

  // the wooden frame, mitred, with a ledge for the chalk
  const F = 54;
  const [frame, f] = canvas(board.width, board.height);
  f.scale(s, s);
  const plank = (a: number, b: number, w: number, h: number, pts: number[][]) => {
    f.save();
    f.beginPath();
    pts.forEach(([m, n]) => f.lineTo(m, n));
    f.clip();
    if (kit.tex.wood) { if (w > h) { f.save(); f.translate(a, b + h); f.rotate(-TAU / 4); for (let i = 0; i < w; i += 600) f.drawImage(kit.tex.wood, 0, 0, 300, 300, 0, i, h * 2, 601); f.restore(); } else for (let i = 0; i < h; i += 600) f.drawImage(kit.tex.wood, 0, 0, 300, 300, a, b + i, w * 2, 601); } else { f.fillStyle = "#6b4022"; f.fillRect(a, b, w, h); }
    const g = w > h ? f.createLinearGradient(0, b, 0, b + h) : f.createLinearGradient(a, 0, a + w, 0);
    for (const [o, col] of [[0, "rgba(255,226,180,.4)"], [0.12, "rgba(255,226,180,.06)"], [0.75, "rgba(0,0,0,.08)"], [1, "rgba(0,0,0,.6)"]] as const) g.addColorStop(o, col);
    f.fillStyle = g;
    f.fillRect(a, b, w, h);
    f.restore();
  };
  f.shadowColor = "transparent";
  for (const [a, b, w, h] of [[F, F, W - F * 2, 30], [F, F, 24, H - F * 2]] as const) { const g = w > h ? vgrad(f, b, b + h, [[0, "rgba(0,0,0,.55)"], [1, "rgba(0,0,0,0)"]]) : f.createLinearGradient(a, 0, a + w, 0); if (w <= h) { (g as CanvasGradient).addColorStop(0, "rgba(0,0,0,.45)"); (g as CanvasGradient).addColorStop(1, "rgba(0,0,0,0)"); } f.fillStyle = g; f.fillRect(a, b, w, h); }
  const B = F + 22;
  plank(0, 0, W, F, [[0, 0], [W, 0], [W - F, F], [F, F]]);
  plank(0, 0, F, H, [[0, 0], [F, F], [F, H - B], [0, H]]);
  plank(W - F, 0, F, H, [[W, 0], [W - F, F], [W - F, H - B], [W, H]]);
  plank(0, H - B, W, B, [[0, H - B], [W, H - B], [W, H], [0, H]]);
  f.fillStyle = vgrad(f, H - B - 26, H - B + 6, [[0, "rgba(235,240,230,0)"], [1, "rgba(235,240,230,.26)"]]);
  f.fillRect(F, H - B - 26, W - F * 2, 32);
  for (const [a, w, col] of [[0.16, 92, "#f6f4ec"], [0.3, 56, "#f3d66c"], [0.72, 74, "#ef9fb0"]] as const) {
    f.fillStyle = "rgba(0,0,0,.45)";
    f.fillRect(W * a + 3, H - B + 8, w, 9);
    f.fillStyle = vgrad(f, H - B - 12, H - B + 8, [[0, mix(col, "#ffffff", 0.5)], [0.5, col], [1, mix(col, "#3a3020", 0.4)]]);
    f.beginPath();
    f.roundRect(W * a, H - B - 12, w, 20, 5);
    f.fill();
  }

  // the duster: felt under a varnished block
  const [dw, dh] = tall ? [170, 400] : [150, 330];
  const [block, b] = canvas(k.px(dw + 60), k.px(dh + 60));
  const bs = block.width / (dw + 60);
  b.scale(bs, bs);
  b.translate(30, 30);
  b.shadowColor = "rgba(0,0,0,.6)";
  b.shadowBlur = 24 * bs;
  b.shadowOffsetX = 9 * bs;
  b.shadowOffsetY = 14 * bs;
  b.fillStyle = "#3a3c42";
  b.beginPath();
  b.roundRect(0, 0, dw, dh, 14);
  b.fill();
  b.shadowColor = "transparent";
  for (let i = 0; i < 260; i++) { b.strokeStyle = r() > 0.4 ? "rgba(240,242,236,.5)" : "rgba(20,20,26,.4)"; b.lineWidth = 1.5; const [a, d] = [r() > 0.5 ? r() * 12 : dw - r() * 12, r() * dh]; b.beginPath(); b.moveTo(a, d); b.lineTo(a + (r() - 0.5) * 12, d + (r() - 0.5) * 8); b.stroke(); }
  b.save();
  b.beginPath();
  b.roundRect(14, 7, dw - 28, dh - 14, 18);
  b.clip();
  b.fillStyle = "#8a5630";
  b.fillRect(0, 0, dw, dh);
  if (kit.tex.wood) b.drawImage(kit.tex.wood, 0, 0, 400, 800, 0, 0, dw, dh);
  const bg = b.createLinearGradient(14, 0, dw - 14, 0);
  for (const [o, col] of [[0, "rgba(255,235,200,.55)"], [0.16, "rgba(255,235,200,.12)"], [0.34, "rgba(30,10,0,.28)"], [0.5, "rgba(30,10,0,.34)"], [0.66, "rgba(255,225,180,.22)"], [0.9, "rgba(0,0,0,.2)"], [1, "rgba(0,0,0,.6)"]] as const) bg.addColorStop(o, col);
  b.fillStyle = bg;
  b.fillRect(0, 0, dw, dh);
  b.restore();

  // felt leaves a soft, streaky edge
  const [felt, e] = canvas(64, 128, true);
  const fi = e.createImageData(64, 128);
  const fn = hills(64, 128, 12, 9, 3);
  for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const d = Math.min(i, 63 - i) / 10; const v = Math.min(j, 127 - j) / 20 + (fn[j * 64 + i] - 0.5) * 0.9; fi.data[(j * 64 + i) * 4 + 3] = 255 * clamp(Math.min(d, v)); }
  e.putImageData(fi, 0, 0);
  const turns = Math.ceil(H / (dh * 0.84));
  const path = Array.from({ length: turns * 18 + 1 }, (_, i) => { const v = i / (turns * 18); const u = (v * turns) % 1; const row = Math.min(turns - 1, Math.floor(v * turns)); const go = ease(i === turns * 18 ? 1 : u); return [W * (row % 2 ? lerp(1.02, -0.02, go) : lerp(-0.02, 1.02, go)), ((row + 0.5 + (u > 0.86 ? (u - 0.86) * 3.4 : u < 0.14 && row ? (u - 0.14) * 3.4 + 0.02 : 0)) / turns) * H + Math.sin(v * 50) * 9]; });
  const where = (p: number) => { const a = clamp(p) * (path.length - 1); const i = Math.min(path.length - 2, Math.floor(a)); return [lerp(path[i][0], path[i + 1][0], a - i), lerp(path[i][1], path[i + 1][1], a - i)]; };
  const [work, y] = canvas(board.width, board.height);
  const motes = Array.from({ length: 90 }, () => ({ p: r(), x: (r() - 0.5) * dw, y: (r() - 0.2) * dh * 0.6, v: 60 + r() * 220, s: 2 + r() * 5, f: r() * TAU }));
  const wipe = (p: number) => {
    y.setTransform(1, 0, 0, 1, 0, 0);
    y.globalCompositeOperation = "copy";
    y.drawImage(board, 0, 0);
    y.globalCompositeOperation = "destination-out";
    y.setTransform(s, 0, 0, s, 0, 0);
    const n = path.length * 3;
    for (let i = 0; i <= n * p; i++) {
      // the first pass leaves a haze; it clears behind the hand
      const late = clamp((p * n - i) / (n * 0.11));
      const [a, d] = where(i / n);
      y.globalAlpha = 0.42 + 0.58 * late;
      y.drawImage(felt, a - dw * 0.5, d - dh * 0.6, dw, dh * 1.2);
    }
    y.globalAlpha = 1;
  };
  return {
    plate: { ...HIDDEN, y: ny / H },
    flood: () => 0,
    draw(ctx, open, t) {
      if (open >= 1) return;
      const p = span(open, 0.06, 0.74);
      if (p <= 0) ctx.drawImage(board, 0, 0, W, H);
      else if (p < 1) { wipe(p); ctx.drawImage(work, 0, 0, W, H); }
      // chalk dust shaken loose, falling through the light
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const a0 = ctx.globalAlpha;
      if (open > 0) for (const m of motes) {
        const age = (p - m.p * 0.95) * 5;
        if (age <= 0 || age > 1) continue;
        const [a, d] = where(m.p * 0.95);
        ctx.globalAlpha = a0 * (1 - age) * 0.6;
        ctx.drawImage(sprite("#f4f2e8"), a + m.x + Math.sin(t * 2 + m.f) * 14 - m.s * 3, d + m.y + age * age * m.v * 2 - m.s * 3, m.s * 6, m.s * 6);
      }
      ctx.restore();
      light(ctx, W * 0.3, H * 0.2, Math.min(W, H) * 0.6, "#fff4d6", (0.07 + 0.02 * Math.sin(t * 0.7)) * (1 - p));
      // the frame is the last thing to go: it slides out past the edges
      const out = ease(span(open, 0.66, 0.9));
      if (out < 1) {
        const z = 1 + out * 0.16;
        ctx.drawImage(frame, cx - cx * z, H / 2 - (H / 2) * z, W * z, H * z);
      }
      // it rests on the ledge until it is picked up
      const lift = ease(span(open, 0, 0.07));
      const go = span(open, 0.72, 0.84);
      if (go < 1) {
        const [a, d] = where(p);
        const [rx, ry] = [W * 0.52, H - B - dw * 0.36];
        ctx.save();
        ctx.translate(lerp(rx, a, lift) + go * go * W * 0.6, lerp(ry, d, lift));
        ctx.rotate(lerp(TAU / 4, 0.1 * Math.sin(p * turns * Math.PI * 2), lift));
        const z = lerp(0.62, 1, lift);
        ctx.scale(z, z);
        ctx.drawImage(block, -dw / 2 - 30, -dh / 2 - 30, dw + 60, dh + 60);
        ctx.restore();
      }
    },
  };
};

/* ---------- star tiles ---------- */
export const tiles: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall, gold } = k;
  const p = card.palette;
  const cols = tall ? 4 : Math.round(W / 272);
  const S = W / cols;
  const rows = Math.ceil(H / S) + 1;
  const R = S * 0.5;
  const glaze = (c: string, d: string, a: number) => mix(c, d, a);
  const cobalt = glaze(luminance(p.deep) > 0.12 ? "#123a86" : p.deep, "#0f3f9c", 0.55);
  const turq = glaze(p.leaf, "#0fa3a3", 0.6);
  const ivory = "#f4efe0";
  const rust = glaze(p.bloom[0], "#b5482a", 0.5);
  // an eight-pointed star is two squares, one turned; the gaps between four stars are crosses
  const inr = R * Math.SQRT1_2 / Math.cos(TAU / 16) * Math.cos(TAU / 16);
  const star = (x: Ctx, q: number) => { x.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const d = i % 2 ? q * 0.7654 : q; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.closePath(); };
  void inr;
  const cross = (x: Ctx, in_: number) => {
    // drawn about its own centre, from the points of the four stars around it
    const pts: [number, number][] = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const i of [-2, -1, 0, 1, 2]) { const a = Math.atan2(-sy, -sx) + (i / 16) * TAU; const d = Math.abs(i) % 2 ? R * 0.7654 : R; pts.push([sx * R + Math.cos(a) * d, sy * R + Math.sin(a) * d]); }
    x.beginPath();
    for (const [a, b] of pts) { const l = Math.hypot(a, b) || 1; x.lineTo(a - (a / l) * in_, b - (b / l) * in_); }
    x.closePath();
  };
  const r = rngFrom(91);
  const px = Math.min(420, k.px(S * 1.16));
  const u = px / (S * 1.16);
  const fired = (kind: "star" | "cross", v: number) => {
    const [c, x] = canvas(px, px);
    x.translate(px / 2, px / 2);
    x.scale(u, u);
    const shape = (q: number) => (kind === "star" ? star(x, R - q) : cross(x, q));
    const ground = kind === "star" ? [cobalt, mix(cobalt, turq, 0.35), cobalt][v] : [turq, ivory, mix(turq, "#0a6f86", 0.5)][v];
    // the biscuit edge, then the glaze over it
    shape(0);
    x.fillStyle = "#3a2318";
    x.fill();
    shape(2.5);
    x.fillStyle = "#b98058";
    x.fill();
    shape(5);
    x.save();
    x.clip();
    const g = x.createRadialGradient(-R * 0.3, -R * 0.35, 0, 0, 0, R * 1.1);
    g.addColorStop(0, mix(ground, "#ffffff", 0.24));
    g.addColorStop(0.5, ground);
    g.addColorStop(1, mix(ground, "#04101e", 0.4));
    x.fillStyle = g;
    x.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4);
    const petalRing = (n: number, r0: number, r1: number, w: number, col: string, turn = 0) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i / n) * TAU + turn); x.beginPath(); x.moveTo(r0, 0); x.quadraticCurveTo((r0 + r1) / 2, w, r1, 0); x.quadraticCurveTo((r0 + r1) / 2, -w, r0, 0); x.fillStyle = col; x.fill(); x.restore(); } };
    const ring = (q: number, w: number, col: string) => { x.beginPath(); x.arc(0, 0, q, 0, TAU); x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
    if (kind === "star") {
      petalRing(8, R * 0.34, R * 0.93, R * 0.2, ivory);
      petalRing(8, R * 0.42, R * 0.84, R * 0.11, [turq, rust, turq][v]);
      petalRing(8, R * 0.3, R * 0.68, R * 0.1, [gold, turq, ivory][v], TAU / 16);
      x.fillStyle = [ivory, gold, ivory][v];
      x.beginPath(); x.arc(0, 0, R * 0.34, 0, TAU); x.fill();
      ring(R * 0.34, R * 0.028, mix(cobalt, "#000000", 0.3));
      petalRing(8, 0, R * 0.3, R * 0.11, [cobalt, rust, turq][v], TAU / 16);
      x.fillStyle = gold;
      x.beginPath(); x.arc(0, 0, R * 0.07, 0, TAU); x.fill();
    } else {
      const ink = v === 1 ? cobalt : ivory;
      petalRing(4, R * 0.14, R * 0.86, R * 0.17, ink);
      petalRing(4, R * 0.24, R * 0.72, R * 0.08, v === 1 ? turq : gold);
      petalRing(4, R * 0.1, R * 0.34, R * 0.1, v === 1 ? rust : mix(ivory, turq, 0.3), TAU / 8);
      x.fillStyle = v === 1 ? gold : rust;
      x.beginPath(); x.arc(0, 0, R * 0.1, 0, TAU); x.fill();
    }
    // brushwork pools and thins; crazing runs through the glaze
    for (let i = 0; i < 12; i++) { const z = R * (0.15 + r() * 0.4); x.globalAlpha = 0.1; x.drawImage(sprite(r() > 0.5 ? "#ffffff" : "#001226"), (r() - 0.5) * R * 1.8 - z, (r() - 0.5) * R * 1.8 - z, z * 2, z * 2); }
    x.globalAlpha = 0.12;
    x.strokeStyle = "#1a1410";
    x.lineWidth = 0.7;
    for (let i = 0; i < 16; i++) { let [a, b] = [(r() - 0.5) * R * 2, (r() - 0.5) * R * 2]; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 5; j++) { a += (r() - 0.5) * R * 0.4; b += (r() - 0.5) * R * 0.4; x.lineTo(a, b); } x.stroke(); }
    x.globalAlpha = 1;
    x.restore();
    // the pillowed edge: lit from above, dark beneath
    x.save();
    shape(5);
    x.clip();
    x.lineJoin = "round";
    for (const [d, col, w] of [[5, "rgba(255,255,255,.75)", 7], [-5, "rgba(0,8,24,.62)", 9]] as const) { x.save(); x.translate(d * 0.6, d); shape(2); x.strokeStyle = col; x.lineWidth = w; x.stroke(); x.restore(); }
    // a window reflected in it
    x.globalCompositeOperation = "screen";
    x.globalAlpha = 0.5;
    x.rotate(-0.5);
    x.drawImage(sprite("#ffffff"), -R * 0.85, -R * 0.62, R * 1.1, R * 0.34);
    x.restore();
    return c;
  };
  const faces = { star: [0, 1, 2].map((v) => fired("star", v)), cross: [0, 1, 2].map((v) => fired("cross", v)) };
  // the clay seen along the edge of a tile as it comes round
  const clay = (kind: "star" | "cross") => { const [c, x] = canvas(px, px); x.translate(px / 2, px / 2); x.scale(u, u); if (kind === "star") star(x, R); else cross(x, 0); x.clip(); x.fillStyle = "#9a5f42"; x.fillRect(-S, -S, S * 2, S * 2); grainIn(x, kit.tex.stone, S * 2, S * 2, S, "soft-light", 0.8); return c; };
  const sides = { star: clay("star"), cross: clay("cross") };
  const ty = H * (tall ? 0.44 : 0.46);
  const far = Math.hypot(W, H) * 0.56;
  const oy = (H - (rows - 1) * S) / 2;
  const list = Array.from({ length: (rows + 1) * (cols + 1) * 2 }, (_, n) => {
    const kind = n % 2 ? ("cross" as const) : ("star" as const);
    const i = Math.floor(n / 2);
    const [a, b] = [i % (cols + 1), Math.floor(i / (cols + 1))];
    const [x, y] = kind === "star" ? [a * S, oy + b * S] : [a * S + R, oy + b * S + R];
    const dir = Math.atan2(y - ty, x - cx);
    return { kind, x, y, v: kind === "star" ? (a + b * 2) % 3 : (a * 2 + b) % 3, d: Math.hypot(x - cx, y - ty) / far, dir, f: r() };
  }).filter((q) => q.x < W + S && q.y < H + S && q.y > -S).sort((a, b) => b.d - a.d);
  return {
    plate: { y: tall ? 0.5 : 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.35 * Math.sin(Math.PI * span(o, 0.05, 0.9)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const size = S * 1.16;
      const a0 = ctx.globalAlpha;
      // a band of daylight crosses the wall now and then
      const sweep = ((t * 0.16) % 1.6) - 0.3;
      for (const pass of [0, 1]) for (const q of list) {
        const from = 0.02 + q.d * 0.46 + q.f * 0.05;
        const o = span(open, from, from + 0.3);
        if (o >= 1 || (o > 0 ? 1 : 0) !== pass) continue;
        if (!pass) {
          ctx.drawImage(faces[q.kind][q.v], q.x - size / 2, q.y - size / 2, size, size);
          const g = Math.exp(-(((q.x / W + q.y / H) / 2 - sweep) ** 2) / 0.006);
          if (g > 0.04) light(ctx, q.x - R * 0.2, q.y - R * 0.3, R * 0.9, "#ffffff", g * 0.34 * (1 - open * 3));
          continue;
        }
        // it lifts off the wall, turns on the line facing the touch, and is gone when it stands edge-on
        const a = (o * 0.35 + ease(o) * 0.65) * (TAU / 4);
        const c = Math.max(0.004, Math.cos(a));
        const up = Math.sin(a) * 0.34;
        const thick = Math.sin(a) * 15;
        ctx.save();
        ctx.globalAlpha = a0 * 0.62 * c;
        ctx.drawImage(sprite("#000000"), q.x - S * 0.7 + up * 50, q.y - S * 0.7 + up * 150, S * 1.4, S * 1.4);
        ctx.globalAlpha = a0;
        ctx.translate(q.x + Math.cos(q.dir) * up * 80, q.y + Math.sin(q.dir) * up * 80 - up * 50);
        ctx.scale(1 + up, 1 + up);
        ctx.rotate(q.dir);
        for (let n = 3; n >= 0; n--) {
          ctx.save();
          ctx.translate((n / 3) * thick, 0);
          ctx.scale(c, 1);
          ctx.rotate(-q.dir);
          ctx.drawImage(n ? sides[q.kind] : faces[q.kind][q.v], -size / 2, -size / 2, size, size);
          ctx.restore();
        }
        // glaze flashes as it passes the light
        const flash = Math.exp(-((a - 0.55) ** 2) / 0.05);
        ctx.restore();
        if (flash > 0.05) light(ctx, q.x, q.y - 20, R * 1.1, "#ffffff", flash * 0.5);
      }
    },
  };
};
