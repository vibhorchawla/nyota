/**
 * Moments in 3D for the festivals: fired clay, lacquered wood, glass, silk, brass and folded paper.
 * Each has a camera move of its own, and stops on a picture with a quiet place for the names.
 */
import { luminance, mix, type Moment } from "../card";
import { rngFrom } from "../rng";
import { BRASS, gold, marigold, petalPic, print, roundPic, whiteCloud, type Act, type Kit, type Pic, type V3 } from "./moments";
import { canvas, clamp, ease, easeBack, lerp, span, TAU, vgrad, type Ctx } from "./paint";
import { at, type Cast, type Eye, type Paint } from "./solid";

type Fest = Extract<Moment, "kites" | "pots" | "carpet" | "sticks" | "drums" | "coins" | "bangles" | "parasols" | "lamptower" | "wheel" | "leaves" | "starlamps" | "planes" | "pennants" | "thread" | "lotus">;

/* ---------- small helpers ---------- */
/** A rod from one point to another. */
const rod = (c: Cast, a: V3, b: V3, r: number, p: Paint, shape: "wire" | "tube" = "wire") => {
  const [x, y, z] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(x, y, z) || 0.001;
  c.add(shape, at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2).y(Math.atan2(x, z)).x(Math.acos(clamp(y / l, -1, 1))).size(r, l * 1.01, r), p);
};
const mid = (a: V3, b: V3, t: number, sag = 0): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
/** A cord that hangs between two points. */
const cord = (c: Cast, a: V3, b: V3, sag: number, n: number, r: number, p: Paint) => { for (let i = 0; i < n; i++) rod(c, mid(a, b, i / n, sag), mid(a, b, (i + 1) / n, sag), r, p); };
/** Turns a flat picture to face the lens. */
const facing = (e: Eye, x: number, z: number) => Math.atan2(e.from[0] - x, e.from[2] - z);
/** Lays a grey texture over whatever is painted, as tooth or grain. */
const grained = (x: Ctx, im: HTMLImageElement | null, w: number, h: number, a: number, size = 512, how: GlobalCompositeOperation = "overlay") => {
  if (!im) return;
  x.save();
  x.globalCompositeOperation = how;
  x.globalAlpha = a;
  for (let i = 0; i < w; i += size) for (let j = 0; j < h; j += size) x.drawImage(im, i, j, size, size);
  x.restore();
};
/** Scuffs, chips and rubbed places. */
const worn = (x: Ctx, w: number, h: number, n: number, tone: string, seed: number, big = 9) => {
  const r = rngFrom(seed);
  for (let i = 0; i < n; i++) {
    x.fillStyle = tone;
    x.globalAlpha = 0.05 + r() * 0.3;
    x.beginPath();
    x.ellipse(r() * w, r() * h, 0.6 + r() ** 5 * big, 0.5 + r() ** 5 * big * 0.5, r() * 3, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
};
/** Raised work on metal: the same line lit from above and shaded from below. */
const raised = (x: Ctx, line: () => void, width: number, light = "#fff6cf", dark = "#5a3606") => {
  for (const [d, tone, a] of [[1.6, dark, 0.75], [-1.4, light, 0.9], [0, "#d9a13a", 0.9]] as const) {
    x.save();
    x.translate(d * width * 0.45, d * width * 0.45);
    x.strokeStyle = tone;
    x.globalAlpha = a;
    x.lineWidth = width;
    x.lineJoin = "round";
    line();
    x.restore();
  }
};
/** Keeps a picture whole in the middle and lets it melt away to nothing at its edge. */
const melt = (c: Pic, from = 0.45): Pic => {
  const x = c.getContext("2d")!;
  const r = c.width / 2;
  const g = x.createRadialGradient(r, r, r * from, r, r, r);
  g.addColorStop(0, "#000"); g.addColorStop(0.5, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.globalCompositeOperation = "destination-in"; x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  return c;
};
/** A pole that runs down out of sight. */
const polePic = (tone: string, light: string, end: number): Pic => {
  const [c, x] = canvas(32, 512);
  x.fillStyle = tone; x.fillRect(0, 0, 32, 512);
  for (let i = 0; i < 40; i++) { x.fillStyle = light; x.globalAlpha = 0.12; x.fillRect((i * 13) % 32, 0, 1, 512); }
  x.globalAlpha = 1; x.globalCompositeOperation = "destination-in"; x.fillStyle = vgrad(x, 0, 512, [[0, "#000"], [end - 0.25, "#000"], [end, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0)"]]); x.fillRect(0, 0, 32, 512);
  return c;
};
const flamePic = (): Pic => {
  const [c, x] = canvas(96, 192);
  for (const [s, tone, a] of [[1, "#ff6a10", 0.55], [0.82, "#ffa52e", 0.9], [0.6, "#ffe08a", 1], [0.36, "#fffbe6", 1]] as const) {
    x.globalAlpha = a;
    x.shadowColor = tone;
    x.shadowBlur = 12;
    x.fillStyle = tone;
    x.beginPath();
    x.moveTo(48, 176 - 168 * s);
    x.bezierCurveTo(48 + 30 * s, 176 - 92 * s, 48 + 38 * s, 176 - 12 * s, 48, 178);
    x.bezierCurveTo(48 - 38 * s, 176 - 12 * s, 48 - 30 * s, 176 - 92 * s, 48, 176 - 168 * s);
    x.fill();
  }
  return c;
};

/* ---------- kites ---------- */
/** Tissue on a bamboo spine and bow, the seams showing dark where the sheets are pasted. */
const kitePic = (k: Kit, tones: [string, string, string], cut: number, photo?: Pic): Pic => {
  const [c, x] = canvas(640, 640);
  const [top, right, foot, left]: [number, number][] = [[320, 20], [620, 292], [320, 590], [20, 292]];
  const shape = new Path2D();
  for (const p of [top, right, foot, left]) shape.lineTo(...p);
  shape.closePath();
  const tail = new Path2D("M320 556 L276 634 L364 634 Z");
  x.fillStyle = tones[2];
  x.fill(tail);
  x.save();
  x.clip(shape);
  x.fillStyle = tones[0];
  x.fillRect(0, 0, 640, 640);
  x.fillStyle = tones[1];
  if (photo) {
    x.fillRect(0, 0, 640, 640);
    x.save();
    x.beginPath();
    x.moveTo(320, 96); x.lineTo(540, 294); x.lineTo(320, 512); x.lineTo(100, 294);
    x.clip();
    x.drawImage(photo, 88, 72, 464, 464);
    x.restore();
  } else if (cut === 0) { x.fillRect(320, 0, 320, 640); x.fillStyle = tones[2]; x.beginPath(); x.arc(320, 300, 92, 0, TAU); x.fill(); }
  else if (cut === 1) { x.fillRect(0, 292, 640, 400); x.fillStyle = tones[2]; x.beginPath(); x.moveTo(320, 292); x.lineTo(470, 440); x.lineTo(320, 592); x.lineTo(170, 440); x.fill(); }
  else if (cut === 2) { for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? tones[1] : i === 2 ? tones[2] : tones[0]; x.fillRect(0, 20 + i * 114, 640, 114); } }
  else { x.fillRect(320, 0, 320, 292); x.fillRect(0, 292, 320, 400); }
  // creases and the cloudy grain of handmade tissue
  grained(x, k.tex.paper, 640, 640, 0.75, 640);
  x.strokeStyle = "rgba(40,20,20,.16)";
  x.lineWidth = 9;
  for (const q of cut === 1 || cut === 3 ? ["M0 292 H640", "M320 0 V640"] : ["M320 0 V640"]) x.stroke(new Path2D(q));
  x.restore();
  // hem folded over its thread
  x.strokeStyle = "rgba(30,14,14,.22)";
  x.lineWidth = 12;
  x.stroke(shape);
  x.strokeStyle = "rgba(255,255,255,.5)";
  x.lineWidth = 2;
  x.stroke(shape);
  for (const [w, tone] of [[11, "rgba(40,20,8,.3)"], [6, "#a87a3a"], [2, "#e7c98a"]] as const) {
    x.strokeStyle = tone;
    x.lineWidth = w;
    x.stroke(new Path2D("M320 22 V588"));
    x.stroke(new Path2D("M24 290 Q320 -18 616 290"));
  }
  return c;
};
function kites(k: Kit): Act {
  const pics = [
    kitePic(k, ["#d8202c", "#f5b21a", "#fbf3e2"], 0), kitePic(k, ["#fbf3e2", "#b3123a", "#fbf3e2"], 9, k.photo(0)),
    kitePic(k, ["#1766a8", "#f7efe0", "#e8531c"], 1), kitePic(k, ["#1f8f5f", "#f4d03a", "#c8143c"], 2),
    kitePic(k, ["#7a1f7d", "#f07a1e", "#ffffff"], 3), kitePic(k, ["#fbf3e2", "#12566e", "#f0a020"], 9, k.photo(1)),
  ];
  const puff = [k.tex.cloud1, k.tex.cloud2].map(whiteCloud);
  // where each one flies: across, up, back, size, picture
  const all: [number, number, number, number, number][] = [
    [0.05, 2.75, -1.6, 2.15, 1], [-2.35, 1.5, -1.4, 1.35, 0], [1.75, 4.5, -3.4, 1.75, 2], [-1.9, 4.9, -4.2, 1.8, 4], [2.2, 1.25, -1.2, 1.25, 3],
    [2.9, 3.0, -6.2, 1.5, 0], [-3.3, 3.5, -7.4, 1.7, 5], [0.6, 6.4, -8.5, 1.5, 3], [-1, 5.9, -11, 1.4, 2], [4.6, 5.8, -12, 1.6, 4], [-5.2, 6.6, -13, 1.6, 0], [1.9, 4.3, -14, 1.2, 1],
  ];
  const line: Paint = { color: "#fffdf4", gloss: 0.3, a: 0.75 };
  return {
    back: ["#3d86c6", "#f3e6cd"], lamp: [3, 9, 4], warm: "#fff3d6", strength: 1.05, clear: 24, near: 1.5, when: 0.58, words: -0.66, dim: 0.5,
    eye: (q, t) => { const e = ease(q); return { from: [lerp(1.5, 0, e) + Math.sin(t * 0.3) * 0.04, lerp(-3.4, 1.7, e), lerp(4.6, 4.9, e)], to: [0, lerp(3.4, 2.05, e), lerp(-3, -5, e)], roll: lerp(0.3, 0, e) }; },
    cast(c, q, t, tall) {
      for (const [x, y, z, s, n] of [[-4, 1.2, -16, 9, 0], [5.5, 3.2, -18, 11, 1], [-1, -1.4, -15, 10, 1], [3.2, 9, -19, 9, 0]] as const) if (puff[n]) c.add("card", at(x + q * 0.8 + t * 0.02, y, z).size(s, s * 0.55), { pic: puff[n], glow: 1, a: 0.85 });
      all.forEach(([wide, high, z, s, n], i) => {
        const [x, y] = i === 4 && !tall ? [1.5, 0.7] : [wide, high];
        const f = i * 1.7;
        const gust = Math.sin(t * 1.1 + f) * 0.5 + Math.sin(t * 2.3 + f * 2) * 0.2;
        const rise = (1 - ease(span(q, 0, 0.75))) * (1.2 + (i % 3) * 0.8);
        const p: V3 = [x + gust * 0.14, y - rise + Math.sin(t * 0.8 + f) * 0.07, z];
        const g = at(...p).y(-x * 0.1 + gust * 0.16).x(-0.5 + Math.sin(t * 1.4 + f) * 0.05).z(gust * 0.16 + (i % 2 ? 0.1 : -0.12));
        c.add("sheet", g.size(s), { pic: pics[n], back: pics[n], bend: 0.62, gloss: 0.22, glow: 0.34 });
        const from: V3 = [g.m[12], g.m[13], g.m[14]];
        cord(c, from, [x * 0.45, -7, z + 6], 1.1, 7, 0.0045, line);
      });
    },
  };
}

/* ---------- pots ---------- */
const clayPic = (k: Kit, seed: number, rich: boolean): Pic => {
  const [c, x] = canvas(1536, 768);
  const r = rngFrom(seed);
  const base = rich ? "#b5562c" : "#a9532f";
  x.fillStyle = vgrad(x, 0, 768, [[0, mix(base, "#3a170a", 0.5)], [0.28, mix(base, "#ffd0a0", 0.16)], [0.6, base], [1, mix(base, "#35160c", 0.55)]]);
  x.fillRect(0, 0, 1536, 768);
  // the flame side of the kiln, and the smoky one
  for (let i = 0; i < 16; i++) { const [a, b, s] = [r() * 1536, 300 + r() * 460, 90 + r() * 190]; for (const o of [-1536, 0, 1536]) { const g = x.createRadialGradient(a + o, b, 0, a + o, b, s); g.addColorStop(0, r() < 0.5 ? "rgba(40,18,10,.3)" : "rgba(240,150,90,.2)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, 1536, 768); } }
  grained(x, k.tex.paper, 1536, 768, 0.9, 384);
  // throwing lines from the wheel
  for (let y = 150; y < 768; y += 3 + r() * 5) { x.fillStyle = r() < 0.5 ? "rgba(255,210,170,.07)" : "rgba(40,14,4,.1)"; x.fillRect(0, y, 1536, 1 + r() * 1.6); }
  const ring = (y: number, h: number, tone: string) => { x.fillStyle = tone; for (let a = 0; a < 1536; a += 6) x.fillRect(a, y + Math.sin(a * 0.021) * 1.5 + r() * 0.8, 7, h + r() * 1.2); };
  const [white, ochre, red] = ["#f3e8d2", "#e7a62c", "#7c1822"];
  x.globalAlpha = 0.94;
  ring(322, 7, white); ring(338, 52, red); ring(398, 7, white); ring(470, 6, white);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * 1536;
    x.fillStyle = white;
    for (const o of [0, 1, 2, 3, 4, 5]) { x.save(); x.translate(a, 364); x.rotate((o / 6) * TAU); x.beginPath(); x.ellipse(0, -11, 4.4, 8 + r(), 0, 0, TAU); x.fill(); x.restore(); }
    x.fillStyle = ochre; x.beginPath(); x.arc(a, 364, 4.5, 0, TAU); x.fill();
    x.fillStyle = white; x.beginPath(); x.arc(a + 1536 / n / 2, 364, 3.4, 0, TAU); x.fill();
    // hanging petals under the band
    x.strokeStyle = white; x.lineWidth = 4; x.beginPath(); x.moveTo(a - 31, 410); x.quadraticCurveTo(a - 24, 452, a, 462); x.quadraticCurveTo(a + 24, 452, a + 31, 410); x.stroke();
    x.fillStyle = ochre; x.beginPath(); x.ellipse(a, 426, 6, 13, 0, 0, TAU); x.fill();
  }
  x.globalAlpha = 1;
  worn(x, 1536, 768, 900, mix(base, "#3a170a", 0.3), seed + 1, 12);
  return c;
};
const jutePic = (): Pic => {
  const [c, x] = canvas(64, 128);
  x.fillStyle = "#b8935a"; x.fillRect(0, 0, 64, 128);
  for (let i = -8; i < 20; i++) { x.strokeStyle = i % 2 ? "#7c5a2c" : "#dfc08a"; x.lineWidth = 4; x.beginPath(); x.moveTo(-4, i * 9); x.lineTo(68, i * 9 - 34); x.stroke(); }
  return c;
};
function pots(k: Kit): Act {
  const clay = [0, 1, 2].map((i) => clayPic(k, 11 + i * 7, i === 0));
  const jute: Paint = { pic: jutePic(), tile: [1, 110], gloss: 0.05 };
  const buds = ["#f08a12", "#ffc21f"].map((c, i) => marigold(c, i + 4));
  const cream: Paint = { color: "#fffaf0", gloss: 0.62, glow: 0.12 };
  // across, drop, back, size, look
  const all: [number, number, number, number, number][] = [[0, 2.95, 0, 0.98, 0], [-1.55, 2.15, -1.3, 0.62, 1], [1.6, 2.4, -1.1, 0.66, 2], [-0.85, 1.35, -2.5, 0.56, 2], [1.05, 1.2, -2.7, 0.52, 1], [-2.5, 2.9, -2.6, 0.6, 2], [2.7, 3, -2.9, 0.62, 1]];
  return {
    near: 1.28, back: 0.5, lamp: [-3.5, 4.5, 4.5], warm: "#ffe6c2", strength: 1.35, clear: 30, words: -0.66, when: 0.62,
    eye: (q, t) => { const a = lerp(1.25, -0.16, ease(q)); const d = lerp(4.1, 5.9, ease(q)); return { from: [Math.sin(a) * d, lerp(-2.9, 0.55, ease(q)) + Math.sin(t * 0.4) * 0.02, Math.cos(a) * d], to: [0, lerp(1.1, 0.25, ease(q)), -0.3] }; },
    cast(c, q, t) {
      all.forEach(([x, drop, z, s, n], i) => {
        const swing = Math.sin(t * 1.05 + i * 1.9) * 0.05 + Math.sin(q * 9 + i) * 0.09 * (1 - q);
        const hang = at(x, 18, z).z(swing * 0.2).x(swing * 0.12);
        const g = hang.to(0, -drop - 14.1, 0).y(i * 1.3 + t * 0.06 + q * 1.1);
        c.add("pot", g.size(s), { pic: clay[n], gloss: 0.16 });
        // a sling of jute: round the neck, under the belly, up to one knot
        const knot = drop + 14.1 - s * 2.05;
        rod(c, [hang.m[12], hang.m[13], hang.m[14]], ((m) => [m[12], m[13], m[14]] as V3)(hang.to(0, -knot, 0).m), 0.034, jute, "tube");
        c.add("bead", hang.to(0, -knot, 0).size(0.075, 0.1, 0.075), { ...jute, tile: [1, 2] });
        for (let j = 0; j < 4; j++) {
          const a = (j / 4) * TAU + 0.4;
          const spots = [[0.03, 2.05], [0.62, 0.68], [0.9, 0.4], [1.005, 0.06], [0.95, -0.3], [0.73, -0.62], [0.38, -0.84], [0.04, -0.9]].map(([r, y]) => g.to(Math.sin(a) * r * s, y * s, Math.cos(a) * r * s).m);
          for (let m = 1; m < spots.length; m++) rod(c, [spots[m - 1][12], spots[m - 1][13], spots[m - 1][14]], [spots[m][12], spots[m][13], spots[m][14]], 0.019, jute);
        }
        c.add("ring", g.to(0, 0.7 * s, 0).x(TAU / 4).size(0.53 * s, 0.53 * s, 0.7 * s), { ...jute, tile: [24, 1] });
        if (i) return;
        // butter heaped over the lip, and soft where it has run over
        for (const [a, r, y, w, h] of [[0, 0, 0.94, 0.56, 0.36], [0.7, 0.13, 1.13, 0.4, 0.24], [3.6, 0.15, 1.1, 0.42, 0.22], [2, 0.05, 1.27, 0.27, 0.19], [5.3, 0.06, 1.38, 0.14, 0.13]]) c.add("ball", g.to(Math.sin(a) * r * s, y * s, Math.cos(a) * r * s).size(w * s, h * s, w * s), cream);
        for (const [a, w] of [[0.5, 0.2], [-0.9, 0.15], [2.2, 0.18], [3.9, 0.16]]) c.add("ball", g.y(a).to(0, 0.95 * s, 0.56 * s).size(w * s, w * 0.62 * s, 0.1 * s), cream);
        for (let j = 0; j < 18; j++) { const a = (j / 18) * TAU; c.add("dome", g.y(a).to(0, (0.5 - 0.06 * Math.sin(a * 3)) * s, 0.8 * s).x(-0.35).size(0.3 * s), { pic: buds[j % 2], gloss: 0.08 }); }
      });
    },
  };
}

/* ---------- a floating flower carpet ---------- */
function carpet(k: Kit): Act {
  const flowers = ["#f08a12", "#ffcc26", "#b01236", "#fbf4e4", "#7a2a8e"].map((c, i) => marigold(c, i + 9));
  const loose = ["#b01236", "#ffcc26", "#f6d9dd"].map(petalPic);
  const rings = [[0.5, 8, 1], [0.84, 13, 0], [1.18, 18, 2], [1.52, 24, 3], [1.86, 29, 4], [2.2, 34, 1], [2.52, 40, 0]];
  const [floor, x] = canvas(768, 768);
  x.fillStyle = "#5b1f18"; x.fillRect(0, 0, 768, 768);
  grained(x, k.tex.marble, 768, 768, 0.5, 768, "multiply");
  worn(x, 768, 768, 900, "#2a0a06", 5, 9); worn(x, 768, 768, 600, "#b06a50", 6, 4);
  melt(floor, 0.3);
  const drift = Array.from({ length: 34 }, () => [(k.rnd() - 0.5) * 7, k.rnd() * 4.5, (k.rnd() - 0.5) * 6, k.rnd() * TAU]);
  const face = roundPic(k.photo(0));
  return {
    near: 1.12, back: [mix(k.card.palette.deep, "#33100c", 0.7), "#190706"], lamp: [-3, 6, 3.5], warm: "#ffe8c4", strength: 1.5, clear: 30, words: -0.66, when: 0.64,
    eye: (q, t) => { const e = ease(q); const a = lerp(-1.5, 0, e); const lean = lerp(0.02, 0.98, ease(span(q, 0.15, 0.9))); const d = lerp(5.4, 7.4, e); return { from: [Math.sin(a) * Math.sin(lean) * d, Math.cos(lean) * d + 0.35, Math.cos(a) * Math.sin(lean) * d + 0.02], to: [0, lerp(0, 0.1, e) + Math.sin(t * 0.3) * 0.02, lerp(0, 0.55, e)] }; },
    cast(c, q, t) {
      c.add("card", at(0, -0.62, 0).x(-TAU / 4).size(15), { pic: floor, gloss: 0.04 });
      c.add("card", at(0, -0.6, 0).x(-TAU / 4).size(7.2), { pic: k.glow("#080100"), a: 0.75 });
      rings.forEach(([r, n, tone], ring) => {
        const o = ease(span(q, 0.12 + ring * 0.05, 0.5 + ring * 0.05));
        const wave = Math.sin(t * 0.8 - ring * 0.7) * 0.03 * o + Math.sin(o * Math.PI) * 0.35;
        const y = -0.52 + o * (0.12 + (rings.length - ring) * 0.16) + wave;
        const spin = (ring % 2 ? 1 : -1) * ((1 - ease(q)) * 1.4 + t * 0.03);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + spin;
          c.add("dome", at(Math.sin(a) * r, y, Math.cos(a) * r).x(-TAU / 4 + 0.62 * ease(span(q, 0.25, 0.9))).y(Math.sin(i * 5.3) * 0.16).z(i * 2.4).size(0.45, 0.45, 0.36), { pic: flowers[i % 6 === 0 && ring % 2 ? (tone + 2) % 5 : tone], gloss: 0.08 });
        }
      });
      // the picture at its heart lifts and looks up
      const up = ease(span(q, 0.5, 0.86));
      const g = at(0, -0.35 + up * 1.62, up * -0.1).x(-TAU / 4 * (1 - up) - up * 0.36);
      c.add("medal", g.size(lerp(0.72, 1.7, up)), gold(k.gold));
      c.add("card", g.to(0, 0, 0.055 * lerp(0.72, 1.7, up)).size(lerp(0.72, 1.7, up) * 0.92), { pic: face, glow: 0.3, gloss: 0.3 });
      drift.forEach(([a, b, z, f], i) => c.add("sheet", at(a + Math.sin(t * 0.6 + f) * 0.2, ((b - t * 0.16 - q * 1.4) % 4.5 + 4.5) % 4.5 - 0.55, z).x(f + t * 0.5).y(f * 2).size(0.19), { pic: loose[i % 3], bend: 1.3, gloss: 0.15 }));
    },
  };
}

/* ---------- dandiya ---------- */
const stickPic = (k: Kit, a: string, b: string): Pic => {
  const [c, x] = canvas(256, 1024);
  x.fillStyle = a; x.fillRect(0, 0, 256, 1024);
  grained(x, k.tex.wood, 256, 1024, 0.5, 256);
  const band = (y: number, h: number, tone: string) => { x.fillStyle = tone; x.fillRect(0, y, 256, h); };
  for (const y of [40, 150, 480, 830, 940]) { band(y, 46, "#c9962c"); band(y + 5, 5, "#fff0b8"); band(y + 34, 6, "#6a4410"); for (let i = 0; i < 8; i++) { x.fillStyle = "#e9f4ff"; x.beginPath(); x.arc(16 + i * 32, y + 23, 8, 0, TAU); x.fill(); x.fillStyle = "#4b5a70"; x.beginPath(); x.arc(18 + i * 32, y + 26, 4.5, 0, TAU); x.fill(); } }
  // zari tape wound round between the bands
  for (const [y, h] of [[200, 276], [530, 296]]) { x.save(); x.beginPath(); x.rect(0, y, 256, h); x.clip(); for (let i = -6; i < 14; i++) { x.strokeStyle = b; x.lineWidth = 17; x.beginPath(); x.moveTo(0, y + i * 44 + 90); x.lineTo(256, y + i * 44); x.stroke(); x.strokeStyle = "#f2cf74"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, y + i * 44 + 102); x.lineTo(256, y + i * 44 + 12); x.stroke(); } x.restore(); }
  worn(x, 256, 1024, 260, "#2b1408", 8, 5);
  return c;
};
function sticks(k: Kit): Act {
  const pics = [stickPic(k, "#a3142c", "#f0a51e"), stickPic(k, "#0f6a5a", "#f4e2b8"), stickPic(k, "#5b1f78", "#ee5c8a")];
  const spark = k.glow("#ffd48a");
  const lamps = Array.from({ length: 30 }, (_, i) => ({ a: k.rnd() * TAU, y: -2.5 + k.rnd() * 6, r: 6 + k.rnd() * 5, tone: ["#ffb347", "#ff7a59", "#ffe0a0", k.card.palette.bloom[0]][i % 4], s: 0.5 + k.rnd() * 1 }));
  const stick = (c: Cast, g: ReturnType<typeof at>, n: number, s: number) => {
    c.add("tube", g.size(0.052 * s, 1.9 * s, 0.052 * s), { pic: pics[n % 3], gloss: 0.6 });
    for (const e of [-1, 1]) {
      c.add("bead", g.to(0, e * 0.965 * s, 0).size(0.07 * s), gold(k.gold));
      for (let j = 0; j < 5; j++) c.add("wire", g.to(0, e * 0.99 * s, 0).z(Math.sin(j * 2.3) * 0.35).x(Math.cos(j * 2.3) * 0.35).to(0, e * 0.13 * s, 0).size(0.011 * s, 0.26 * s, 0.011 * s), { color: j % 2 ? "#f0a51e" : "#c2183e", gloss: 0.3 });
    }
  };
  return {
    near: 1.34, back: [mix(k.card.palette.deep, "#1c0716", 0.45), "#080308"], lamp: [-2.5, 4, 5], warm: "#ffe2b6", strength: 1.55, clear: 24, words: -0.68, when: 0.64,
    eye: (q, t) => { const e = ease(q); const a = lerp(-2.2, 0, e); const d = lerp(2.3, 6.1, ease(span(q, 0.05, 0.85))); return { from: [Math.sin(a) * d, lerp(-0.5, 0.95, e) + Math.sin(t * 0.3) * 0.02, Math.cos(a) * d], to: [0, lerp(0.5, 0.02, e), 0], roll: lerp(-0.35, 0, e) }; },
    cast(c, q, t) {
      for (const l of lamps) { const [x, z] = [Math.sin(l.a) * l.r, Math.cos(l.a) * l.r]; if (z > 3) continue; c.add("card", at(x, l.y, z).y(Math.atan2(-x, -z + 4)).size(l.s * (1 + 0.12 * Math.sin(t * 2 + l.a * 5))), { pic: k.glow(l.tone), glow: 1.3, a: 0.5 }); }
      // the pair in front: apart, then they meet on the beat
      const beat = q < 0.72 ? Math.abs(Math.sin(q * 15)) : lerp(Math.abs(Math.sin(0.72 * 15)), 0, ease(span(q, 0.72, 0.84)));
      const open = 0.62 + beat * 0.5;
      for (const s of [-1, 1]) stick(c, at(s * beat * 0.34, 0.72, s * 0.056).z(s * open).y(s * (q * 7 + t * 0.15)), s > 0 ? 0 : 1, 1.5);
      const hit = Math.max(0, 1 - beat * 5) * (0.75 + 0.25 * Math.sin(t * 9));
      if (hit > 0.02) { c.add("card", at(0, 0.72, 0.3).size(1.5), { pic: spark, glow: 1.5, a: hit * 0.75 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; const d = 0.25 + ((i * 0.37 + q * 3 + t * 0.4) % 1) * 0.75; c.add("card", at(Math.cos(a) * d, 0.72 + Math.sin(a) * d, 0.32).size(0.05), { pic: spark, glow: 1.6, a: hit * (1 - d) }); } }
      // and the ring of dancers' sticks going round behind
      const up = ease(span(q, 0.3, 0.95));
      const hub = at(0, 0.72, lerp(0, -0.7, up)).x(lerp(0.42, TAU / 4, up)).y(q * 4.2 + t * 0.16);
      for (let i = 0; i < 9; i++) {
        const swing = Math.sin(q * 15 + t * 1.6 + i * 0.9);
        const m = hub.y((i / 9) * TAU).to(0, 0, lerp(3, 1.92, up)).m;
        const g = at(m[12], m[13], m[14]).y((1 - up) * ((i / 9) * TAU + q * 4.2)).z(up * (((i / 9) * TAU + q * 4.2 + t * 0.16) + Math.PI));
        for (const s of [-1, 1]) stick(c, g.to(s * 0.07, 0, s * 0.045).z(s * (0.62 + swing * 0.16)), i + (s > 0 ? 1 : 0), lerp(0.62, 0.5, up));
      }
    },
  };
}

/* ---------- a dhol ---------- */
const barrelPic = (k: Kit): Pic => {
  const [c, x] = canvas(1536, 768);
  x.fillStyle = "#b04222"; x.fillRect(0, 0, 1536, 768);
  if (k.tex.wood) { x.save(); x.translate(0, 768); x.rotate(-TAU / 4); x.globalAlpha = 0.6; x.globalCompositeOperation = "overlay"; for (let a = 0; a < 768; a += 384) for (let b = 0; b < 1536; b += 384) x.drawImage(k.tex.wood, a, b, 384, 384); x.restore(); }
  // staves
  for (let i = 0; i < 20; i++) { x.fillStyle = "rgba(20,4,0,.5)"; x.fillRect(i * 76.8, 0, 2, 768); x.fillStyle = "rgba(255,190,140,.14)"; x.fillRect(i * 76.8 + 2, 0, 2, 768); }
  const gilt = "#d59c33";
  for (const y of [78, 660]) { x.fillStyle = gilt; x.fillRect(0, y, 1536, 30); x.fillStyle = "#3b1607"; for (let i = 0; i < 64; i++) { x.beginPath(); x.arc(12 + i * 24, y + 15, 5, 0, TAU); x.fill(); } }
  for (let i = 0; i < 8; i++) { const a = 96 + i * 192; x.strokeStyle = gilt; x.lineWidth = 6; for (let j = 0; j < 8; j++) { x.save(); x.translate(a, 384); x.rotate((j / 8) * TAU); x.beginPath(); x.moveTo(0, -16); x.quadraticCurveTo(24, -52, 0, -84); x.quadraticCurveTo(-24, -52, 0, -16); x.stroke(); x.restore(); } x.fillStyle = gilt; x.beginPath(); x.arc(a, 384, 12, 0, TAU); x.fill(); }
  worn(x, 1536, 768, 900, "#2a0c04", 21, 12); worn(x, 1536, 768, 260, "#d9935e", 22, 9);
  return c;
};
const skinPic = (k: Kit): Pic => {
  const [c, x] = canvas(768, 768);
  const g = x.createRadialGradient(384, 384, 20, 384, 384, 384);
  for (const [o, t] of [[0, "#c9a678"], [0.2, "#dcbf92"], [0.62, "#efdcb6"], [0.86, "#e3c795"], [0.93, "#8c5c30"], [1, "#5b3515"]] as const) g.addColorStop(o, t);
  x.fillStyle = g; x.beginPath(); x.arc(384, 384, 384, 0, TAU); x.fill();
  x.save(); x.beginPath(); x.arc(384, 384, 384, 0, TAU); x.clip();
  grained(x, k.tex.paper, 768, 768, 0.9, 768);
  const r = rngFrom(31);
  // veins in the hide, and where the sticks have landed
  for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(110,62,26,${0.06 + r() * 0.1})`; x.lineWidth = 1 + r() * 3; let [a, b, d] = [r() * 768, r() * 768, r() * TAU]; x.beginPath(); x.moveTo(a, b); for (let j = 0; j < 12; j++) { d += (r() - 0.5) * 1.1; a += Math.cos(d) * 30; b += Math.sin(d) * 30; x.lineTo(a, b); } x.stroke(); }
  for (let i = 0; i < 70; i++) { const s = 14 + r() * 40; const [a, b] = [384 + (r() - 0.5) * 210, 400 + (r() - 0.5) * 200]; const q = x.createRadialGradient(a, b, 0, a, b, s); q.addColorStop(0, "rgba(96,56,26,.13)"); q.addColorStop(1, "rgba(96,56,26,0)"); x.fillStyle = q; x.fillRect(a - s, b - s, s * 2, s * 2); }
  x.restore();
  return c;
};
function drums(k: Kit): Act {
  const wood = barrelPic(k);
  const hide = skinPic(k);
  const dust = [k.card.palette.bloom[0], "#f2a91f", k.card.palette.bloom[1]].map((tone, i) => { const src = k.tex[i % 2 ? "powder1" : "powder2"]; if (!src) return k.glow(tone); const [c, x] = canvas(380, 380); x.drawImage(src, 0, 0, 380, 380); x.globalCompositeOperation = "source-in"; x.fillStyle = tone; x.fillRect(0, 0, 380, 380); return c; });
  const rope: Paint = { color: "#f0e2c2", gloss: 0.12 };
  const beats = [0.2, 0.33, 0.46, 0.59, 0.72];
  return {
    near: 1.5, back: [mix(k.card.palette.bloom[0], "#2a0a08", 0.72), mix(k.card.palette.deep, "#0a0302", 0.7)], lamp: [-3, 4.5, 5], warm: "#ffe4ba", strength: 1.6, clear: 26, words: -0.7, when: 0.66,
    eye: (q, t) => { const e = ease(q); const a = lerp(1.5, 0.05, e); const d = lerp(3.4, 6.4, e); return { from: [Math.sin(a) * d, lerp(0.15, 1.05, e) + Math.sin(t * 0.35) * 0.02, Math.cos(a) * d], to: [0, lerp(0.45, 0.2, e), 0] }; },
    cast(c, q, t) {
      const last = [...beats].reverse().find((b) => q >= b) ?? -9;
      const hit = Math.exp(-(q - last) * 26) * (q > last ? 1 : 0) + 0.25 * Math.exp(-((t * 1.4) % 1) * 6);
      const shake = Math.sin((q - last) * 190 + t * 40) * hit * 0.02;
      const g = at(0, 0.72 + shake, 0).y(lerp(1.5, 0.66, ease(q)) + Math.sin(t * 0.5) * 0.04).z(TAU / 4 + 0.16 + Math.sin(t * 0.7) * 0.02).size(1.06);
      c.add("barrel", g.size(0.92, 2.1, 0.92), { pic: wood, gloss: 0.55 });
      for (const s of [-1, 1]) {
        const head = g.to(0, s * 1.06, 0).x(s > 0 ? -TAU / 4 : TAU / 4);
        c.add("skin", head.to(0, 0, 0.02 + hit * 0.05 * (s < 0 ? 1 : 0.4)).size(1.66, 1.66, 1 - hit * 1.7), { pic: hide, gloss: 0.22 });
        c.add("ring", g.to(0, s * 1.04, 0).x(TAU / 4).size(0.82, 0.82, 1), { color: "#8a5a2c", gloss: 0.35 });
        c.add("ring", g.to(0, s * 0.94, 0).x(TAU / 4).size(0.84, 0.84, 0.8), BRASS);
      }
      const n = 13;
      for (let i = 0; i < n; i++) for (const d of [0, 0.5]) {
        const spot = (u: number, a: number): V3 => { const r = 0.94 - 0.17 * (u * 2) ** 2 * 0.9 + 0.015; const m = g.to(Math.sin(a) * r, u * 2.1, Math.cos(a) * r).m; return [m[12], m[13], m[14]]; };
        const [a, b] = [((i + (d ? 0 : 0)) / n) * TAU, ((i + 0.5 + d) / n) * TAU];
        const pts = d ? [spot(-0.45, ((i + 0.5) / n) * TAU), spot(-0.15, ((i + 0.67) / n) * TAU), spot(0.15, ((i + 0.83) / n) * TAU), spot(0.45, b)] : [spot(0.45, a), spot(0.15, a + (b - a) / 3), spot(-0.15, a + ((b - a) * 2) / 3), spot(-0.45, b)];
        for (let j = 1; j < pts.length; j++) rod(c, pts[j - 1], pts[j], 0.021, rope);
      }
      // silk pompoms at the near hoop
      const low = Array.from({ length: 24 }, (_, i) => (i / 24) * TAU).reduce((a, b) => (g.to(Math.sin(b), -0.94, Math.cos(b)).m[13] < g.to(Math.sin(a), -0.94, Math.cos(a)).m[13] ? b : a));
      for (let i = 0; i < 5; i++) { const a = low + (i - 2) * 0.24; const m = g.to(Math.sin(a) * 0.92, -0.94, Math.cos(a) * 0.92).m; const s = Math.sin(t * 1.8 + i) * 0.03 + hit * 0.1; const end: V3 = [m[12] + s, m[13] - 0.42 - (i % 2) * 0.16, m[14] + 0.05]; rod(c, [m[12], m[13], m[14]], end, 0.01, { color: "#f2c14a" }); c.add("bead", at(...end).size(0.085), { color: ["#d21f4a", "#f2a91f", "#1f8f6a"][i % 3], gloss: 0.06 }); for (let j = 0; j < 4; j++) c.add("wire", at(end[0], end[1] - 0.13, end[2]).z((j - 1.5) * 0.12).size(0.011, 0.2, 0.011), { color: ["#d21f4a", "#f2a91f", "#1f8f6a"][i % 3] }); }
      // the two sticks: a bent one for the deep side, a cane for the high
      const swing = Math.exp(-Math.abs(((q - last) * 9) % 1) * 3);
      for (const s of [-1, 1]) { const m = g.to(0, s * (1.14 + (1 - swing) * 0.42), s < 0 ? 0.3 : 0.2).m; const tip: V3 = [m[12], m[13], m[14]]; const grip: V3 = [tip[0] + s * -0.62, tip[1] + 1.05 + (1 - swing) * 0.3, tip[2] + 0.75]; rod(c, tip, mid(tip, grip, 0.4, s > 0 ? 0 : 0.05), s > 0 ? 0.02 : 0.045, { color: "#c9975a", gloss: 0.4 }, "tube"); rod(c, mid(tip, grip, 0.4, s > 0 ? 0 : 0.05), grip, s > 0 ? 0.026 : 0.05, { color: "#c9975a", gloss: 0.4 }, "tube"); c.add("bead", at(...tip).size(s > 0 ? 0.035 : 0.08), { color: "#d8ae74", gloss: 0.4 }); }
      beats.forEach((b, i) => { const u = span(q, b, b + 0.34); if (u <= 0 || u >= 1) return; for (let j = 0; j < 4; j++) { const a = i * 1.3 + j * 1.7; c.add("card", at(-1 + Math.cos(a) * u * 1.3, 0.7 + Math.sin(a) * u * 1.1 + u * 0.3, -0.3 + j * 0.25).z(a).size(0.9 + u * 1.9), { pic: dust[(i + j) % 3], glow: 0.55, a: 0.62 * (1 - u) ** 1.4 }); } });
    },
  };
}

/* ---------- gold ---------- */
const coinPic = (mark: string, family: string): Pic => {
  const [c, x] = canvas(512, 512);
  const g = x.createRadialGradient(200, 170, 20, 256, 256, 280);
  g.addColorStop(0, "#ffe9a6"); g.addColorStop(0.55, "#edbe54"); g.addColorStop(1, "#c68a26");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  raised(x, () => { x.beginPath(); x.arc(256, 256, 226, 0, TAU); x.stroke(); }, 6);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; for (const [d, t] of [[2, "#6b430c"], [-1.5, "#fff3c4"], [0, "#dba640"]] as const) { x.fillStyle = t; x.beginPath(); x.arc(256 + Math.cos(a) * 206 + d, 256 + Math.sin(a) * 206 + d, 5, 0, TAU); x.fill(); } }
  if (mark) {
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 190px "${family}", Georgia, serif`;
    for (const [d, t] of [[5, "#7a4d10"], [-3, "#fff7d2"], [0, "#dea845"]] as const) { x.fillStyle = t; x.fillText(mark, 256 + d, 264 + d, 300); }
  } else {
    // a lotus, petal behind petal
    for (const [n, far, w, top] of [[7, 158, 40, 1.15], [5, 128, 42, 0.8], [3, 104, 42, 0.42]]) for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : lerp(-top, top, i / (n - 1)); raised(x, () => { x.save(); x.translate(256, 336); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-w, -far * 0.4, -w * 0.7, -far * 0.8, 0, -far); x.bezierCurveTo(w * 0.7, -far * 0.8, w, -far * 0.4, 0, 0); x.stroke(); x.restore(); }, 5); }
    raised(x, () => { x.beginPath(); x.moveTo(140, 352); x.quadraticCurveTo(256, 400, 372, 352); x.stroke(); }, 6);
  }
  worn(x, 512, 512, 260, "#8a5a16", 3, 3);
  return c;
};
const leafPic = (): Pic => {
  const [c, x] = canvas(512, 180);
  const p = new Path2D("M6 90 C90 10 300 4 506 92 C300 176 90 170 6 90 Z");
  x.fillStyle = vgrad(x, 0, 180, [[0, "#3f8b3a"], [0.48, "#2c6f2c"], [0.52, "#357d33"], [1, "#1d5320"]]);
  x.fill(p);
  x.save(); x.clip(p);
  x.strokeStyle = "rgba(190,222,140,.5)"; x.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(20 + i * 19, 90); x.quadraticCurveTo(44 + i * 19, 90 + s * 40, 66 + i * 19, 90 + s * 84); x.stroke(); }
  x.restore();
  x.strokeStyle = "#cfe09a"; x.lineWidth = 4; x.beginPath(); x.moveTo(4, 90); x.lineTo(500, 92); x.stroke();
  return c;
};
const huskPic = (): Pic => {
  const [c, x] = canvas(512, 256);
  const r = rngFrom(17);
  x.fillStyle = "#8a6236"; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 1500; i++) { const a = r() * 512; x.strokeStyle = mix("#4a2c12", "#e0ba80", r()); x.globalAlpha = 0.5; x.lineWidth = 0.6 + r() * 1.6; const y = r() * 256; x.beginPath(); x.moveTo(a, y); x.lineTo(a + (r() - 0.5) * 12, y + 20 + r() * 50); x.stroke(); }
  return c;
};
function coins(k: Kit): Act {
  const faces = [coinPic("", ""), coinPic(k.card.text.monogram.slice(0, 5), "Cinzel")];
  const leaf = leafPic();
  const [cloth, x] = canvas(1024, 1024);
  x.fillStyle = mix(k.card.palette.bloom[0], "#7a0f22", 0.6); x.fillRect(0, 0, 1024, 1024);
  if (k.tex.satin) { x.globalCompositeOperation = "overlay"; for (const [a, b] of [[0, 0], [512, 0], [0, 512], [512, 512]]) x.drawImage(k.tex.satin, a, b, 512, 512); x.globalCompositeOperation = "source-over"; }
  melt(cloth, 0.3);
  const husk = huskPic();
  const coin = (n: number): Paint => ({ pic: faces[n % 3 === 1 ? 1 : 0], metal: 0.72, gloss: 0.72 });
  const rain = Array.from({ length: 34 }, (_, i) => ({ x: (k.rnd() - 0.5) * 6.2, y: k.rnd() * 9, z: 1.8 - k.rnd() * 5, f: k.rnd() * TAU, v: 0.7 + k.rnd() * 0.5, n: i }));
  const heap = Array.from({ length: 84 }, (_, i) => { const a = i * 2.4; const r = 0.72 + k.rnd() ** 1.4 * 1.5; return { x: Math.sin(a) * r, z: Math.cos(a) * r * 0.85, y: Math.max(0, 1.75 - r) * 0.34 * k.rnd(), a: k.rnd() * TAU, lean: (k.rnd() - 0.5) * (r < 1.5 ? 0.9 : 0.3), n: i }; });
  const dots: [number, number][] = [[0, 0.34], [-0.42, 0.3], [0.42, 0.3]];
  return {
    near: 1.4, back: [mix(k.card.palette.bloom[0], "#5a0a18", 0.6), mix(k.card.palette.deep, "#170205", 0.7)], lamp: [-3, 5, 4.5], warm: "#fff0cc", strength: 1.35, clear: 26, words: -0.7, when: 0.62,
    eye: (q, t) => { const e = ease(q); return { from: [lerp(-1.6, 0.25, e), lerp(5.6, 1.5, e), lerp(2.6, 6.2, e) + Math.sin(t * 0.3) * 0.03], to: [0, lerp(1.2, 0.18, e), 0], roll: lerp(0.35, 0, e) }; },
    cast(c, q, t, tall) {
      c.add("card", at(0, -0.86, 0).x(-TAU / 4).size(15), { pic: cloth, gloss: 0.06 });
      c.add("card", at(0, -0.85, 0).x(-TAU / 4).size(6.4), { pic: k.glow("#120003"), a: 0.75 });
      const g = at(0, 0, 0).y(q * 1.3 + t * 0.06);
      c.add("kalash", g, { ...BRASS, color: "#dca24a", gloss: 0.8 });
      for (const y of [0.34, -0.28]) c.add("ring", g.to(0, y, 0).x(TAU / 4).size(y > 0 ? 0.845 : 0.855, y > 0 ? 0.845 : 0.855, 0.45), { color: "#b9303c", gloss: 0.5 });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.2; c.add("sheet", g.y(a).to(0, 1.12, 0.42).y(-TAU / 4).z(0.62 - (i % 2) * 0.22).to(0.42, 0, 0).x(0.3).size(1.12, 0.42), { pic: leaf, back: leaf, bend: -0.75, gloss: 0.42 }); }
      c.add("ball", g.to(0, 1.42, 0).size(0.45, 0.52, 0.45), { pic: husk, gloss: 0.08 });
      for (let i = 0; i < 7; i++) c.add("wire", g.to(0, 1.98, 0).z(Math.sin(i * 1.9) * 0.3).x(Math.cos(i * 1.9) * 0.3).size(0.012, 0.3, 0.012), { color: "#8a6030" });
      for (const [a, y] of dots) c.add("bead", at(0, 0, 0).y(a).to(0, y - 0.42, 0.915).size(0.05, 0.05, 0.02), { color: "#c4122e", gloss: 0.2 });
      for (const h of heap) c.add("medal", at(h.x, -0.82 + h.y, h.z).y(h.a).x(-TAU / 4 + h.lean).size(0.46), coin(h.n));
      for (const r of rain) {
        if (!tall && r.x > 1.3) continue;
        const y = ((r.y - (q * 9 + t * 0.55) * r.v) % 9 + 9) % 9 - 0.7;
        c.add("medal", at(r.x, y, r.z).y(r.f).x(r.f + (q * 14 + t * 1.6) * r.v).z(r.f).size(0.46), coin(r.n));
      }
    },
  };
}

