import { mix, type Card, type Palette, type Particle } from "../card";
import { canvas, clamp, rngFrom, sprite, TAU, type Ctx } from "./paint";
import { soften, type Stage } from "./photo";

/**
 * What floats between the camera and the photograph. Everything is modelled as a
 * lens would see it: far pieces are small and slow, near ones large and out of focus.
 */
type Piece = { x: number; y: number; z: number; size: number; speed: number; sway: number; spin: number; phase: number; img: HTMLCanvasElement; a: number };

export function petal(color: string, seed: number, blunt: boolean): HTMLCanvasElement {
  const S = 160;
  const [c, x] = canvas(S, S);
  const r = rngFrom(seed);
  const lean = (r() - 0.5) * 22;
  x.translate(S / 2, S / 2);
  const path = new Path2D();
  const w = blunt ? 40 : 50;
  path.moveTo(0, 66);
  path.bezierCurveTo(-w * 0.7, 44, -w * 1.25, -18, -w * 0.62 + lean * 0.3, -56);
  path.bezierCurveTo(-w * 0.35, -70, -8, -64 + r() * 10, lean * 0.4, -56);
  path.bezierCurveTo(12, -68, w * 0.5, -66, w * 0.72, -48);
  path.bezierCurveTo(w * 1.2, -10, w * 0.66, 46, 0, 66);
  x.save();
  x.clip(path);
  const g = x.createRadialGradient(-10 + lean, 52, 4, 0, -4, 92);
  g.addColorStop(0, mix(color, "#fff6d8", 0.62));
  g.addColorStop(0.32, mix(color, "#ffffff", 0.2));
  g.addColorStop(0.72, color);
  g.addColorStop(1, mix(color, "#24040f", 0.4));
  x.fillStyle = g;
  x.fillRect(-S, -S, S * 2, S * 2);
  // the cupped side falls into shade, the lip catches the light
  const shade = x.createLinearGradient(-w, 0, w, 10);
  shade.addColorStop(0, "rgba(30,0,14,.42)");
  shade.addColorStop(0.42, "rgba(30,0,14,0)");
  shade.addColorStop(0.7, "rgba(255,255,255,.2)");
  shade.addColorStop(1, "rgba(30,0,14,.16)");
  x.fillStyle = shade;
  x.fillRect(-S, -S, S * 2, S * 2);
  x.lineWidth = 0.9;
  for (let i = -5; i <= 5; i++) {
    x.strokeStyle = `rgba(70,0,30,${0.05 + r() * 0.06})`;
    x.beginPath();
    x.moveTo(0, 64);
    x.quadraticCurveTo(i * 7, 8, i * 9.5 + lean * 0.3, -66);
    x.stroke();
  }
  x.lineWidth = 5;
  x.strokeStyle = mix(color, "#ffffff", 0.5);
  x.globalAlpha = 0.42;
  x.stroke(path);
  x.restore();
  return c;
}
function heart(color: string): HTMLCanvasElement {
  const [c, x] = canvas(120, 120);
  x.translate(60, 66);
  const p = new Path2D("M0 40C-52 6-46-40-18-40C-6-40 0-30 0-24C0-30 6-40 18-40C46-40 52 6 0 40Z");
  x.fillStyle = color;
  x.globalAlpha = 0.62;
  x.fill(p);
  x.globalAlpha = 0.9;
  x.lineWidth = 3;
  x.strokeStyle = mix(color, "#ffffff", 0.55);
  x.stroke(p);
  return c;
}
/** An out-of-focus highlight: flat disc, slightly brighter rim. */
function disc(color: string): HTMLCanvasElement {
  const [c, x] = canvas(96, 96);
  const g = x.createRadialGradient(48, 48, 0, 48, 48, 44);
  g.addColorStop(0, "rgba(255,255,255,.55)");
  g.addColorStop(0.82, "rgba(255,255,255,.7)");
  g.addColorStop(0.93, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 96, 96);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, 96, 96);
  return c;
}
function flake(): HTMLCanvasElement {
  const [c, x] = canvas(64, 64);
  x.drawImage(sprite("#ffffff"), 0, 0, 64, 64);
  x.drawImage(sprite("#ffffff"), 12, 12, 40, 40);
  return c;
}
function bubble(p: Palette): HTMLCanvasElement {
  const [c, x] = canvas(160, 160);
  const g = x.createRadialGradient(80, 80, 40, 80, 80, 74);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.72, "rgba(255,255,255,.07)");
  g.addColorStop(0.9, "rgba(220,240,255,.32)");
  g.addColorStop(0.985, "rgba(255,255,255,.75)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 160, 160);
  x.lineWidth = 6;
  for (const [i, col] of [p.bloom[0], "#7fe3ff", p.bloom[1], "#d9a6ff"].entries()) {
    x.strokeStyle = col;
    x.globalAlpha = 0.3;
    x.beginPath();
    x.arc(80, 80, 66 - (i % 2) * 5, i * 1.5, i * 1.5 + 1.5);
    x.stroke();
  }
  x.globalAlpha = 0.95;
  x.fillStyle = "#fff";
  x.beginPath();
  x.ellipse(54, 50, 13, 6, -0.75, 0, TAU);
  x.fill();
  x.globalAlpha = 0.5;
  x.beginPath();
  x.ellipse(106, 112, 9, 3.5, -0.75, 0, TAU);
  x.fill();
  return soften(c, 160, 160, 2);
}
/** Billowing coloured powder, built from many small soft puffs. */
function powder(color: string, seed: number): HTMLCanvasElement {
  const S = 420;
  const [c, x] = canvas(S, S);
  const r = rngFrom(seed);
  for (let ring = 0; ring < 3; ring++) {
    for (let i = 0; i < 90; i++) {
      const a = r() * TAU;
      const d = r() ** 0.7 * (62 + ring * 26);
      const s = 16 + r() * 52;
      const lit = clamp(0.5 - Math.sin(a) * 0.4 - Math.cos(a) * 0.25);
      x.globalAlpha = 0.1 + r() * 0.13;
      x.drawImage(sprite(mix(mix(color, "#1c0210", 0.3), mix(color, "#ffffff", 0.4), lit)), S / 2 + Math.cos(a) * d - s, S / 2 + Math.sin(a) * d * 0.86 - s, s * 2, s * 2);
    }
  }
  x.globalAlpha = 0.75;
  for (let i = 0; i < 240; i++) {
    const a = r() * TAU;
    const d = 40 + r() ** 0.5 * 160;
    x.fillStyle = mix(color, "#ffffff", r() * 0.35);
    x.fillRect(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, 1 + r() * 1.6, 1 + r() * 1.6);
  }
  return c;
}

