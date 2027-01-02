/**
 * Finds the part of a song people wait for. A main line is usually the loudest stretch
 * that comes round again with the same harmony, and it arrives with a lift in volume.
 */
const HOP = 0.5;
const SIZE = 4096;

/** Real FFT magnitudes by the plain radix-2 method; fast enough for a few hundred windows. */
function spectrum(x: Float32Array): Float32Array {
  const n = x.length;
  const re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++) {
    re[j] = x[i] * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
    let m = n >> 1;
    while (m >= 1 && j & m) { j ^= m; m >>= 1; }
    j |= m;
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    for (let k = 0; k < half; k++) {
      const c = Math.cos((-2 * Math.PI * k) / len), s = Math.sin((-2 * Math.PI * k) / len);
      for (let i = k; i < n; i += len) {
        const j = i + half;
        const a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c;
        re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b;
      }
    }
  }
  return re.subarray(0, n / 2).map((v, i) => Math.hypot(v, im[i]));
}

/** Loudness in even slices, 0 to 1, for drawing the song and for landing on a beat. */
export function loudness(x: Float32Array, slices: number): number[] {
  const step = x.length / slices;
  const out = Array.from({ length: slices }, (_, i) => {
    let s = 0;
    const a = Math.floor(i * step), b = Math.max(a + 1, Math.floor((i + 1) * step));
    for (let k = a; k < b; k++) s += x[k] * x[k];
    return Math.sqrt(s / (b - a));
  });
  const top = Math.max(...out, 1e-6);
  return out.map((v) => v / top);
}

/** Seconds into the song where its main part begins. `x` is one channel. */
export function bestPart(x: Float32Array, rate: number): number {
  const total = x.length / rate;
  if (total < 24) return 0;
  const by = Math.max(1, Math.round(rate / 11025)), low = rate / by;
  const small = new Float32Array(Math.floor(x.length / by));
  for (let i = 0; i < small.length; i++) { let s = 0; for (let k = 0; k < by; k++) s += x[i * by + k]; small[i] = s / by; }
  const frames = Math.floor((small.length - SIZE) / (HOP * low));
  const notes: Float32Array[] = [], loud: number[] = [];
  for (let f = 0; f < frames; f++) {
    const w = small.slice(Math.floor(f * HOP * low), Math.floor(f * HOP * low) + SIZE);
    const mag = spectrum(w), c = new Float32Array(12);
    for (let b = Math.ceil((80 * SIZE) / low); b < (2000 * SIZE) / low; b++) c[((Math.round(12 * Math.log2((b * low) / SIZE / 440)) % 12) + 12) % 12] += mag[b];
    const mean = c.reduce((a, v) => a + v, 0) / 12;
    let size = 0;
    for (let i = 0; i < 12; i++) { c[i] -= mean; size += c[i] ** 2; }
    size = Math.sqrt(size) || 1;
    notes.push(c.map((v) => v / size));
    loud.push(Math.sqrt(w.reduce((a, v) => a + v * v, 0) / SIZE));
  }
  const span = Math.round(14 / HOP), gap = Math.round(20 / HOP), lift = Math.round(4 / HOP);
  const sum = [0];
  for (const v of loud) sum.push(sum[sum.length - 1] + v);
  const mean = (a: number, b: number) => (sum[b] - sum[a]) / Math.max(1, b - a);
  const last = frames - span;
  const again = new Float32Array(Math.max(1, last + 1));
  for (let lag = gap; lag < frames - span; lag++) {
    let run = 0;
    for (let i = 0; i + lag < frames; i++) {
      const dot = (k: number) => { const a = notes[k], b = notes[k + lag]; let s = 0; for (let j = 0; j < 12; j++) s += a[j] * b[j]; return s; };
      run += dot(i);
      if (i >= span) run -= dot(i - span);
      const at = i - span + 1;
      if (at < 0) continue;
      const v = run / span;
      if (v > again[at]) again[at] = v;
      if (at + lag <= last && v > again[at + lag]) again[at + lag] = v;
    }
  }
  const whole = mean(0, frames) || 1;
  let best = 0, top = -Infinity;
  for (let i = Math.round(4 / HOP); i <= last; i++) {
    const rise = mean(i, i + lift) - mean(Math.max(0, i - lift), i);
    // the first time round is the one people know, so later ones have to be clearly better
    const v = 1.1 * (mean(i, i + span) / whole) + 0.9 * again[i] + 0.9 * (rise / whole) - 0.25 * (i / frames);
    if (v > top) { top = v; best = i; }
  }
  // land on the strongest attack close by
  const fine = Math.round(rate * 0.05), from = Math.max(1, Math.floor((best * HOP - 0.7) / 0.05)), to = Math.floor((best * HOP + 0.9) / 0.05);
  const power = (k: number) => { let s = 0; for (let i = k * fine; i < (k + 1) * fine && i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / fine); };
  let hit = best * HOP, jump = 0;
  for (let k = from; k <= to; k++) { const d = power(k) - power(k - 1); if (d > jump) { jump = d; hit = k * 0.05; } }
  return Math.max(0, hit);
}