/* ---------- glass bangles ---------- */
const glassPic = (tone: string, seed: number): Pic => {
  const [c, x] = canvas(1024, 64);
  x.fillStyle = tone; x.fillRect(0, 0, 1024, 64);
  const r = rngFrom(seed);
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.7 ? "#ffe3a0" : "#ffffff"; x.globalAlpha = 0.25 + r() * 0.75; x.beginPath(); x.arc(r() * 1024, 32 + (r() - 0.5) * 34, 0.5 + r() * 1.5, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
  if (seed % 2) for (let i = 0; i < 32; i++) { x.strokeStyle = "#f4cf72"; x.lineWidth = 3; x.beginPath(); x.moveTo(i * 32, 8); x.lineTo(i * 32 + 16, 56); x.lineTo(i * 32 + 32, 8); x.stroke(); }
  return c;
};
function bangles(k: Kit): Act {
  const tones = ["#b00d34", "#0c8a5c", "#d8a021", "#6d1e96", "#e0562a", "#1469b0", "#d3307a"];
  const pics = tones.map((c, i) => glassPic(c, i + 2));
  const end = roundPic(k.photo(0));
  const n = 92;
  return {
    back: [mix(k.card.palette.sky[2], "#ffffff", 0.45), mix(k.card.palette.bloom[2], "#fff6ea", 0.55)], lamp: [1, 3, 2], warm: "#fff4e2", strength: 1.3, clear: 40, words: -0.66, when: 0.66, dim: 0.42,
    eye: (q, t, tall) => { const e = ease(span(q, 0, 0.9)); const z = lerp(3.6, tall ? -10.2 : -8.9, e); const wob = Math.sin(Math.max(0, -z) * 0.45) * 0.42 * (1 - ease(span(q, 0.55, 0.9))); return { from: [wob, Math.sin(t * 0.4) * 0.02, z], to: [Math.sin((-z + 3) * 0.45) * 0.42 * (1 - ease(span(q, 0.5, 0.85))), lerp(0, -0.42, ease(span(q, 0.6, 1))), z - 4], roll: lerp(0, 1.1, e) * (1 - ease(span(q, 0.6, 0.95))) }; },
    cast(c, q, t, tall) {
      for (let i = 0; i < n; i++) {
        const z = 0.9 - i * 0.12;
        if (!tall && z < -8.5) break;
        const e = ease(span(q, i * 0.0025, 0.2 + i * 0.004));
        const plain = i % 7 === 3;
        const g = at(Math.sin(-z * 0.45) * 0.42 * clamp(1 + (z + 7) * 0.4), 0, z).x((1 - e) * (1.1 + Math.sin(i * 2.1) * 0.8)).y((1 - e) * Math.sin(i * 1.3) * 1.2).z(i * 0.7 + q * (i % 2 ? 2 : -2) + t * 0.08);
        c.add(plain ? "ring" : "hoop", g.size(1.3 + Math.sin(i * 1.7) * 0.05), plain ? gold(k.gold) : { pic: pics[i % 7], tile: [2, 1], gloss: 0.95, glow: 0.24 });
      }
      // what you were looking towards: the picture, in a stack of its own
      const o = ease(span(q, 0.45, 0.9));
      const g = at(0, 0.12, -15).y(Math.sin(t * 0.3) * 0.08 + (1 - o) * 0.7);
      c.add("card", g.to(0, 0, -0.02).size(3.1), { pic: end, glow: 0.92 });
      for (let j = 0; j < 9; j++) c.add(j % 4 === 1 ? "ring" : "hoop", g.to(0, 0, 0.1 - Math.abs(j - 2) * 0.03).z(j + t * 0.1).size(1.54 + j * 0.088, 1.54 + j * 0.088, 1), j % 4 === 1 ? gold(k.gold) : { pic: pics[(j * 3) % 7], tile: [3, 1], gloss: 0.95, glow: 0.2 });
      for (const [x, y, s, j] of [[-1.55, 1.75, 0.55, 2], [1.7, 1.5, 0.45, 5], [1.45, -1.35, 0.36, 0], [-1.6, -1.2, 0.4, 1]]) c.add("hoop", g.to(x, y, 0.5).x(0.7 + j).y(j + t * 0.3).size(s), { pic: pics[j], tile: [1, 1], gloss: 0.95, glow: 0.2 });
    },
  };
}

/* ---------- parasols ---------- */
const silkPic = (k: Kit, a: string, b: string): Pic => {
  const [c, x] = canvas(768, 768);
  x.translate(384, 384);
  for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? b : a; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 392, (i / 10) * TAU, ((i + 1) / 10) * TAU); x.fill(); const g = x.createLinearGradient(Math.cos((i / 10) * TAU) * 250, Math.sin((i / 10) * TAU) * 250, Math.cos(((i + 1) / 10) * TAU) * 250, Math.sin(((i + 1) / 10) * TAU) * 250); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.5, "rgba(30,0,10,.2)"); g.addColorStop(1, "rgba(255,255,255,.2)"); x.fillStyle = g; x.fill(); }
  // zari borders and little mirrors
  for (const [r, w] of [[372, 20], [338, 5], [150, 8], [70, 12]]) { x.strokeStyle = "#e6b84e"; x.lineWidth = w; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); x.strokeStyle = "rgba(90,50,0,.35)"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, r - w / 2, 0, TAU); x.stroke(); }
  for (let i = 0; i < 40; i++) { const t = ((i + 0.5) / 40) * TAU; x.save(); x.rotate(t); x.fillStyle = "#f2d27c"; x.beginPath(); x.moveTo(300, -12); x.quadraticCurveTo(328, 0, 300, 12); x.quadraticCurveTo(286, 0, 300, -12); x.fill(); x.fillStyle = "#eef4ff"; if (i % 2) { x.beginPath(); x.arc(240, 0, 6.5, 0, TAU); x.fill(); } x.restore(); }
  x.translate(-384, -384);
  grained(x, k.tex.satin, 768, 768, 0.3, 256);
  return c;
};
const lining = (photo: Pic, rib: string): Pic => {
  const [c, x] = canvas(768, 768);
  x.fillStyle = "#f6e6c8"; x.fillRect(0, 0, 768, 768);
  x.save(); x.beginPath(); x.arc(384, 384, 340, 0, TAU); x.clip(); x.drawImage(photo, 34, 34, 700, 700); x.restore();
  x.strokeStyle = "#e0ae44"; x.lineWidth = 16; x.beginPath(); x.arc(384, 384, 344, 0, TAU); x.stroke();
  x.strokeStyle = rib; x.lineWidth = 5; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; x.beginPath(); x.moveTo(384, 384); x.lineTo(384 + Math.cos(a) * 384, 384 + Math.sin(a) * 384); x.stroke(); }
  return c;
};
function parasols(k: Kit): Act {
  const p = k.card.palette;
  const silks = [silkPic(k, "#b0122f", "#d98a1a"), silkPic(k, "#0f5f8a", "#f2e6cc"), silkPic(k, "#5d1a72", "#c8326e"), silkPic(k, "#12704c", "#efc53c")];
  const inside = [0, 1, 2].map((i) => lining(k.photo(i), "#8a6a3a"));
  const silver: Paint = { pic: polePic("#e9e4da", "#8d8a94", 0.68), metal: 0.5, gloss: 0.8 };
  // across, up, back, radius, silk, when
  const all: [number, number, number, number, number, number][] = [[0, 0.35, 0, 1.5, 0, 0.02], [0, 1.5, 0, 1.12, 3, 0.2], [0, 2.4, 0, 0.78, 2, 0.34], [-2.35, 1.35, -2.2, 1.15, 1, 0.26], [2.4, 1.5, -2.4, 1.15, 2, 0.32], [-3.4, 2.9, -4.4, 1.15, 3, 0.4], [3.5, 3, -4.6, 1.15, 0, 0.42]];
  return {
    near: 1.2, back: [mix(p.sky[0], "#3f78ad", 0.55), mix(p.sky[2], "#ffeccf", 0.6)], lamp: [-3, 7, 5], warm: "#fff1d2", strength: 1.25, clear: 30, words: -0.7, when: 0.66, dim: 0.46,
    eye: (q, t, tall) => { const e = ease(span(q, 0.08, 1)); const out = ease(span(q, 0.22, 0.9)); return { from: [Math.sin(out * 2.4) * 1.5 * (1 - out) + 0.12, lerp(-3.1, 1.55, e) + Math.sin(t * 0.3) * 0.02, lerp(0.35, tall ? 6.3 : 7.3, out)], to: [0, lerp(0.2, 0.5, e), 0] }; },
    cast(c, q, t) {
      for (const [i, [x, y, z, r, n, at0]] of all.entries()) {
        const o = Math.max(0.1, easeBack(span(q, at0, at0 + 0.22)));
        const g = at(x, y, z).z(Math.sin(t * 0.6 + i) * 0.025).y(t * 0.12 + i + q * 1.6);
        const open = r * (0.14 + 0.86 * Math.min(1.04, o));
        const tall = r * lerp(1.9, 1, clamp(o));
        if (i === 0 || z < -1 || q > at0 - 0.02) {
          c.add("canopy", g.size(open, tall, open), { pic: silks[n], back: inside[i % 3], gloss: 0.42, glow: 0.06 });
          c.add("canopy", g.to(0, -0.012, 0).size(open * 0.995, tall, open * 0.995), { pic: inside[i % 3], gloss: 0.1, glow: 0.3 });
          const hem = tall * -0.47;
          for (let j = 0; j < 40; j++) { const a = (j / 40) * TAU; const dip = Math.abs(Math.sin(a * 5)); const [d, h] = [open * (1 - 0.045 * dip), hem - 0.05 * r * dip]; const s = g.to(Math.sin(a) * d, h, Math.cos(a) * d).z(Math.sin(t * 2 + j + i) * 0.1); c.add("wire", s.to(0, -0.045 * r, 0).size(0.007 * r, 0.09 * r, 0.007 * r), { color: "#e8b64a", gloss: 0.6, metal: 0.4 }); c.add("bead", s.to(0, -0.1 * r, 0).size(0.02 * r, 0.026 * r, 0.02 * r), { color: "#f0c658", metal: 0.6, gloss: 0.7 }); }
          if (i === 2 || i > 2) { c.add("bead", g.to(0, 0.07, 0).size(0.075, 0.1, 0.075), gold(k.gold)); c.add("drop", g.to(0, 0.25, 0).size(0.09, 0.14, 0.09), gold(k.gold)); }
        }
        if (i > 2) c.add("tube", g.to(0, -2.1, 0).size(0.028, 4.2, 0.028), silver);
      }
      c.add("tube", at(0, 0.1, 0).size(0.034, 4.7, 0.034), silver);
      for (let y = -0.55; y < 2; y += 0.55) c.add("bead", at(0, y, 0).size(0.055, 0.04, 0.055), gold(k.gold));
    },
  };
}

