/** Openings made of fire, leaf, sunlight and a pair of eyes. */
import { mix } from "../card";
import { hills, type Open } from "./craft-tools";
import { canvas, clamp, ease, lerp, light, rngFrom, span, sprite, TAU, vgrad, type Ctx } from "./paint";
import { soften } from "./photo";

/* ---------- a bonfire that burns through ---------- */
export const embers: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { tall } = k;
  const im = kit.photos.bonfire;
  const fx = W / 2;
  const fy = H * (tall ? 0.42 : 0.44);
  const q = Math.min(1, 1400 / Math.max(W, H) / st.scale);
  const [night, x] = canvas(k.px(W) * q, k.px(H) * q);
  const u = night.width / W;
  x.scale(u, u);
  let fire = { y0: 0, y1: 0 };
  if (im) {
    const h = Math.max(H * (tall ? 0.8 : 1.16), (W * 0.9) / (4 / 3));
    const w = h * (im.naturalWidth / im.naturalHeight);
    const [ox, oy] = [fx - 0.53 * w, fy - 0.42 * h];
    fire = { y0: Math.max(0, oy), y1: oy + h * 0.56 };
    x.fillStyle = "#0b0508";
    x.fillRect(0, 0, W, H);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, ox, oy, w, h);
    // the sand carries on below the frame, as its own reflection
    x.save();
    x.translate(0, (oy + h) * 2 - 2);
    x.scale(1, -1);
    x.drawImage(im, ox, oy, w, h);
    x.restore();
    // taken by day; here it is night, and the fire is the only lamp
    x.globalCompositeOperation = "multiply";
    const g = x.createRadialGradient(fx, fy, h * 0.1, fx, fy + h * 0.06, h * 0.64);
    for (const [o, c] of [[0, "#ffffff"], [0.34, "#ffd9a8"], [0.55, "#a2582f"], [0.78, "#35151a"], [1, "#09050b"]] as const) g.addColorStop(o, c);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = vgrad(x, 0, oy + h * 0.26, [[0, "#07040a"], [Math.max(0.02, Math.min(0.9, oy / (oy + h * 0.26) + 0.04)), "#0d060b"], [1, "#ffffff"]]);
    x.fillRect(0, 0, W, Math.max(1, oy + h * 0.26));
    x.globalCompositeOperation = "source-over";
  }
  const r = rngFrom(23);
  const sparks = Array.from({ length: 70 }, () => ({ x: (r() - 0.5) * 2, v: 0.14 + r() * 0.2, f: r(), s: 2.4 + r() * 4.6, w: r() * TAU, a: 0.4 + r() * 0.6 }));
  // where it burns first: the heart of the fire, and then wherever the paper is thin
  const [nw, nh] = tall ? [216, Math.round((216 * H) / W)] : [Math.round((216 * W) / H), 216];
  const thin = hills(nw, nh, 7 * (nw / 216), 77, 5);
  const fine = hills(nw, nh, 30 * (nw / 216), 78, 3);
  const when = new Float32Array(nw * nh);
  const reach = Math.hypot(W, H) * 0.56;
  for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { const n = j * nw + i; when[n] = 0.5 * (Math.hypot(((i + 0.5) / nw) * W - fx, ((j + 0.5) / nh) * H - fy) / reach) + 0.62 * thin[n] + 0.1 * fine[n]; }
  const sorted = Float32Array.from(when).sort();
  const [low, high] = [sorted[0], sorted[sorted.length - 1]];
  const [mask, mx] = canvas(nw, nh);
  const [rim, rx] = canvas(nw, nh);
  const [char, cx2] = canvas(nw, nh);
  const [md, rd, cd] = [mx.createImageData(nw, nh), rx.createImageData(nw, nh), cx2.createImageData(nw, nh)];
  const [work, y] = canvas(night.width, night.height);
  const burn = (ctx: Ctx, front: number) => {
    for (let n = 0; n < when.length; n++) {
      const d = when[n] - front;
      md.data[n * 4 + 3] = d > 0.016 ? 255 : d < 0 ? 0 : (d / 0.016) * 255;
      const o = n * 4;
      // scorched brown well ahead of the edge, as a stain in the picture
      const burnt = d > 0.2 ? 0 : (1 - Math.max(0, d) / 0.2) ** 1.6;
      // green goes first, or a yellow flame would darken to olive
      cd.data[o] = 255 - 205 * burnt ** 1.3;
      cd.data[o + 1] = 255 - 245 * burnt ** 0.5;
      cd.data[o + 2] = 255 - 250 * burnt ** 0.38;
      cd.data[o + 3] = 255;
      // then red, and white heat right at the edge
      if (d < -0.012 || d > 0.07) { rd.data[o + 3] = 0; continue; }
      const heat = d < 0.03 ? 1 - Math.abs(d - 0.008) / 0.024 : 0;
      const glowing = clamp(1 - (d - 0.008) / 0.06);
      rd.data[o] = 120 + 135 * clamp(glowing * 1.3);
      rd.data[o + 1] = 14 + 190 * clamp(heat) + 50 * glowing * glowing;
      rd.data[o + 2] = 4 + 130 * clamp(heat - 0.3);
      rd.data[o + 3] = 255 * (d < 0 ? 1 + d / 0.012 : glowing ** 1.3);
    }
    mx.putImageData(md, 0, 0);
    rx.putImageData(rd, 0, 0);
    cx2.putImageData(cd, 0, 0);
    y.globalCompositeOperation = "multiply";
    y.drawImage(char, 0, 0, work.width, work.height);
    y.globalCompositeOperation = "destination-in";
    y.imageSmoothingQuality = "high";
    y.drawImage(mask, 0, 0, work.width, work.height);
    y.globalCompositeOperation = "source-over";
    ctx.drawImage(work, 0, 0, W, H);
    ctx.drawImage(rim, 0, 0, W, H);
  };
  const row = st.scale < 0.4 ? 16 : 9;
  const scene = (c: Ctx, open: number, t: number) => {
    c.drawImage(night, 0, 0, W, H);
    // flames lean and climb: their strip of the picture is bent a little more the higher it goes
    for (let a = fire.y0; a < fire.y1; a += row) {
      const v = 1 - (a - fire.y0) / (fire.y1 - fire.y0);
      const s = (Math.sin(a * 0.021 + t * 5.3) * 7 + Math.sin(a * 0.047 + t * 8.1) * 5 + Math.sin(a * 0.009 + t * 2.1) * 9) * v ** 0.7 * (0.3 + Math.min(1, (1 - v) * 8) * 0.7);
      const lift = Math.sin(a * 0.03 + t * 6.5) * 4 * v;
      c.drawImage(night, W * 0.1 * u, clamp((a + lift) * u, 0, night.height - row * u), W * 0.8 * u, row * u + 0.5, W * 0.1 + s, a, W * 0.8, row + 0.8);
    }
    const f = 0.5 + 0.22 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.12 * Math.sin(t * 13.7);
    light(c, fx, fy - 40, Math.min(W, H) * 0.62, "#ff8a30", 0.16 + 0.12 * f + open * 0.5);
    light(c, fx + Math.sin(t * 2.7) * 20, fy + 40, Math.min(W, H) * 0.34, "#ffd27a", 0.14 + 0.12 * f + open * 0.5);
  };
  const fly = (ctx: Ctx, open: number, t: number) => {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const base = ctx.globalAlpha;
    const more = span(open, 0.02, 0.2);
    for (const s of sparks) {
      const v = (s.f + t * s.v + open * 1.1) % 1;
      const a = base * s.a * Math.min(1, v * 8) * (1 - v) ** 1.4 * (0.55 + more) * (1 - span(open, 0.8, 1)) * (0.7 + 0.3 * Math.sin(t * 11 + s.w));
      if (a < 0.02) continue;
      const wide = (0.16 + v * 0.34 + more * 0.2) * Math.min(W, H);
      const [px, py] = [fx + s.x * wide + Math.sin(t * 1.7 + s.w + v * 7) * 34, fy + 60 - v * H * 0.66];
      const z = s.s * (1 + more * 0.8);
      ctx.globalAlpha = a;
      ctx.drawImage(sprite("#ff8c2e"), px - z * 3, py - z * 3, z * 6, z * 6);
      ctx.drawImage(sprite("#fff0c0"), px - z, py - z * 1.3, z * 2, z * 2.6);
    }
    ctx.restore();
  };
  return {
    plate: { y: tall ? 0.82 : 0.85, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.8 },
    flood: (o) => 0.4 * (1 - span(o, 0.4, 1)) * span(o, 0.1, 0.3),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const e = span(open, 0.1, 0.9);
      if (e <= 0) {
        scene(ctx, span(open, 0, 0.1), t);
        ctx.save();
        ctx.globalAlpha *= 1 - span(open, 0, 0.12);
        k.foot(ctx, 0.6, 0.78);
        ctx.restore();
      } else {
        y.setTransform(1, 0, 0, 1, 0, 0);
        y.globalCompositeOperation = "source-over";
        y.clearRect(0, 0, work.width, work.height);
        y.setTransform(u, 0, 0, u, 0, 0);
        scene(y, 1 - span(open, 0.1, 0.5) * 0.7, t);
        y.setTransform(1, 0, 0, 1, 0, 0);
        burn(ctx, lerp(low - 0.04, high + 0.02, e * 0.55 + ease(e) * 0.45));
      }
      fly(ctx, open, t);
    },
  };
};