export type Air = { dust: (ctx: Ctx, t: number, a?: number) => void; draw: (ctx: Ctx, t: number) => void };

export function buildAir(card: Card, st: Stage): Air {
  const { W, H } = st;
  const p = card.palette;
  const kind: Particle = card.particle;
  const r = rngFrom(`${kind}${card.world}`);
  const area = (W * H) / (1080 * 1920);
  const glint = mix(p.foil, "#fff4d8", 0.55);
  const motes = Array.from({ length: Math.round(34 * area + 8) }, (_, i) => ({
    x: r() * W, y: r() * H, s: i % 7 ? 4 + r() * 9 : 26 + r() * 46, a: i % 7 ? 0.35 + r() * 0.5 : 0.05 + r() * 0.1, v: 6 + r() * 16, f: r() * TAU, big: i % 7 === 0,
  }));
  const soft = disc(glint);
  const dust = (ctx: Ctx, t: number, a = 1) => {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const base = ctx.globalAlpha * a;
    for (const m of motes) {
      const y = H + 60 - ((((H - m.y + t * m.v) % (H + 120)) + H + 120) % (H + 120));
      const x = m.x + Math.sin(t * 0.22 + m.f) * 46;
      ctx.globalAlpha = base * m.a * (0.5 + 0.5 * Math.sin(t * (m.big ? 0.5 : 1.1) + m.f));
      ctx.drawImage(m.big ? soft : sprite(glint), x - m.s, y - m.s, m.s * 2, m.s * 2);
    }
    ctx.restore();
  };

  const near = (c: HTMLCanvasElement, k: number) => soften(c, c.width, c.height, k);
  const make = (faces: HTMLCanvasElement[], n: number, size: number, speed: number, o: { near?: number; a?: number } = {}): Piece[] => {
    const blurred = faces.map((f) => near(f, 8));
    const mid = faces.map((f) => near(f, 2));
    const count = Math.round(n * area);
    return Array.from({ length: count + Math.round((o.near ?? 4) * Math.sqrt(area)) }, (_, i) => {
      const close = i >= count;
      const z = close ? 2.6 + r() * 1.9 : 0.45 + r() * 0.75;
      // near pieces keep to the edges, so they frame the lettering instead of covering it
      const x = close ? (r() < 0.5 ? r() * 0.16 : 1 - r() * 0.16) : r();
      const set = close ? blurred : z < 0.72 ? mid : faces;
      return { x: x * W, y: r() * (H + 400), z, size: size * z, speed: speed * z * (0.75 + r() * 0.5), sway: 26 + r() * 60, spin: (r() - 0.5) * 1.5, phase: r() * TAU, img: set[i % set.length], a: (close ? 0.62 : 0.94) * (o.a ?? 1) };
    });
  };
  const fall = (list: Piece[], tumble: number) => (ctx: Ctx, t: number) => {
    const base = ctx.globalAlpha;
    for (const q of list) {
      const m = q.size * 1.5;
      const y = ((q.y + t * q.speed) % (H + m * 2)) - m;
      const x = q.x + Math.sin(t * 0.7 + q.phase) * q.sway * Math.min(1.5, q.z);
      ctx.save();
      ctx.globalAlpha = base * q.a;
      ctx.translate(x, y);
      ctx.rotate(q.phase + t * q.spin);
      if (tumble) ctx.scale(0.28 + 0.72 * Math.abs(Math.cos(t * tumble + q.phase * 2)), 1);
      ctx.drawImage(q.img, -q.size / 2, -q.size / 2, q.size, q.size);
      ctx.restore();
    }
  };
  const rise = (list: Piece[], glowing: boolean) => (ctx: Ctx, t: number) => {
    ctx.save();
    if (glowing) ctx.globalCompositeOperation = "lighter";
    const base = ctx.globalAlpha;
    for (const q of list) {
      const m = q.size * 1.5;
      const y = H + m - ((q.y + t * q.speed) % (H + m * 2));
      const x = q.x + Math.sin(t * 0.8 + q.phase) * q.sway;
      ctx.globalAlpha = base * q.a * (glowing ? 0.55 + 0.45 * Math.sin(t * 2.2 + q.phase) : 1);
      ctx.drawImage(q.img, x - q.size / 2, y - q.size / 2, q.size, q.size);
    }
    ctx.restore();
  };

  let main: (ctx: Ctx, t: number) => void = () => {};
  switch (kind) {
    case "petals": {
      const pink = [p.bloom[0], mix(p.bloom[0], p.bloom[2], 0.45), p.bloom[1]];
      main = fall(make(pink.flatMap((c, i) => [petal(c, i + 3, false), petal(mix(c, "#ffffff", 0.18), i + 20, false)]), 19, 42, 74), 0.9);
      break;
    }
    case "marigold":
      main = fall(make(["#f58a12", "#ffb01f", "#e96a0c"].map((c, i) => petal(c, i + 40, true)), 22, 32, 82), 1.2);
      break;
    case "leaves":
      main = fall(make([p.leaf, mix(p.leaf, "#c98a2a", 0.6), "#b8612a"].map((c, i) => petal(c, i + 60, true)), 14, 44, 66), 0.8);
      break;
    case "snow":
      main = fall(make([flake()], 120, 20, 90, { near: 8, a: 0.9 }), 0);
      break;
    case "hearts":
      main = rise(make([heart(p.bloom[0]), heart(p.bloom[1])], 9, 58, 40, { near: 4, a: 0.5 }), false);
      break;
    case "bubbles":
      main = rise(make([bubble(p)], 13, 88, 52, { near: 2, a: 0.85 }), false);
      break;
    case "stars": {
      const list = Array.from({ length: Math.round(26 * area + 6) }, () => ({ x: r() * W, y: r() * H * 0.72, s: 10 + r() * 22, f: r() * TAU, v: 0.7 + r() * 1.2 }));
      main = (ctx, t) => {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#fff8e2";
        const base = ctx.globalAlpha;
        for (const s of list) {
          const k = Math.max(0, Math.sin(t * s.v + s.f)) ** 6;
          if (k < 0.02) continue;
          ctx.globalAlpha = base * k;
          ctx.drawImage(sprite("#fff1c9"), s.x - s.s, s.y - s.s, s.s * 2, s.s * 2);
          ctx.fillRect(s.x - s.s * 1.5, s.y - 0.7, s.s * 3, 1.4);
          ctx.fillRect(s.x - 0.7, s.y - s.s * 1.5, 1.4, s.s * 3);
        }
        ctx.restore();
      };
      break;
    }
    case "sparks":
      main = rise(make([sprite("#ff9a3c"), sprite("#ffc766"), sprite("#ffe9b8")] as HTMLCanvasElement[], 46, 17, 78, { near: 4 }), true);
      break;
    case "confetti": {
      const colours = [p.foil, ...p.bloom, mix(p.foil, "#ffffff", 0.5)];
      const list = Array.from({ length: Math.round(64 * area + 12) }, (_, i) => {
        const close = i % 13 === 0;
        return { x: close ? (r() < 0.5 ? r() * 0.2 : 1 - r() * 0.2) * W : r() * W, y: r() * (H + 200), w: (close ? 34 : 10) + r() * 9, h: (close ? 60 : 18) + r() * 12, v: (close ? 210 : 105) + r() * 70, f: r() * TAU, s: 1.6 + r() * 3.2, c: colours[i % colours.length], a: close ? 0.5 : 1 };
      });
      main = (ctx, t) => {
        const base = ctx.globalAlpha;
        for (const q of list) {
          const flip = Math.cos(t * q.s + q.f);
          ctx.save();
          ctx.translate(q.x + Math.sin(t * 0.9 + q.f) * 60, ((q.y + t * q.v) % (H + 200)) - 100);
          ctx.rotate(q.f + t * 0.7 * Math.sin(q.f));
          ctx.scale(1, Math.max(0.07, Math.abs(flip)));
          // foil flashes when it turns to face the light, and is dark edge-on
          ctx.globalAlpha = base * q.a;
          ctx.fillStyle = flip > 0.86 ? mix(q.c, "#ffffff", 0.78) : mix(q.c, "#000000", 0.42 * (1 - Math.abs(flip)) + (flip < 0 ? 0.16 : 0));
          ctx.fillRect(-q.w / 2, -q.h / 2, q.w, q.h);
          ctx.restore();
        }
      };
      break;
    }
  }
  if (card.world !== "holi") return { dust, draw: main };
  const clouds = p.bloom.map((c, i) => powder(c, i + 1));
  const puffs = Array.from({ length: 9 }, (_, i) => ({ side: i % 2 ? 1 : 0, y: 0.08 + r() * 0.95, s: 300 + r() * 330, f: r() * 9, d: 6 + r() * 4, img: clouds[i % 3], spin: (r() - 0.5) * 0.16 }));
  return {
    dust,
    draw(ctx, t) {
      const base = ctx.globalAlpha;
      for (const q of puffs) {
        const k = ((t + q.f) % q.d) / q.d;
        const s = q.s * (0.55 + 1.05 * Math.sqrt(k));
        ctx.save();
        ctx.globalAlpha = base * Math.min(1, k * 7) * (1 - k) ** 0.8 * 0.95;
        ctx.translate((q.side ? W + 30 : -30) + (q.side ? -1 : 1) * Math.sqrt(k) * W * 0.24, q.y * H - k * 130);
        ctx.rotate(q.f + t * q.spin);
        ctx.drawImage(q.img, -s, -s, s * 2, s * 2);
        ctx.restore();
      }
      main(ctx, t);
    },
  };
}