/* ---------- a tower of lamps ---------- */
function lamptower(k: Kit): Act {
  const flame = flamePic();
  const warm = k.glow("#ff9d3c");
  const tiers: [number, number, number][] = [[-1.9, 1.02, 11], [-0.95, 0.84, 9], [-0.1, 0.68, 8], [0.66, 0.53, 7], [1.32, 0.4, 5]];
  const metal: Paint = { ...BRASS, color: "#cf983c", gloss: 0.78 };
  const wicks = tiers.flatMap(([, , n], i) => Array.from({ length: n }, (_, j) => [i, j / n] as const));
  const pics = [0, 1, 2, 3].map((i) => roundPic(k.photo(i)));
  const eyeOf = (q: number, t: number): Eye => {
    const climb = ease(span(q, 0, 0.72));
    const out = ease(span(q, 0.56, 0.96));
    const a = climb * 4.6 + out * 1.683;
    const d = lerp(lerp(3.1, 2.5, climb), 7.7, out);
    return { from: [Math.sin(a) * d, lerp(lerp(-1.55, 1.9, climb), 0.9, out) + Math.sin(t * 0.3) * 0.02, Math.cos(a) * d], to: [0, lerp(lerp(-1.75, 1.1, climb), -1.12, out), 0] };
  };
  return {
    near: 1.5, back: [mix(k.card.palette.deep, "#0c0612", 0.55), "#050206"], lamp: [0.5, 1.5, 4], warm: "#ffbe74", strength: 1.35, clear: 24, words: -0.82, when: 0.74, dim: 0.26,
    eye: eyeOf,
    cast(c, q, t) {
      const e = eyeOf(q, t);
      for (const [y, h, r] of [[-3, 0.5, 0.95], [-2.35, 0.9, 0.5], [-1.4, 0.92, 0.42], [-0.52, 0.84, 0.36], [0.28, 0.74, 0.3], [1, 0.66, 0.25], [1.62, 0.52, 0.2]]) c.add("stem", at(0, y, 0).size(r, h, r), metal);
      c.add("can", at(0, -3.28, 0).size(0.82, 0.12, 0.82), metal);
      c.add("card", at(0, -3.35, 0).x(-TAU / 4).size(7), { pic: warm, glow: 0.7, a: 0.3 });
      // a flame-shaped crown
      c.add("bead", at(0, 1.95, 0).size(0.12), metal);
      c.add("drop", at(0, 2.2, 0).size(0.26, 0.3, 0.1), metal);
      tiers.forEach(([y, r]) => { c.add("dish", at(0, y, 0).size(r, r * 0.9, r), { ...metal, gloss: 0.7 }); c.add("disc", at(0, y - 0.012, 0).size(r * 0.84), { color: "#8a5b12", gloss: 0.95 }); });
      wicks.forEach(([i, f], n) => {
        const [y, r] = tiers[i];
        const a = f * TAU + i * 0.4;
        const [x, z, h] = [Math.sin(a) * r * 0.95, Math.cos(a) * r * 0.95, y + r * 0.1];
        c.add("wire", at(x * 0.95, h + 0.01, z * 0.95).y(a).x(0.5).size(0.011, 0.09, 0.011), { color: "#cdb98e", gloss: 0 });
        const on = ease(span(q, (n / wicks.length) * 0.54 - 0.06, (n / wicks.length) * 0.54));
        if (on <= 0) return;
        const turn = facing(e, x, z);
        const s = on * (0.9 + 0.1 * Math.sin(t * 9 + n * 2.1) + 0.06 * Math.sin(t * 17 + n));
        c.add("card", at(x, h + 0.13 * s, z).y(turn).z(Math.sin(t * 3 + n) * 0.05).size(0.12, 0.27 * s), { pic: flame, glow: 1.5, a: 0.985 });
        c.add("card", at(x, h + 0.13, z).y(turn).size(0.8 * s), { pic: warm, glow: 1.25, a: 0.42 });
      });
      // pictures hung round it on brass hoops
      pics.forEach((pic, i) => {
        const a = [0.95, 2.6, 4.3, 5.9][i];
        const y = [-1.42, -0.5, 0.32, 1][i];
        const r = [0.62, 0.52, 0.44, 0.36][i];
        const lit = 0.25 + 0.55 * ease(span(q, 0.08 + i * 0.13, 0.22 + i * 0.13));
        const g = at(0, y, 0).y(a).to(0, 0, r + 0.1).y(Math.sin(t * 0.7 + i) * 0.12);
        const s = [0.56, 0.52, 0.48, 0.42][i];
        rod(c, [g.m[12], g.m[13] + s / 2, g.m[14]], [g.m[12], g.m[13] + s / 2 + 0.16, g.m[14]], 0.008, metal);
        c.add("medal", g.to(0, 0, -0.02).size(s * 1.1), metal);
        c.add("card", g.to(0, 0, 0.024).size(s * 0.96), { pic, glow: lit, gloss: 0.3 });
        c.add("card", g.to(0, 0, -0.064).y(Math.PI).size(s * 0.96), { pic, glow: lit, gloss: 0.3 });
      });
    },
  };
}