/* ---------- a banana leaf ---------- */
export const bananaleaf: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall } = k;
  const q = Math.min(1, 1500 / (Math.max(W, H) * st.scale));
  // one half of the leaf, spine at its left edge; the other half is its mirror with its own light
  const w = cx + 30;
  const half = (under: boolean, flip: boolean) => {
    const [c, x] = canvas(k.px(w) * q, k.px(H) * q);
    const s = c.width / w;
    x.scale(s, s);
    const r = rngFrom(under ? 5 : flip ? 8 : 6);
    const [dark, body, lite] = under ? ["#6f9a55", "#93b874", "#c6dca4"] : ["#12491a", "#2c7a24", "#7fbf3c"];
    const g = x.createLinearGradient(0, 0, w, H * 0.3);
    g.addColorStop(0, mix(body, lite, 0.35));
    g.addColorStop(0.3, body);
    g.addColorStop(1, mix(body, dark, 0.6));
    x.fillStyle = g;
    x.fillRect(0, 0, w, H);
    const vein = (y: number, a: number) => { x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * 0.12, y - 52, w * 0.5, y - 92 - a, w * 1.02, y - 190 - a); };
    // broad corrugations first, then hundreds of fine veins
    for (let y = -60; y < H + 320; y += 62 + r() * 34) {
      const a = r() * 24;
      const wide = 30 + r() * 30;
      for (const [d, col, o] of [[0, dark, 0.34], [wide * 0.55, lite, 0.26]] as const) { x.strokeStyle = col; x.globalAlpha = o * (0.6 + r() * 0.7); x.lineWidth = wide; vein(y + d, a); x.stroke(); x.lineWidth = wide * 0.45; vein(y + d, a); x.stroke(); }
    }
    for (let y = -10; y < H + 320; y += 9) { const v = (y / 9) % 5 < 1; x.strokeStyle = r() > 0.45 ? lite : dark; x.globalAlpha = v ? 0.5 : 0.14 + r() * 0.2; x.lineWidth = v ? 2.2 : 1.1; vein(y + r() * 4, 0); x.stroke(); }
    x.globalAlpha = 1;
    // wax on the leaf holds the sky in long soft patches
    if (!under) for (let i = 0; i < 9; i++) {
      const [px, py] = [w * (0.15 + r() * 0.75), H * r()];
      x.save();
      x.globalCompositeOperation = "screen";
      x.globalAlpha = (flip ? 0.16 : 0.3) * (0.5 + r() * 0.5);
      x.translate(px, py);
      x.rotate(-0.2);
      x.drawImage(sprite("#dcefd0"), -w * 0.42, -50, w * 0.84, 60 + r() * 60);
      x.restore();
    }
    x.globalCompositeOperation = "multiply";
    const sh = x.createLinearGradient(0, 0, w, 0);
    for (const [o, c] of [[0, "#8aa27c"], [0.05, "#e8f0e0"], [0.4, "#ffffff"], [1, flip ? "#8d9d8a" : "#b8c6b2"]] as const) sh.addColorStop(o, c);
    x.fillStyle = sh;
    x.fillRect(0, 0, w, H);
    x.globalCompositeOperation = "source-over";
    if (!under && kit.tex.drops) {
      // rain standing on it: bright at the foot of each bead, dark at the head
      const d = k.tinted(kit.tex.drops, "#5f9a45", 620, 620, true);
      for (let a = 0; a < w; a += 620) for (let b = 0; b < H; b += 620) x.drawImage(d, flip ? a - 90 : a, b + (flip ? -200 : 0), 620, 620);
    }
    // the spine, rounded and pale
    const sp = x.createLinearGradient(0, 0, 34, 0);
    for (const [o, c] of [[0, under ? "#dce6b4" : "#e3e99a"], [0.45, under ? "#b6c98a" : "#a9c552"], [0.75, under ? "#7d9a5c" : "#3f7a28"], [1, "rgba(20,60,20,0)"]] as const) sp.addColorStop(o, c);
    x.fillStyle = sp;
    x.fillRect(0, 0, 34, H);
    return c;
  };
  const tops = [half(false, true), half(false, false)];
  const back = half(true, false);
  const soft = (x: Ctx, x0: number, x1: number, a: number) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(4,18,4,${a})`); g.addColorStop(1, "rgba(4,18,4,0)"); x.fillStyle = g; x.fillRect(Math.min(x0, x1), -H, Math.abs(x1 - x0), H * 3); };
  return {
    plate: { y: tall ? 0.5 : 0.5, max: Math.min(W * 0.66, 820), on: "paper" },
    flood: (o) => 0.4 * Math.sin(Math.PI * span(o, 0.05, 0.8)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const breeze = Math.sin(t * 0.8) * 0.5 + Math.sin(t * 1.7) * 0.25;
      for (const side of [0, 1]) {
        // drawn as the right half; the left is the same thing in a mirror
        const o = span(open, 0.05 + side * 0.04, 0.86 + side * 0.05);
        const e = ease(o) * 0.75 + o * 0.25;
        ctx.save();
        if (!side) { ctx.translate(cx * 2, 0); ctx.scale(-1, 1); }
        ctx.translate(cx, 0);
        // the crease starts at the foot of the spine and swings out to the edge
        const lean = Math.sin(Math.min(1, o * 1.25) * Math.PI) * 0.3 * (side ? 1 : 0.8);
        const fold = e * (w + H * 0.14) ;
        ctx.save();
        ctx.translate(fold, H * 0.62);
        ctx.rotate(-lean);
        const into = () => { ctx.rotate(lean); ctx.translate(-fold, -H * 0.62); };
        // what still lies flat
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, -H * 2, W * 2, H * 4);
        ctx.clip();
        into();
        ctx.beginPath();
        ctx.rect(-0.6, -5, w + 40, H + 10);
        ctx.clip();
        ctx.translate(breeze * 1.5, 0);
        ctx.drawImage(tops[side], -2, 0, w, H);
        ctx.restore();
        if (o > 0 && fold > 2) {
          const roll = Math.min(150, fold * 0.9);
          const crease = ctx.getTransform();
          const leaf = (pad: number) => { ctx.beginPath(); ctx.rect(-0.6, -5, w + pad, H + 10); ctx.clip(); };
          const beyond = () => { ctx.beginPath(); ctx.rect(0, -H * 2, W * 2, H * 4); ctx.clip(); };
          // it throws a shadow on the picture behind it
          ctx.save();
          into();
          leaf(40);
          ctx.setTransform(crease);
          soft(ctx, 0, -110 * (1 - o * 0.6), 0.5);
          ctx.restore();
          // and on the part still lying flat, all along the turned spine
          ctx.save();
          beyond();
          into();
          leaf(40);
          ctx.setTransform(crease);
          ctx.scale(-0.9, 1);
          into();
          soft(ctx, 0, -120, 0.6);
          ctx.restore();
          // the turned part: the same leaf seen from below, its spine now on the far side
          ctx.save();
          beyond();
          ctx.scale(-0.9, 1);
          into();
          leaf(10);
          ctx.drawImage(back, 0, 0, w, H);
          // it is round at the crease: a lit ridge with shade either side
          ctx.setTransform(crease);
          const g = ctx.createLinearGradient(0, 0, roll, 0);
          for (const [a, c] of [[0, "rgba(10,40,8,.75)"], [0.14, "rgba(30,70,20,.3)"], [0.4, "rgba(255,255,225,.42)"], [0.7, "rgba(255,255,225,.1)"], [1, "rgba(255,255,255,0)"]] as const) g.addColorStop(a, c);
          ctx.fillStyle = g;
          ctx.fillRect(0, -H * 1.5, roll, H * 3);
          ctx.restore();
        }
        ctx.restore();
        ctx.restore();
      }
      light(ctx, W * 0.2, H * 0.08, Math.max(W, H) * 0.5, "#fff6cf", 0.16 * (1 - span(open, 0.3, 0.9)));
    },
  };
};

/* ---------- the sun out of the sea ---------- */
export const sunrise: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall } = k;
  const sea = H * (tall ? 0.63 : 0.6);
  const im = kit.photos.pinksea;
  const q = Math.min(1, 1400 / (Math.max(W, H) * st.scale));
  const [day, x] = canvas(k.px(W) * q, k.px(H) * q);
  const [dark, z] = canvas(day.width, day.height);
  const s = day.width / W;
  if (im) {
    const h = Math.max((H - sea) / 0.235, sea / 0.759, W / 0.75);
    const w = h * (im.naturalWidth / im.naturalHeight);
    x.scale(s, s);
    x.imageSmoothingQuality = "high";
    x.drawImage(im, cx - w * 0.5, sea - h * 0.759, w, h);
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  z.drawImage(day, 0, 0);
  const wash = (c: Ctx, how: GlobalCompositeOperation, a: number, stops: [number, string][]) => { c.save(); c.globalCompositeOperation = how; c.globalAlpha = a; c.fillStyle = vgrad(c, 0, day.height, stops); c.fillRect(0, 0, day.width, day.height); c.restore(); };
  const line = sea / H;
  // the hour before: blue on blue, with a thread of warmth along the line
  wash(z, "multiply", 1, [[0, "#0d1634"], [line * 0.7, "#2a3a66"], [line * 0.97, "#8a6a80"], [line, "#b07a70"], [line + 0.005, "#2c3350"], [1, "#0a1024"]]);
  wash(x, "multiply", 0.92, [[0, "#c8763c"], [line * 0.6, "#ffb061"], [line, "#ffe0a0"], [line + 0.004, "#d08a4a"], [1, "#7c3e22"]]);
  wash(x, "soft-light", 0.7, [[0, "#e08a3c"], [line, "#fff0b8"], [1, "#a85a20"]]);
  const r = rngFrom(41);
  const glints = Array.from({ length: 150 }, () => ({ v: r() ** 1.5, x: (r() + r() - 1), w: 0.4 + r(), f: r() * TAU, s: 1 + r() * 2.4 }));
  const R = Math.min(W, H) * 0.115;
  const [disc, d] = canvas(k.px(R * 2.2), k.px(R * 2.2));
  const dc = disc.width / 2;
  const dr = dc / 1.1;
  const g = d.createRadialGradient(dc, dc, 0, dc, dc, dr);
  for (const [o, c] of [[0, "#fffdf0"], [0.55, "#fff2bd"], [0.9, "#ffd066"], [0.97, "#ffae3c"], [1, "rgba(255,150,50,0)"]] as const) g.addColorStop(o, c);
  d.fillStyle = g;
  d.fillRect(0, 0, disc.width, disc.height);
  const glare = (ctx: Ctx, px: number, py: number, rad: number, col: string, a: number) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= clamp(a); ctx.drawImage(sprite(col), px - rad, py - rad, rad * 2, rad * 2); ctx.restore(); };
  return {
    plate: { y: tall ? 0.84 : 0.86, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.8 },
    flood: (o) => 0.16 * span(o, 0.4, 0.6) * (1 - span(o, 0.62, 0.9)),
    draw(ctx, open, t) {
      if (open >= 1) return;
      const up = ease(span(open, 0.02, 0.56));
      const wait = 0.07 + 0.015 * Math.sin(t * 0.7);
      const rise = lerp(wait, 1, up);
      const top = lerp(sea + R * (1 - wait * 7), sea - (tall ? H * 0.2 : H * 0.26), up);
      const sunY = top;
      const seen = clamp((sea - (sunY - R)) / (R * 2));
      const warm = clamp(span(rise, 0.07, 0.62));
      const flood = ease(span(open, 0.3, 0.56)) * (1 - ease(span(open, 0.58, 0.88)));
      ctx.save();
      ctx.globalAlpha *= 1 - ease(span(open, 0.5, 0.84));
      const a0 = ctx.globalAlpha;
      ctx.drawImage(dark, 0, 0, W, H);
      if (warm > 0) { ctx.globalAlpha = a0 * warm; ctx.drawImage(day, 0, 0, W, H); ctx.globalAlpha = a0; }
      // water keeps moving: thin bands of it slide past each other
      // whole device rows, so no seam shows between them
      const step = Math.max(2, Math.round((st.scale < 0.4 ? 14 : 8) * st.scale));
      for (const [sheet, a] of [[dark, 1], [day, warm]] as const) {
        if (!a) continue;
        ctx.globalAlpha = a0 * a;
        for (let d = Math.ceil((sea + 4) * st.scale); d < H * st.scale; d += step) {
          const y = d / st.scale;
          const near = (y - sea) / (H - sea);
          ctx.drawImage(sheet, 20 * s, clamp((y + Math.sin(y * 0.05 - t * 1.5) * 5 * near) * s, 0, day.height - (step / st.scale) * s), (W - 40) * s, (step / st.scale) * s, Math.sin(y * 0.03 + t) * 9 * near - 10, y, W + 20, step / st.scale);
        }
      }
      ctx.globalAlpha = a0;
      // the glow comes over the edge of the sea before the sun does
      light(ctx, cx, sea, Math.min(W, H) * (0.5 + rise * 0.7), "#ff7a3a", 0.34 + rise * 0.1);
      light(ctx, cx, sea, Math.min(W, H) * 0.3, "#ffc27a", 0.42);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, sea + 1);
      ctx.clip();
      glare(ctx, cx, sunY, R * (3.4 + rise * 4), "#ffc98a", 0.5 + rise * 0.3);
      // light only ever adds: no rim to the disc once the sky is bright
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = a0 * (1 - flood);
      ctx.drawImage(disc, cx - R * 1.1, sunY - R * 1.1, R * 2.2, R * 2.2);
      ctx.globalAlpha = a0;
      ctx.globalCompositeOperation = "source-over";
      glare(ctx, cx, sunY, R * (1.9 + rise), "#fff4dc", 0.5 + rise * 0.3);
      ctx.restore();
      // its path on the water, broken into moving flakes
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sea, W, H - sea);
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      const path = 0.05 + seen * 0.35 + up * 0.5;
      for (const p of glints) {
        const y = sea + 3 + p.v * (H - sea);
        const f = Math.sin(t * (1.6 + p.s * 0.5) + p.f + p.v * 20);
        if (f < -0.2) continue;
        const wide = (R * 0.7 + p.v * R * (1.2 + up * 3.4)) * p.x;
        const len = (16 + p.v * 120) * p.w * (0.5 + up * 0.7);
        const thick = (3 + p.v * 15) * (0.6 + 0.4 * f);
        ctx.globalAlpha = a0 * clamp((f + 0.2) * path * (1 - Math.abs(p.x) * 0.6));
        ctx.drawImage(sprite("#ffd591"), cx + wide - len, y - thick, len * 2, thick * 2);
      }
      ctx.restore();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0, 0.25);
      k.foot(ctx, 0.66, 0.6);
      ctx.restore();
      // at last it is too bright to look at
      glare(ctx, cx, lerp(sunY, H * 0.45, 0.5), Math.hypot(W, H) * (0.6 + up * 0.5), "#ffe9c4", flood * 0.72);
      glare(ctx, cx, sunY, R * (2 + flood * 5), "#fffdf4", flood);
    },
  };
};

/* ---------- the first sight of the morning ---------- */
export const eyes: Open = (card, st, kit, hero, k) => {
  const { W, H } = st;
  const { cx, tall, warm } = k;
  const cy = H * (tall ? 0.45 : 0.44);
  const blur = ([[160, 32], [200, 16], [320, 8], [520, 4]] as const).map(([h, b]) => soften(hero.img, Math.round((h * W) / H), h, b));
  // Lids and lashes sit closer than an eye can focus, so they are worked out small and only ever seen soft.
  const [nw, nh] = tall ? [90, Math.round((90 * H) / W)] : [Math.round((90 * W) / H), 90];
  const u = W / nw;
  const [LW, LH] = [nw * 3, 40];
  const [, l] = canvas(LW, LH * 2, true);
  const r = rngFrom(81);
  l.lineCap = "round";
  for (const [n, y0, long] of [[30, 0, 1], [20, LH, 0.5]] as const) for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 + (r() - 0.5) * 0.9) / n) * LW;
    const lean = ((a / LW) * 2 - 1) * 26 + (r() - 0.5) * 9;
    const len = LH * long * (0.55 + r() * 0.42);
    for (const [w, o] of [[26, 0.07], [17, 0.09], [10, 0.1]] as const) { l.strokeStyle = `rgba(0,0,0,${o})`; l.lineWidth = w; l.beginPath(); l.moveTo(a, y0); l.quadraticCurveTo(a + lean * 0.1, y0 + len * 0.6, a + lean * 0.7, y0 + len); l.stroke(); }
  }
  const lash = l.getImageData(0, 0, LW, LH * 2).data;
  const veins = hills(nw, nh, 5 * (nw / 90), 82, 4);
  const [lids, v] = canvas(nw, nh);
  const im = v.createImageData(nw, nh);
  const glow = [1, 3, 5].map((n) => Number.parseInt(mix("#a85a2c", warm, 0.2).slice(n, n + 2), 16));
  const reach = W * (tall ? 1.02 : 0.86);
  const smooth = (q: number) => { const c = clamp(q); return c * c * (3 - 2 * c); };
  /** How far the lids are apart: a flutter, a blink, another, then open. */
  const gap = (o: number, t: number) => {
    const rest = 0.034 + 0.016 * Math.sin(t * 0.9) + 0.008 * Math.sin(t * 2.3);
    const a = lerp(rest, 0.27, ease(span(o, 0, 0.15)));
    const b = lerp(a, 0.008, ease(span(o, 0.19, 0.25)));
    const c = lerp(b, 0.5, ease(span(o, 0.28, 0.42)));
    const d = lerp(c, 0.16, ease(span(o, 0.45, 0.5)));
    return lerp(d, 1.75, ease(span(o, 0.52, 0.86)));
  };
  return {
    plate: { y: tall ? 0.77 : 0.82, max: Math.min(W * 0.84, 1000), on: "dark", scale: tall ? 1 : 0.8 },
    flood: () => 0,
    draw(ctx, open, t) {
      if (open >= 1) return;
      const g = gap(open, t);
      const a0 = ctx.globalAlpha;
      // the picture comes into focus by steps
      const sharp = span(open, 0.24, 0.84) * blur.length;
      const i = Math.min(blur.length - 1, Math.floor(sharp));
      const z = 1.05 - 0.05 * ease(span(open, 0, 0.86));
      const lay = (n: number, a: number) => { ctx.globalAlpha = a0 * a; ctx.drawImage(blur[n], cx - cx * z, H / 2 - (H / 2) * z, W * z, H * z); };
      if (sharp < blur.length) { if (i + 1 < blur.length) lay(i + 1, 1); lay(i, 1 - (sharp - i)); }
      ctx.globalAlpha = a0;
      // light is too much at first, and settles
      const dazzle = (1 - span(open, 0.5, 0.86)) * (0.16 + 0.34 * Math.sin(Math.PI * span(open, 0.02, 0.22)) + 0.3 * Math.sin(Math.PI * span(open, 0.27, 0.5)));
      light(ctx, cx, cy - H * 0.05, Math.hypot(W, H) * 0.42, mix(warm, "#ffcf8a", 0.5), dazzle);
      if (g < 1.7) {
        const soft = lerp(20, 95, clamp(g * 1.6)) / u;
        const [up, down] = [(g * H * 0.64) / u, (g * H * 0.5) / u];
        const mid = cy / u;
        const L = (lerp(92, 190, clamp(g * 3)) * (tall ? 1 : 0.9)) / u;
        const near = 1 - span(open, 0.5, 0.8);
        const pulse = 0.9 + 0.1 * Math.sin(t * 0.8);
        for (let x = 0; x < nw; x++) {
          const q = ((x + 0.5) * u - cx) / reach;
          const bow = 1 - q * q;
          const [top, foot] = [mid - up * bow, mid + down * bow * 0.96];
          const lx = Math.min(LW - 1, Math.floor(((x + 0.5) / nw) * LW));
          for (let y = 0; y < nh; y++) {
            const n = y * nw + x;
            const lid = Math.max(smooth((top - y) / soft + 0.5), smooth((y - foot) / soft + 0.5));
            // lashes: long ones hang from the upper lid, short ones stand on the lower
            let hair = 0;
            const [h1, h2] = [y - top + soft * 0.3, foot - y + soft * 0.3];
            if (h1 >= 0 && h1 < L) hair = lash[(Math.floor((h1 / L) * LH) * LW + lx) * 4 + 3] * (1 - h1 / L) * Math.min(1, (h1 * 4) / L);
            if (h2 >= 0 && h2 < L) hair = Math.max(hair, lash[((LH + Math.floor((h2 / L) * LH)) * LW + lx) * 4 + 3] * (1 - h2 / L) * Math.min(1, (h2 * 4) / L));
            const o = n * 4;
            // blood-warm light through the lid, strongest along the join
            const away = Math.min(Math.abs(y - top), Math.abs(y - foot), Math.abs(y - mid)) * u;
            const lit = (Math.exp(-((away / (H * 0.12)) ** 2)) * (0.6 + veins[n] * 0.6) * Math.max(0, 1 - q * q * 1.5) * 0.8 + veins[n] * 0.06) * pulse;
            im.data[o] = 9 + glow[0] * lit;
            im.data[o + 1] = 5 + glow[1] * lit ** 1.25;
            im.data[o + 2] = 6 + glow[2] * lit ** 1.5;
            const dark = (hair / 255) * 0.9 * near;
            if (lid < dark) { im.data[o] *= lid; im.data[o + 1] *= lid; im.data[o + 2] *= lid; }
            im.data[o + 3] = 255 * (lid + dark * (1 - lid));
          }
        }
        v.putImageData(im, 0, 0);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(lids, 0, 0, W, H);
        // a thread of morning along the join
        const thread = 1 - span(open, 0.02, 0.2);
        if (thread > 0) {
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          for (const [w, hh, c, a] of [[0.62, 120, "#ff9a48", 0.34], [0.46, 40, "#ffd590", 0.5], [0.3, 14, "#fff4d8", 0.6]] as const) { ctx.globalAlpha = a0 * a * thread * (0.85 + 0.15 * Math.sin(t * 1.3)); ctx.drawImage(sprite(c), cx - W * w, cy - hh, W * w * 2, hh * 2); }
          ctx.restore();
        }
        // light catches in the lashes
        light(ctx, cx, cy, W * 0.62, "#ffb066", 0.2 * (1 - span(open, 0.1, 0.5)));
      }
      ctx.save();
      ctx.globalAlpha *= 1 - span(open, 0, 0.2);
      k.foot(ctx, 0.6, 0.5);
      ctx.restore();
    },
  };
};