/* ---------- a chariot wheel ---------- */
const rimPic = (k: Kit): Pic => {
  const [c, x] = canvas(2048, 512);
  // round the wheel one way; the other way: outer edge, face, inner edge, back
  x.fillStyle = "#b3201c"; x.fillRect(0, 0, 2048, 512);
  const y0 = 0;
  const cell = 2048 / 32;
  for (let f = 0; f < 4; f++) {
    const y = y0 + f * 128;
    x.fillStyle = f % 2 ? "#c3261d" : "#8c1714"; x.fillRect(0, y, 2048, 128);
    x.fillStyle = "#f3c12e"; x.fillRect(0, y, 2048, 12); x.fillRect(0, y + 116, 2048, 12);
    x.fillStyle = "#163f2c"; x.fillRect(0, y + 14, 2048, 7); x.fillRect(0, y + 107, 2048, 7);
    for (let i = 0; i < 32; i++) { const a = (i + 0.5) * cell; x.fillStyle = i % 2 ? "#fbf1da" : "#f3c12e"; for (let j = 0; j < 8; j++) { x.save(); x.translate(a, y + 64); x.rotate((j / 8) * TAU); x.beginPath(); x.ellipse(0, -19, 6.5, 13, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = "#1c2f6b"; x.beginPath(); x.arc(a, y + 64, 8, 0, TAU); x.fill(); x.fillStyle = "#fbf1da"; x.beginPath(); x.arc(a + cell / 2, y + 64, 4, 0, TAU); x.fill(); }
  }
  grained(x, k.tex.wood, 2048, 512, 0.45, 512);
  worn(x, 2048, 512, 1600, "#3a140a", 41, 10); worn(x, 2048, 512, 400, "#e8b98a", 42, 7);
  return c;
};
const spokePic = (k: Kit): Pic => {
  const [c, x] = canvas(128, 512);
  x.fillStyle = "#1d1a1e"; x.fillRect(0, 0, 128, 512);
  for (const [y, h, t] of [[0, 46, "#f3c12e"], [46, 12, "#b3201c"], [150, 20, "#fbf1da"], [170, 60, "#b3201c"], [230, 20, "#fbf1da"], [330, 14, "#f3c12e"], [360, 14, "#1f7a50"], [450, 62, "#f3c12e"]] as const) { x.fillStyle = t; x.fillRect(0, y, 128, h); }
  for (let i = 0; i < 4; i++) { x.fillStyle = "#f3c12e"; x.beginPath(); x.arc(16 + i * 32, 200, 9, 0, TAU); x.fill(); }
  grained(x, k.tex.wood, 128, 512, 0.5, 256);
  worn(x, 128, 512, 260, "#c8a071", 51, 4);
  return c;
};
const bossPic = (k: Kit): Pic => {
  const [c, x] = canvas(640, 640);
  x.translate(320, 320);
  for (const [r, t] of [[320, "#163f2c"], [300, "#f3c12e"], [286, "#a81c1a"]] as const) { x.fillStyle = t; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fill(); }
  for (const [n, far, near, w, t] of [[16, 270, 120, 34, "#fbf1da"], [16, 240, 120, 20, "#e0507a"], [8, 180, 40, 44, "#f3c12e"], [8, 150, 40, 24, "#b3201c"]] as const) for (let i = 0; i < n; i++) { x.save(); x.rotate((i / n) * TAU); x.fillStyle = t; x.beginPath(); x.moveTo(0, -near); x.quadraticCurveTo(-w, -(near + far) / 2, 0, -far); x.quadraticCurveTo(w, -(near + far) / 2, 0, -near); x.fill(); x.restore(); }
  x.translate(-320, -320);
  x.beginPath(); x.arc(320, 320, 319, 0, TAU); x.clip();
  grained(x, k.tex.wood, 640, 640, 0.4, 640);
  worn(x, 640, 640, 500, "#3a140a", 61, 8);
  return c;
};
/** Applique as the temple tailors cut it: cloth on cloth, with a stitched edge. */
const clothPic = (k: Kit): Pic => {
  const [c, x] = canvas(1536, 768);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#e9ae1c" : "#b3161f"; x.fillRect(i * 192, 0, 192, 620); }
  for (let i = 0; i < 8; i++) { const a = 96 + i * 192; for (const y of [150, 400]) { for (const [n, far, w, t] of [[8, 66, 22, i % 2 ? "#b3161f" : "#f7e9c8"], [8, 42, 13, i % 2 ? "#f7e9c8" : "#1c5b3c"]] as const) for (let j = 0; j < n; j++) { x.save(); x.translate(a, y); x.rotate((j / n) * TAU); x.fillStyle = t; x.beginPath(); x.moveTo(0, -8); x.quadraticCurveTo(-w, -far * 0.6, 0, -far); x.quadraticCurveTo(w, -far * 0.6, 0, -8); x.fill(); x.restore(); } x.fillStyle = "#15120f"; x.beginPath(); x.arc(a, y, 9, 0, TAU); x.fill(); } }
  for (const [y, h, t] of [[540, 84, "#12402c"], [530, 10, "#f7e9c8"], [624, 10, "#f7e9c8"]] as const) { x.fillStyle = t; x.fillRect(0, y, 1536, h); }
  for (let i = 0; i < 32; i++) { x.fillStyle = "#f2c53a"; x.beginPath(); x.moveTo(i * 48 + 24, 548); x.lineTo(i * 48 + 42, 582); x.lineTo(i * 48 + 24, 616); x.lineTo(i * 48 + 6, 582); x.fill(); }
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "#e9ae1c" : "#b3161f"; x.beginPath(); x.moveTo(i * 96, 634); x.lineTo(i * 96 + 96, 634); x.quadraticCurveTo(i * 96 + 92, 718, i * 96 + 48, 762); x.quadraticCurveTo(i * 96 + 4, 718, i * 96, 634); x.fill(); x.strokeStyle = "#f7e9c8"; x.lineWidth = 6; x.stroke(); }
  x.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 26; i++) { const a = i * 60; const g = x.createLinearGradient(a, 0, a + 60, 0); g.addColorStop(0, "rgba(20,0,0,.28)"); g.addColorStop(0.5, "rgba(255,240,210,.1)"); g.addColorStop(1, "rgba(20,0,0,.28)"); x.fillStyle = g; x.fillRect(a, 0, 60, 768); }
  if (k.tex.velvet) { x.globalAlpha = 0.25; for (let a = 0; a < 1536; a += 768) x.drawImage(k.tex.velvet, a, 0, 768, 768); x.globalAlpha = 1; }
  return c;
};
function wheel(k: Kit): Act {
  const drape = clothPic(k);
  const [rim, arm, boss] = [rimPic(k), spokePic(k), bossPic(k)];
  const bits = ["#f08a12", "#ffcc26", "#c4164f"].map(petalPic);
  const fall = Array.from({ length: 22 }, () => [(k.rnd() - 0.5) * 7, k.rnd() * 6, (k.rnd() - 0.5) * 4 + 0.6, k.rnd() * TAU]);
  const hemp: Paint = { pic: jutePic(), tile: [1, 5], gloss: 0.06 };
  const one = (c: Cast, g: ReturnType<typeof at>, R: number) => {
    c.add("rim", g.size(R, R * 0.95, R), { pic: rim, tile: [1, 1], gloss: 0.35 });
    for (let i = 0; i < 16; i++) { const s = g.y((i / 16) * TAU).z(-TAU / 4); c.add("stem", s.to(0, R * 0.55, 0).size(R * 0.11, R * 0.62, R * 0.11), { pic: arm, gloss: 0.35 }); }
    c.add("can", g.size(R * 0.3, R * 0.34, R * 0.3), { color: "#8c1714", gloss: 0.35 });
    for (const s of [1, -1]) { c.add("card", g.to(0, s * R * 0.172, 0).x(-s * TAU / 4).size(R * 0.62), { pic: boss, gloss: 0.3 }); c.add("ring", g.to(0, s * R * 0.17, 0).x(TAU / 4).size(R * 0.3, R * 0.3, R * 0.3), BRASS); c.add("bead", g.to(0, s * R * 0.19, 0).size(R * 0.085, R * 0.075, R * 0.085), BRASS); }
  };
  return {
    near: 1.34, back: 0.34, lamp: [-4, 5, 5], warm: "#ffeccc", strength: 1.45, clear: 30, words: -0.74, when: 0.64,
    eye: (q, t) => { const e = ease(q); const a = lerp(0.95, -0.3, e); const d = lerp(2.2, 7, ease(span(q, 0.08, 0.95))); return { from: [Math.sin(a) * d, lerp(0.35, 0.5, e) + Math.sin(t * 0.3) * 0.02, Math.cos(a) * d], to: [lerp(0.35, 0, e), lerp(0.75, 0.5, e), 0], roll: lerp(0.25, 0, e) }; },
    cast(c, q, t, tall) {
      const spin = -(q * 2.6 + t * 0.16);
      const jolt = Math.sin(t * 2.1) * 0.006;
      one(c, at(0, 0.72 + jolt, 0).x(TAU / 4).y(spin), 1.72);
      one(c, at(-3.95, 0.72 + jolt, 0).x(TAU / 4).y(spin + 0.3), 1.72);
      // the car itself: axle, sill, and the cloth that hangs from its deck
      for (const x of [0, -3.95]) c.add("tube", at(x, 0.72 + jolt, -1.1).x(TAU / 4).size(0.15, 2, 0.15), { pic: k.tex.wood, color: "#f0c79a", gloss: 0.3 });
      for (const [y, h, d] of [[1.02, 0.34, -0.95], [2.72, 0.26, -0.5]]) c.add("box", at(-1.4, y + jolt, d).size(11, h, 0.3), { pic: k.tex.wood, color: "#e8a070", tile: [5, 1], gloss: 0.3 });
      for (const x of [-6, -2, 2, 3.6]) c.add("box", at(x, 1.9 + jolt, -0.95).size(0.26, 1.7, 0.26), { pic: k.tex.wood, color: "#d98f60", gloss: 0.3 });
      c.add("sheet", at(-0.5, 3.75 + jolt, -0.3).x(0.03).size(8.4, 3.1), { pic: drape, back: drape, wave: 0.045, gloss: 0.1 });
      // the rope they pull it by
      if (tall) cord(c, [1.9, 0.95, -0.7], [7.4, -0.5, 1.6], 0.3 + Math.sin(t * 1.3) * 0.04, 14, 0.07, hemp);
      fall.forEach(([x, y, z, f], i) => c.add("sheet", at(x + Math.sin(t * 0.7 + f) * 0.25, ((y - t * 0.4 - q * 2.5) % 6 + 6) % 6 - 2, z).x(f + t * 0.8).y(f * 2 + t * 0.4).size(0.2), { pic: bits[i % 3], bend: 1.3, gloss: 0.15 }));
    },
  };
}

/* ---------- a palm-leaf book ---------- */
const VERSE = "सर्वे भवन्तु सुखिनः  सर्वे सन्तु निरामयाः  सर्वे भद्राणि पश्यन्तु  मा कश्चिद्दुःखभाग्भवेत्";
const palmPic = (k: Kit, seed: number, photo?: Pic): Pic => {
  const [c, x] = canvas(1600, 220);
  const r = rngFrom(seed);
  x.fillStyle = vgrad(x, 0, 220, [[0, "#a5783c"], [0.1, "#dcb671"], [0.5, "#e8ca8c"], [0.9, "#d3aa62"], [1, "#8a5e2a"]]);
  x.fillRect(0, 0, 1600, 220);
  // the leaf's own straight fibres
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? "rgba(255,240,200,.16)" : "rgba(110,66,20,.13)"; x.fillRect(0, r() * 220, 1600, 0.6 + r() * 1.6); }
  for (const e of [0, 1600]) { const g = x.createLinearGradient(e, 0, e ? 1480 : 120, 0); g.addColorStop(0, "rgba(70,34,8,.6)"); g.addColorStop(1, "rgba(70,34,8,0)"); x.fillStyle = g; x.fillRect(0, 0, 1600, 220); }
  const words = VERSE.split("  ");
  x.font = '600 34px "Nirmala UI", "Noto Serif Devanagari", "Kohinoor Devanagari", "Noto Sans Devanagari", serif';
  x.textBaseline = "middle";
  for (let l = 0; l < 4; l++) {
    const y = 40 + l * 47;
    for (const [a, b] of photo ? [[210, 1180]] : [[210, 1530]]) { x.save(); x.beginPath(); x.rect(a, 0, b - a, 220); x.clip(); let p = a + (l % 2) * 14; for (let w = l + seed; p < b; w++) { const word = words[w % 4]; for (const [d, tone] of [[1.3, "rgba(255,246,214,.65)"], [0, "#34190a"]] as const) { x.fillStyle = tone; x.fillText(word, p + d, y + d); } p += x.measureText(word).width + 24; } x.restore(); }
  }
  if (photo) {
    // stood on end, so that it is upright once the leaves are fanned
    x.save(); x.translate(1380, 110); x.rotate(TAU / 4);
    x.drawImage(photo, photo.width * 0.16, 0, photo.width * 0.68, photo.height, -98, -150, 196, 288);
    x.globalCompositeOperation = "multiply"; x.fillStyle = "#f4dcb0"; x.globalAlpha = 0.6; x.fillRect(-98, -150, 196, 288); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    for (const [w, t] of [[10, "#8c1a14"], [3, "#e9bd55"]] as const) { x.strokeStyle = t; x.lineWidth = w; x.strokeRect(-98, -150, 196, 288); }
    x.restore();
  }
  // the hole for the cord, in its clear square
  x.strokeStyle = "#8c1a14"; x.lineWidth = 3; x.strokeRect(112, 66, 76, 88); x.fillStyle = "#2a1205"; x.beginPath(); x.arc(150, 110, 15, 0, TAU); x.fill();
  worn(x, 1600, 220, 500, "#6a3c12", seed + 3, 10);
  return c;
};
const coverPic = (k: Kit): Pic => {
  const [c, x] = canvas(1600, 220);
  x.fillStyle = "#7a1a14"; x.fillRect(0, 0, 1600, 220);
  x.strokeStyle = "#dca93c"; x.lineWidth = 9; x.strokeRect(16, 16, 1568, 188); x.lineWidth = 3; x.strokeRect(30, 30, 1540, 160);
  for (let i = 0; i < 9; i++) { const a = 300 + i * 148; for (const [n, far, w, t] of [[10, 62, 15, "#f1dcb0"], [10, 46, 9, "#c0532a"], [5, 26, 10, "#dca93c"]] as const) for (let j = 0; j < n; j++) { x.save(); x.translate(a, 110); x.rotate((j / n) * TAU); x.fillStyle = t; x.beginPath(); x.moveTo(0, -6); x.quadraticCurveTo(-w, -far * 0.6, 0, -far); x.quadraticCurveTo(w, -far * 0.6, 0, -6); x.fill(); x.restore(); } x.strokeStyle = "#3f7a4e"; x.lineWidth = 4; x.beginPath(); x.moveTo(a + 62, 110); x.quadraticCurveTo(a + 74, 60, a + 86, 110); x.stroke(); }
  x.fillStyle = "#1c0804"; x.beginPath(); x.arc(150, 110, 16, 0, TAU); x.fill();
  grained(x, k.tex.wood, 1600, 220, 0.5, 400);
  worn(x, 1600, 220, 700, "#2c0a06", 71, 12); worn(x, 1600, 220, 200, "#cf9a66", 72, 8);
  return c;
};
function leaves(k: Kit): Act {
  const plain = [1, 2, 3].map((i) => palmPic(k, i * 5));
  const shown = [0, 1, 2, 3].map((i) => palmPic(k, i * 5 + 2, k.photo(i, 1)));
  const cover = coverPic(k);
  const n = 13;
  const [L, H] = [3.6, 0.495];
  return {
    near: 1.12, back: [mix(k.card.palette.deep, "#2c1206", 0.6), "#0c0502"], lamp: [-2.6, 4, 4.6], warm: "#ffe2b2", strength: 1.55, clear: 26, words: -0.72, when: 0.68,
    eye: (q, t, tall) => { const e = ease(span(q, 0.26, 0.95)); const slide = ease(span(q, 0, 0.42)); return { from: [lerp(lerp(0.1, 2.3, slide), 0, e), lerp(lerp(-0.95, 0.1, slide), 0.35, e), lerp(lerp(1.7, 2, slide), tall ? 7 : 8.1, e) + Math.sin(t * 0.3) * 0.02], to: [lerp(lerp(0.5, 1.7, slide), 0, e), lerp(lerp(-1.3, -1.1, slide), -0.12, e), 0], roll: lerp(lerp(0.3, -0.2, slide), 0, e) }; },
    cast(c, q, t) {
      c.add("card", at(0, 0.3, -1.6).size(9), { pic: k.glow(mix(k.card.palette.deep, "#a8571f", 0.7)), glow: 1, a: 0.5 });
      // all the leaves turn about the cord at their foot
      const foot = at(0, -1.35, 0);
      const o = ease(span(q, 0.3, 0.84));
      for (let i = 0; i < n + 2; i++) {
        const u = clamp((i - 1) / (n - 1)) - 0.5;
        const wood = i === 0 || i === n + 1;
        const breathe = Math.sin(t * 0.6 + i * 0.5) * 0.006;
        const a = -u * 2.05 * o + (1 - o) * -1.47 + breathe;
        const z = (i - n / 2) * (wood ? 0.036 : 0.03);
        const g = foot.to(0, 0, z).z(TAU / 4 + a - (wood ? (i ? 0.03 : -0.03) * o : 0)).to(L / 2 - 0.34, 0, 0);
        if (wood) c.add("box", g.size(L * 1.03, H * 1.08, 0.05), { pic: cover, gloss: 0.5 });
        else c.add("sheet", g.x(0.03).size(L, H), { pic: i % 3 === 1 ? shown[((i - 1) / 3) % 4] : plain[i % 3], back: plain[i % 3], bend: 0.05, gloss: 0.28 });
      }
      const thread: Paint = { color: "#a31622", gloss: 0.3 };
      c.add("bead", foot.to(0, 0, 0.34).size(0.06), gold(k.gold));
      rod(c, [0, -1.35, -0.3], [0, -1.35, 0.34], 0.024, thread);
      const sway = Math.sin(t * 0.8) * 0.04;
      cord(c, [0, -1.35, 0.34], [-0.5 + sway, -2.15, 0.6], 0.1, 6, 0.017, thread);
      cord(c, [0, -1.35, 0.34], [0.36 + sway, -2.3, 0.6], 0.12, 6, 0.017, thread);
      for (const [x, y] of [[-0.5, -2.15], [0.36, -2.3]]) { c.add("bead", at(x + sway, y, 0.6).size(0.05), gold(k.gold)); for (let j = 0; j < 6; j++) c.add("wire", at(x + sway + (j - 2.5) * 0.012, y - 0.15, 0.6).z((j - 2.5) * 0.06).size(0.01, 0.26, 0.01), thread); }
    },
  };
}

/* ---------- paper stars ---------- */
const starPic = (k: Kit, a: string, b: string): Pic => {
  const [c, x] = canvas(640, 640);
  const g = x.createRadialGradient(320, 320, 10, 320, 320, 310);
  g.addColorStop(0, "#fffbe2"); g.addColorStop(0.24, mix(a, "#fff3c0", 0.6)); g.addColorStop(0.6, a); g.addColorStop(1, mix(a, "#200008", 0.45));
  x.fillStyle = g; x.fillRect(0, 0, 640, 640);
  x.translate(320, 320);
  // patterns pricked through the paper, brighter than the paper itself
  for (let i = 0; i < 5; i++) {
    x.save(); x.rotate((i / 5) * TAU - TAU / 4);
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) { x.fillStyle = mix(b, "#fffbe6", 0.72 - j * 0.05); x.beginPath(); x.ellipse(70 + j * 24, s * (46 - j * 4.6), 5.4 - j * 0.3, 3.2, 0, 0, TAU); x.fill(); }
    for (let j = 0; j < 3; j++) { x.fillStyle = b; x.beginPath(); const q = 104 + j * 54; x.moveTo(q - 20, 0); x.quadraticCurveTo(q, 14 - j * 3, q + 20, 0); x.quadraticCurveTo(q, -14 + j * 3, q - 20, 0); x.fill(); }
    x.restore();
  }
  // folded edges: doubled paper lets less light through
  x.strokeStyle = mix(a, "#1a0006", 0.55); x.globalAlpha = 0.75;
  for (let i = 0; i < 10; i++) { const t = (i / 10) * TAU - TAU / 4; x.lineWidth = i % 2 ? 4 : 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(t) * 310 * (i % 2 ? 0.42 : 1), Math.sin(t) * 310 * (i % 2 ? 0.42 : 1)); x.stroke(); }
  x.globalAlpha = 1; x.lineWidth = 12; x.beginPath();
  for (let i = 0; i <= 10; i++) { const t = (i / 10) * TAU - TAU / 4; const r = 307 * (i % 2 ? 0.42 : 1); x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.stroke();
  x.translate(-320, -320);
  grained(x, k.tex.paper, 640, 640, 0.7, 640);
  return c;
};
function starlamps(k: Kit): Act {
  const tones: [string, string][] = [["#e8352c", "#ffd25a"], ["#f29a1f", "#fff0b0"], ["#1f8a6a", "#ffe27a"], ["#d9357e", "#ffe0a0"], ["#2f6fc4", "#ffe9a8"]];
  const pics = tones.map(([a, b]) => starPic(k, a, b));
  const halos = tones.map(([a]) => k.glow(mix(a, "#ffcf80", 0.45)));
  const all = Array.from({ length: 19 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (1.15 + ((i * 0.618) % 1) * 1.5), y: 0.95 + ((i * 0.414) % 1) * 1.5, z: 1.5 - i * 0.92, s: 0.42 + ((i * 0.732) % 1) * 0.26, n: (i * 2) % 5, f: i * 1.9 })).filter((l) => l.z > -8.6 || l.z < -11.6);
  const cable: Paint = { color: "#1b1418", gloss: 0.2 };
  return {
    back: [mix(k.card.palette.sky[0], "#0a0a1e", 0.7), mix(k.card.palette.deep, "#05030c", 0.7)], lamp: [0, 2, 2], warm: "#ffd49a", strength: 0.9, clear: 15, words: -0.5, when: 0.64,
    eye: (q, t) => { const e = ease(q); return { from: [Math.sin(q * 5) * 0.45 * (1 - q), lerp(-0.72, 0.1, e) + Math.sin(t * 0.4) * 0.015, lerp(4.8, -8.4, e)], to: [0, lerp(1.9, 0.35, e), lerp(-1.2, -14, e)], roll: lerp(-0.12, 0, e) }; },
    cast(c, q, t, tall) {
      c.add("card", at(0, 0.9, -23).size(tall ? 30 : 50), { pic: k.end, glow: 0.5 });
      const hang = (x: number, y: number, z: number, s: number, n: number, f: number, top: number, still = false) => {
        const sway = Math.sin(t * 0.7 + f) * 0.05;
        for (const m of [1, -1]) {
          const a = m > 0 ? 1 : 0.34;
          const yy = m > 0 ? y : -2.3 - y;
          const g = at(x + sway * 0.4, yy, z).y(still ? Math.sin(t * 0.45) * 0.3 + (1 - q) * 2 : Math.sin(t * 0.45 + f) * 0.55 + (1 - q) * 1.2 * (n % 2 ? 1 : -1)).z(m * sway);
          c.add("paperStar", g.size(s, s * m, s * 1.25), { pic: pics[n], glow: 0.98, gloss: 0.15, a });
          c.add("card", at(x, yy, z - 0.1).size(s * 5.2), { pic: halos[n], glow: 1.15, a: (0.36 + 0.03 * Math.sin(t * 2 + f)) * (m > 0 ? 1 : 0.55) });
          if (m > 0) for (const j of [-1, 0, 1]) c.add("wire", g.to(j * 0.03 * s, -s * 1.0, 0).z(j * 0.1).to(0, -0.12 * s, 0).size(0.012 * s, 0.34 * s, 0.012 * s), { color: tones[n][1], glow: 0.4 });
        }
        rod(c, [x, y + s, z], [x, top, z], 0.006, cable);
      };
      for (const l of all) hang(l.x, l.y, l.z, l.s, l.n, l.f, 3.4);
      for (let i = 0; i < 10; i++) cord(c, [-4, 3.5, 1 - i * 1.84], [4, 3.5, 1 - i * 1.84], 0.35, 8, 0.008, cable);
      hang(0, 1.5, -13.4, 1.25, 0, 0.3, 6, true);
      hang(-2.15, 2.5, -14.6, 0.62, 1, 2, 6);
      hang(2.2, 2.3, -14.8, 0.66, 3, 4, 6);
      // rain has left the street shining
      c.add("sheet", at(0, -1.15, -10).x(-TAU / 4).size(120, 36), { color: "#0c0a12", a: 0.66, gloss: 0.9 });
    },
  };
}

/* ---------- paper planes ---------- */
const foldPic = (k: Kit, photo: Pic | null, seed: number): Pic => {
  const [c, x] = canvas(512, 512);
  x.fillStyle = "#fbf8f0"; x.fillRect(0, 0, 512, 512);
  if (photo) x.drawImage(photo, 16, 0, 480, 494);
  else { x.strokeStyle = "rgba(70,110,180,.42)"; x.lineWidth = 2; for (let y = 24; y < 512; y += 22) { x.beginPath(); x.moveTo(0, y); x.lineTo(512, y); x.stroke(); } x.strokeStyle = "rgba(200,60,70,.5)"; x.beginPath(); x.moveTo(96, 0); x.lineTo(96, 512); x.stroke(); }
  // creases, and the overlap showing through
  for (const [a, b, d, e, w] of [[256, 0, 256, 512, 7], [256, 0, 64, 512, 3], [256, 0, 448, 512, 3], [256, 0, 150, 512, 3], [256, 0, 362, 512, 3]]) { x.strokeStyle = "rgba(60,50,60,.2)"; x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); x.strokeStyle = "rgba(255,255,255,.24)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a + 2, b); x.lineTo(d + 3, e); x.stroke(); }
  grained(x, k.tex.paper, 512, 512, 0.6, 512);
  void seed;
  return c;
};
function planes(k: Kit): Act {
  const pics = [foldPic(k, k.photo(0), 1), foldPic(k, null, 2), foldPic(k, k.photo(1), 3), foldPic(k, k.photo(2), 4)];
  const puff = [k.tex.cloud1, k.tex.cloud2].map(whiteCloud);
  const sky = Array.from({ length: 24 }, (_, i) => ({ x: (k.rnd() - 0.5) * 15, y: -4.2 + k.rnd() * 3 + (i % 5 === 0 ? 5 : 0), z: 2 - k.rnd() * 22, s: 4 + k.rnd() * 5, n: i % 2, a: 0.55 + k.rnd() * 0.35 }));
  // each plane's line through the air: a loop on the way, then into formation
  const flight = (i: number, q: number): V3 => {
    const late = (i % 4) * 0.05;
    const u = clamp((q - late) / (0.94 - late));
    const e = ease(u);
    const end: V3 = [[-0.1, -1.55, 1.65, -1.5, 2.1, 0.45, -0.4][i], [0.72, 2.25, 1.75, 4.15, 3.75, 3.1, 5.4][i], [-8.8, -10.6, -10.8, -12.8, -13.2, -12.4, -15][i]];
    const from: V3 = [[-2.4, 2.6, -1, 3.4, -3.2, 1.2, -0.4][i], [2.6, 1.8, 3.4, 0.2, 0.8, 4.2, -0.4][i], [3, 2, 1.6, -1, 0, -2, -3][i]];
    const loop = span(u, 0.22, 0.72);
    const turn = loop * TAU;
    const r = 1.15 * Math.sin(loop * Math.PI) ** 0.5;
    return [lerp(from[0], end[0], e) + Math.sin(u * 7 + i) * 0.5 * (1 - u), lerp(from[1], end[1], e) + (1 - Math.cos(turn)) * r * 0.8, lerp(from[2], end[2], e) + Math.sin(turn) * r];
  };
  return {
    back: [mix(k.card.palette.sky[0], "#4d93cf", 0.72), "#fbeede"], lamp: [3, 7, 4], warm: "#fff3dc", strength: 1.15, clear: 26, near: 1.3, words: -0.68, when: 0.64, dim: 0.5,
    eye: (q, t) => { const e = ease(q); const dive = Math.sin(e * Math.PI); return { from: [Math.sin(q * 4) * 0.7 * (1 - e), lerp(4.6, 0.2, e) + Math.sin(t * 0.3) * 0.03, lerp(6.4, -4, e)], to: [0, lerp(1.6, 0.55, e) - dive * 1.1, lerp(-1, -12, e)], roll: Math.sin(q * TAU) * 0.28 * (1 - q) }; },
    cast(c, q, t) {
      for (const s of sky) if (puff[s.n]) c.add("card", at(s.x + t * 0.05, s.y, s.z).size(s.s, s.s * 0.56), { pic: puff[s.n], glow: 1, a: s.a });
      for (let i = 0; i < 7; i++) {
        const [a, b] = [flight(i, q), flight(i, q + 0.012)];
        const d = b.map((x, j) => x - a[j]);
        const l = Math.hypot(...d);
        // once in formation they hang on the wind, noses a little up
        const late = (i % 4) * 0.05;
        const calm = ease(span((q - late) / (0.94 - late), 0.66, 0.92));
        const aim = [-0.62, -0.5, -0.7, -0.42, -0.6, -0.5, -0.45][i];
        const head = l > 1e-5 ? Math.atan2(-d[0], -d[2]) : aim;
        const yaw = aim + Math.atan2(Math.sin(head - aim), Math.cos(head - aim)) * (1 - calm);
        const pitch = lerp(Math.asin(clamp(d[1] / (l || 1), -1, 1)), 1.0, calm);
        const bob = Math.sin(t * 1.1 + i * 1.7);
        const g = at(a[0], a[1] + bob * 0.05, a[2]).y(yaw).x(pitch + bob * 0.04).z(Math.sin(q * 9 + i) * 0.5 * (1 - calm) + bob * 0.1 - 0.16 * calm);
        c.add("dart", g.size(i ? 0.74 : 1.14), { pic: pics[[0, 1, 2, 1, 3, 1, 0][i]], gloss: 0.12, glow: 0.14 });
      }
    },
  };
}

/* ---------- strings of flags ---------- */
const flagPic = (k: Kit, tone: string, seed: number): Pic => {
  const [c, x] = canvas(360, 300);
  x.fillStyle = tone; x.fillRect(0, 0, 360, 300);
  // a faded woodblock: a border, a wheel in the middle and lines like writing
  const ink = luminance(tone) > 0.5 ? "rgba(40,30,60,.5)" : "rgba(16,10,30,.42)";
  x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = 4; x.strokeRect(40, 26, 296, 248); x.lineWidth = 1.5; x.strokeRect(49, 35, 278, 230);
  x.lineWidth = 5; x.beginPath(); x.arc(188, 150, 48, 0, TAU); x.stroke(); x.beginPath(); x.arc(188, 150, 13, 0, TAU); x.stroke();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; x.beginPath(); x.moveTo(188 + Math.cos(a) * 13, 150 + Math.sin(a) * 13); x.lineTo(188 + Math.cos(a) * 56, 150 + Math.sin(a) * 56); x.stroke(); }
  const r = rngFrom(seed);
  for (const a of [66, 82, 98, 114, 262, 278, 294, 310]) for (let y = 48; y < 250; y += 5 + r() * 12) { x.globalAlpha = 0.3 + r() * 0.6; x.fillRect(a + r() * 3, y, 7 + r() * 3, 3 + r() * 6); }
  x.globalAlpha = 1;
  x.save(); x.globalCompositeOperation = "soft-light"; for (let y = 0; y < 300; y += 3) { x.fillStyle = y % 6 ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.22)"; x.fillRect(0, y, 360, 1.5); } for (let a = 0; a < 360; a += 3) { x.fillStyle = a % 6 ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.18)"; x.fillRect(a, 0, 1.5, 300); } x.restore();
  // sun has bleached the lower half, wind has frayed the hem
  const g = x.createLinearGradient(0, 0, 360, 0); g.addColorStop(0, "rgba(0,0,0,.18)"); g.addColorStop(0.1, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.3)"); x.fillStyle = g; x.fillRect(0, 0, 360, 300);
  x.globalCompositeOperation = "destination-out";
  for (let y = 0; y < 300; y += 2) x.fillRect(360 - 2 - r() ** 3 * 22, y, 30, 1.4);
  return c;
};
function pennants(k: Kit): Act {
  const flags = ["#2b62ad", "#f3efe6", "#c62a33", "#2f8f55", "#f0b92c"].map((c, i) => flagPic(k, c, i + 3));
  const prints = [0, 1, 2].map((i) => { const p = print(k.photo(i, 1.2), 0.05); const [c, x] = canvas(p.height, p.width); x.translate(0, p.width); x.rotate(-TAU / 4); x.drawImage(p, 0, 0); return c; });
  const pole = polePic("#8a6540", "#e6c79a", 0.86);
  const mast: V3 = [0, 2.95, -5];
  const ends: V3[] = [[-5.8, -0.5, 0.6], [5.8, -0.4, 0.2], [-4.6, 0.9, -11], [4.8, 1.1, -11.5], [-3.6, 2.3, 5.6], [3.5, 2.5, 5.4]];
  const line: Paint = { color: "#efe6d2", gloss: 0.1 };
  return {
    back: 0.92, lamp: [4, 7, 4], warm: "#fff4e0", strength: 1.15, clear: 26, near: 1.15, words: -0.66, when: 0.62, dim: 0.44,
    eye: (q, t) => { const e = ease(q); return { from: [lerp(-2.1, 0.1, e), lerp(0.35, 0.3, e) + Math.sin(e * Math.PI) * 1.3 + Math.sin(t * 0.3) * 0.02, lerp(5.6, 2.7, e)], to: [lerp(-0.4, 0, e), lerp(1.7, 1.05, e), -5], roll: lerp(0.22, 0, e) }; },
    cast(c, q, t, tall) {
      c.add("card", at(0, 0.9, -20).size(tall ? 52 : 78), { pic: k.cover, glow: 0.97 });
      c.add("tube", at(0, 0.6, -5).size(0.05, 5, 0.05), { pic: pole, gloss: 0.15 });
      c.add("bead", at(0, 3.13, -5).size(0.1, 0.13, 0.1), gold(k.gold));
      ends.forEach((end, s) => {
        const b: V3 = !tall && s === 1 ? [6.4, 3.3, -0.6] : !tall && s === 3 ? [5.6, 3.1, -11] : end;
        const near = s > 3;
        const n = near ? 15 : 12;
        const sag = near ? 0.9 : 0.5;
        cord(c, mast, b, sag, 10, 0.012, line);
        for (let i = 1; i < n; i++) {
          const u = (i + 0.2) / n;
          const [p, p2] = [mid(mast, b, u, sag), mid(mast, b, u + 0.02, sag)];
          const along = Math.atan2(-(p2[2] - p[2]), p2[0] - p[0]);
          const dip = Math.atan2(p2[1] - p[1], Math.hypot(p2[0] - p[0], p2[2] - p[2]));
          const photo = near ? i === 6 : s < 2 && i === 7;
          const wind = 0.3 + Math.sin(t * 1.4 + i * 0.6 + s) * 0.14 + Math.sin(q * 8 + i) * 0.06;
          const [w, h] = photo ? [0.62, 0.52] : [0.54, 0.5];
          const g = at(...p).y(along).z(dip).x(wind).z(-TAU / 4).to(h / 2, 0, 0);
          const pic = photo ? prints[(s + i) % 3] : flags[(i + s * 2) % 5];
          c.add("sheet", g.size(h, w), { pic, back: pic, wave: photo ? 0.015 : 0.085, gloss: 0.06, glow: photo ? 0.3 : 0.24 });
        }
      });
    },
  };
}

/* ---------- a rakhi ---------- */
/** Spun silk: many fine plies laid at a slant. */
const plyPic = (tone: string, dark: string): Pic => {
  const [c, x] = canvas(64, 128);
  x.fillStyle = tone; x.fillRect(0, 0, 64, 128);
  for (let i = -10; i < 24; i++) { x.strokeStyle = dark; x.globalAlpha = i % 3 ? 0.35 : 0.8; x.lineWidth = i % 3 ? 1.5 : 3; x.beginPath(); x.moveTo(-4, i * 8); x.lineTo(68, i * 8 - 48); x.stroke(); }
  return c;
};
/** A narrow pointed petal of cut velvet, its edge couched in gold wire. */
const zardozi = (tone: string): Pic => {
  const [c, x] = canvas(160, 320);
  const p = new Path2D("M80 312 C10 230 4 130 80 10 C156 130 150 230 80 312 Z");
  x.fillStyle = vgrad(x, 0, 320, [[0, mix(tone, "#ffffff", 0.12)], [1, mix(tone, "#140006", 0.5)]]); x.fill(p);
  for (const [w, t] of [[15, "#6b4309"], [11, "#dda941"], [4, "#ffeeb4"]] as const) { x.strokeStyle = t; x.lineWidth = w; x.stroke(p); }
  for (let i = 0; i < 6; i++) { x.fillStyle = "#f4d27a"; x.beginPath(); x.arc(80, 90 + i * 32, 8 - i * 0.6, 0, TAU); x.fill(); x.fillStyle = "#fffbe4"; x.beginPath(); x.arc(78, 88 + i * 32, 3, 0, TAU); x.fill(); }
  return c;
};
function thread(k: Kit): Act {
  const p = k.card.palette;
  const locket = roundPic(k.photo(0));
  const strands: Paint[] = [["#c0152f", "#6e0616"], ["#f0a31c", "#a75a06"], ["#f2cf74", "#95691a"], ["#a30f3f", "#560420"], ["#f8ecc8", "#b59a62"]].map(([a, b], i) => ({ pic: plyPic(a, b), tile: [1, 2], gloss: i === 2 ? 0.6 : 0.22, metal: i === 2 ? 0.5 : 0 }));
  const petalled = [zardozi("#b30f2c"), zardozi("#0d6b4c")];
  const N = 60;
  const g0 = gold(k.gold);
  return {
    near: 1.7, back: [mix(p.deep, p.bloom[0], 0.35), mix(p.deep, "#0c0308", 0.45)], lamp: [-2.5, 4, 5], warm: "#fff0d4", strength: 1.45, clear: 26, words: -0.64, when: 0.66,
    eye: (q, t) => { const e = ease(span(q, 0.18, 0.92)); const run = ease(span(q, 0, 0.4)); return { from: [lerp(lerp(-3.2, -1.1, run), 0, e), lerp(0.55, 0.42, e) + Math.sin(t * 0.3) * 0.02, lerp(lerp(1.3, 1.9, run), 6.2, e)], to: [lerp(lerp(-1.2, 0.5, run), 0, e), lerp(0.35, -0.06, e), 0], roll: lerp(-0.3, 0, e) }; },
    cast(c, q, t, tall) {
      c.add("sheet", at(0, 0, -1.5).size(30, 18), { pic: k.tex.satin, color: mix(p.deep, p.bloom[0], 0.45), gloss: 0.03, wave: 0.05, tile: [3, 1] });
      const W = tall ? 6.4 : 4.1;
      const spot = (s: number, i: number): V3 => {
        const u = i / N;
        const x = (u - 0.5) * W;
        // loose at first, then plaited from the middle outwards
        const out = Math.hypot(u - 0.5, 0.12);
        const e = ease(span(q, 0.02 + out * 0.4, 0.44 + out * 0.46));
        const f = s * 1.257;
        const wild: V3 = [x * 0.9 + Math.sin(u * 9 + s * 2) * 0.35, 0.45 + Math.sin(u * 7 + s * 1.7 + t * 0.5) * (0.75 + s * 0.12), Math.cos(u * 6 + s * 2.3 + t * 0.4) * 0.85];
        const wind = u * 46 + f;
        const bow = 0.32 - (x / 3.2) ** 2 * 0.1;
        return [lerp(wild[0], x, e), lerp(wild[1], bow + Math.sin(wind) * 0.062, e), lerp(wild[2], Math.cos(wind) * 0.062, e)];
      };
      for (let s = 0; s < 5; s++) { let a = spot(s, 0); for (let i = 1; i <= N; i++) { const b = spot(s, i); rod(c, a, b, 0.03, strands[s]); a = b; } }
      // beads on the thread, then everything in the middle arrives in turn
      for (const x of [-1.95, -1.55, 1.55, 1.95]) { const e = easeBack(span(q, 0.46 + Math.abs(x) * 0.03, 0.6 + Math.abs(x) * 0.03)); if (e > 0) { c.add("ball", at(x, 0.3, 0).size(0.15 * e), Math.abs(x) > 1.7 ? g0 : { color: "#fbf3e8", gloss: 0.9 }); for (const d of [-1, 1]) c.add("ring", at(x + d * 0.13, 0.3, 0).y(TAU / 4).size(0.085 * e), g0); } }
      const turn = q * 2.4 + t * 0.08;
      const land = (a: number, far = 2.4) => { const e = ease(span(q, a, a + 0.2)); return { z: (1 - e) * far, s: e }; };
      const hub = at(0, 0.32, 0.1);
      const g1 = hub.z(turn * 0.4);
      // a ruff of cut silk, velvet petals, a gold plate ringed with pearls, stones, and the picture
      const l1 = land(0.38);
      if (l1.s > 0) for (let i = 0; i < 150; i++) { const a = (i / 150) * TAU; c.add("wire", g1.to(0, 0, l1.z - 0.02).z(a).to(0, 0.98 * l1.s, 0).x((i % 3) * 0.05 - 0.05).z(Math.sin(i * 7) * 0.05).size(0.008, (0.5 + (i % 4) * 0.02) * l1.s, 0.008), { color: ["#c0152f", "#f0a31c", "#d8294a"][i % 3], gloss: 0.3 }); }
      const l2 = land(0.43);
      if (l2.s > 0) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; c.add("sheet", g1.to(0, 0, 0.05 + l2.z).z(a).to(0, 0.83 * l2.s, (i % 2) * 0.03).x(0.2).size(0.3 * l2.s, 0.56 * l2.s), { pic: petalled[i % 2], bend: 0.7, gloss: 0.35 }); }
      const l3 = land(0.49);
      if (l3.s > 0) { c.add("medal", g1.to(0, 0, 0.12 + l3.z).size(1.42 * l3.s), g0); for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU; c.add("bead", g1.to(Math.cos(a) * 0.68 * l3.s, Math.sin(a) * 0.68 * l3.s, 0.19 + l3.z).size(0.06 * l3.s), { color: "#fdf6ec", gloss: 0.92 }); } }
      const l4 = land(0.55);
      if (l4.s > 0) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const g = g1.z(a).to(0, 0.565 * l4.s, 0.17 + l4.z); c.add("bead", g.size(0.055 * l4.s, 0.075 * l4.s, 0.05), { color: i % 2 ? "#c2113c" : "#0c8a5c", gloss: 1, glow: 0.12 }); c.add("ring", g.size(0.06 * l4.s, 0.08 * l4.s, 0.4), g0); }
      const l5 = land(0.6);
      if (l5.s > 0) { c.add("card", hub.to(0, 0, 0.2 + l5.z).size(0.92 * l5.s), { pic: locket, glow: 0.35, gloss: 0.5 }); c.add("ring", hub.to(0, 0, 0.19 + l5.z).size(0.465 * l5.s), g0); }
      // tassels at both ends of the frame
      for (const s of [-1, 1]) for (let j = 0; j < 9; j++) c.add("wire", at(s * W * 0.5, 0.24, 0).z(s * 1.2 + (j - 4) * 0.07 + Math.sin(t + j) * 0.03).to(0, 0.28, (j % 3) * 0.03).size(0.016, 0.56, 0.016), strands[j % 5]);
    },
  };
}

/* ---------- lotus pond ---------- */
const lotusPic = (tip: string): Pic => {
  const [c, x] = canvas(200, 400);
  x.fillStyle = vgrad(x, 0, 400, [[0, mix(tip, "#8a0f4a", 0.3)], [0.16, tip], [0.55, mix(tip, "#ffffff", 0.55)], [0.86, "#fff8ee"], [1, "#f2e9a8"]]);
  x.fillRect(0, 0, 200, 400);
  for (let i = 0; i < 15; i++) { const a = (i - 7) * 13; x.strokeStyle = i % 2 ? "rgba(190,40,110,.2)" : "rgba(255,255,255,.3)"; x.lineWidth = i % 2 ? 1.4 : 2.2; x.beginPath(); x.moveTo(100 + a * 0.3, 400); x.quadraticCurveTo(100 + a * 1.1, 200, 100 + a * 0.25, 6); x.stroke(); }
  return c;
};
const padPic = (seed: number): Pic => {
  const [c, x] = canvas(512, 512);
  const r = rngFrom(seed);
  x.translate(256, 256);
  x.beginPath();
  for (let i = 0; i <= 120; i++) { const a = 0.16 + (i / 120) * (TAU - 0.32); const q = 244 + Math.sin(a * 9 + seed) * 4 + Math.sin(a * 4) * 5; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  x.lineTo(12, 0); x.closePath();
  const g = x.createRadialGradient(0, 0, 10, 0, 0, 250);
  g.addColorStop(0, "#9ab86a"); g.addColorStop(0.18, "#4f8a48"); g.addColorStop(0.75, "#2f6b3c"); g.addColorStop(0.94, "#275a35"); g.addColorStop(1, "#7a5a3a");
  x.fillStyle = g; x.fill(); x.save(); x.clip();
  for (let i = 0; i < 22; i++) { const a = 0.16 + (i / 21) * (TAU - 0.32); x.strokeStyle = "rgba(190,214,140,.55)"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a + 0.05) * 120, Math.sin(a + 0.05) * 120, Math.cos(a) * 250, Math.sin(a) * 250); x.stroke(); }
  for (let i = 0; i < 90; i++) { x.fillStyle = r() < 0.6 ? "rgba(20,46,24,.22)" : "rgba(226,240,190,.2)"; x.beginPath(); x.ellipse((r() - 0.5) * 480, (r() - 0.5) * 480, 2 + r() * 16, 2 + r() * 10, r() * 3, 0, TAU); x.fill(); }
  x.restore();
  return c;
};
function lotus(k: Kit): Act {
  const petals = [lotusPic("#e2508f"), lotusPic("#f0a0bf"), lotusPic("#f6d6de")];
  const pads = [padPic(3), padPic(8)];
  // across, back, size, tint
  const all: [number, number, number, number][] = [[-0.85, 2.2, 0.62, 1], [1.15, 0.6, 0.72, 0], [-1.5, -1.5, 0.78, 2], [2.3, -3.6, 0.7, 1], [-1.9, -5.6, 0.72, 0], [2.3, -6.6, 0.75, 2], [0, -8.2, 1.7, 0], [-3.1, -10.5, 0.9, 1], [3.3, -11, 0.9, 1]];
  const leavesAt = Array.from({ length: 30 }, (_, i) => ({ x: (k.rnd() - 0.5) * 9, z: 4 - i * 0.56 - k.rnd() * 0.4, s: 0.9 + k.rnd() * 0.9, a: k.rnd() * TAU, n: i % 2 })).filter((p) => p.z > -10.5 && !(Math.abs(p.x) < 2.7 && p.z < -3.2 && p.z > -8.4));
  const eyeOf = (q: number, t: number): Eye => { const e = ease(q); return { from: [Math.sin(q * 4.4) * 0.38 * (1 - e * 0.7), lerp(0.62, 1.7, e) + Math.sin(t * 0.4) * 0.012, lerp(5.6, -2.5, e)], to: [0, lerp(0.1, 0.42, e), lerp(-1, -9, e)] }; };
  return {
    near: 1.2, back: [mix(k.card.palette.sky[1], "#f0b8a8", 0.45), mix(k.card.palette.sky[2], "#fbe4cc", 0.5)], lamp: [-6, 6, 12], warm: "#ffe6c8", strength: 1.3, clear: 11, words: -0.66, when: 0.62, dim: 0.46,
    eye: eyeOf,
    cast(c, q, t, tall) {
      const e = eyeOf(q, t);
      // on a wide screen the names sit to the right, so that water stays open
      const clearOf = (x: number, z: number) => tall || x < 1.5 || z > -2.8;
      c.add("card", at(0, 2.4, -24).size(tall ? 30 : 48), { pic: k.end, glow: 0.9, a: 0.8 });
      c.add("card", at(-2.6, 2.3, -23).size(9), { pic: k.glow("#fff1d0"), glow: 1.2, a: 0.7 });
      const bloom = (x: number, z: number, s: number, n: number, m: number, a: number) => {
        const o = (s > 1.2 ? 0.1 + 0.72 * ease(span(q, 0.3, 0.92)) : ease(span(e.from[2] - z, 7.2, 3.4)) * 0.9) + 0.02 * Math.sin(t * 0.5 + x);
        const g = at(x, m * (0.05 + Math.sin(t * 0.7 + x) * 0.008), z).x(s > 1.2 ? 0.2 * m : 0).y(x * 2 + t * 0.03).size(s, s * m, s);
        for (const [count, len, from, to, off, tint] of [[9, 1, 0.12, 1.22, 0, n], [8, 0.92, 0.08, 0.82, 0.38, n], [7, 0.78, 0.04, 0.44, 0.1, Math.min(2, n + 1)]] as const) for (let i = 0; i < count; i++) c.add("petal", g.y((i / count) * TAU + off).to(0, 0.02, -0.06).x(-lerp(from, to, o)).size(len), { pic: petals[tint], gloss: 0.26, glow: 0.16, a });
        c.add("can", g.to(0, 0.17, 0).size(0.13, 0.17, 0.13), { color: "#c9c04a", gloss: 0.2, a });
        if (m > 0) for (let i = 0; i < 16; i++) c.add("wire", g.y(i * 2.4).x(-0.5 - (i % 3) * 0.1).to(0, 0.24, 0).size(0.011, 0.26, 0.011), { color: i % 2 ? "#f7cf5a" : "#f2b23a", glow: 0.25 });
      };
      for (const [x, z, s, n] of all) if (z < e.from[2] + 0.2 && clearOf(x, z)) bloom(x, z, s, n, -1, 0.42);
      c.add("sheet", at(0, 0, -8).x(-TAU / 4).size(90, 34), { color: mix(k.card.palette.sky[0], "#2f5a66", 0.68), a: 0.72, gloss: 0.62 });
      for (const p of leavesAt) if (clearOf(p.x, p.z)) c.add("sheet", at(p.x, 0.02 + Math.sin(t * 0.6 + p.a) * 0.004, p.z).x(-TAU / 4 + Math.sin(t * 0.5 + p.a) * 0.008).z(p.a).size(p.s), { pic: pads[p.n], bend: 0.14, gloss: 0.5 });
      for (const [x, z, s, n] of all) if (z < e.from[2] + 0.2 && clearOf(x, z)) bloom(x, z, s, n, 1, 1);
    },
  };
}

export const FEST: Record<Fest, (k: Kit) => Act> = { kites, pots, carpet, sticks, drums, coins, bangles, parasols, lamptower, wheel, leaves, starlamps, planes, pennants, thread, lotus };
