/**
 * A photographer's studio for the opening scene. Everything casts a shadow that is crisp where
 * it touches and soft further out, metal reflects the real set, the floor is polished, and the
 * picture goes through a lens: depth of field, a little bloom, film tone and grain.
 * Draws straight to its own canvas. Frames depend only on what is added, never on the last one.
 */
import { rgb } from "../card";
import { TAU } from "./paint";
import { At, lathe, SHAPES, type M4, type Shape } from "./solid";

type Pic = HTMLCanvasElement | HTMLImageElement | null;
type V3 = [number, number, number];
export type Stuff = {
  pic?: Pic; color?: string; /** 0 mirror, 1 chalk */ rough?: number; metal?: number;
  /** repeats of the picture */ tile?: [number, number];
  /** grain of the surface, from the plaster picture */ grain?: number;
  /** thin enough for light to come through: balloons, petals */ thin?: number;
  /** curls a flat thing into a dish */ curl?: number;
  /** varnish over whatever is underneath */ coat?: number;
};
type Thing = {
  shape: string; m: M4; p: Stuff;
  /** how many arches it is behind */ world?: number; /** it is the arch itself, so that arch never cuts it */ frame?: boolean;
  /** a photograph far behind everything: already lit, and casts nothing */ photo?: boolean;
};
/** An opening onto the next world: where its foot is, and its size. */
export type Gate = [number, number, number, number];

/* ---------- shapes of its own ---------- */
/** A turned cylinder of real size with a rounded rim, so its edge catches the light. */
export const drum = (r: number, h: number, bevel: number): Shape => {
  const p: [number, number][] = [[r - 0.002, 0], [r, 0.002], [r, h * 0.5]];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * (TAU / 4); p.push([r - bevel + Math.cos(a) * bevel, h - bevel + Math.sin(a) * bevel]); }
  p.push([r - bevel * 1.5, h], [r * 0.5, h], [0, h]);
  return lathe(p, 72);
};
/** One profile carried sideways: the paper sweep behind a photographer's table. */
const sweep = (): Shape => {
  const line: [number, number, number, number][] = [[14, 0, 0, 1], [6, 0, 0, 1], [0, 0, 0, 1]];
  for (let i = 0; i <= 14; i++) { const a = (i / 14) * (TAU / 4); line.push([-4.2 - Math.sin(a) * 2.2, 2.2 - Math.cos(a) * 2.2, Math.sin(a), Math.cos(a)]); }
  line.push([-6.4, 16, 1, 0]);
  const v: number[] = [];
  const i: number[] = [];
  line.forEach(([z, y, nz, ny], k) => { for (const x of [-22, 22]) v.push(x, y, z, 0, ny, nz, x / 5, (y - z) / 5); if (k) { const b = k * 2; i.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
  return { v, i };
};
/** Half an Indian arch, foot to point, with its scallops. */
export const archLine = (w: number, foot: number, top: number, n = 90, scallop = 1): [number, number][] => {
  const right: [number, number][] = [[w, 0], [w, foot]];
  const lobes = 4;
  for (let i = 1; i <= n; i++) {
    const s = i / n;
    const a = s * (TAU / 4);
    const bump = Math.abs(Math.sin(s * lobes * Math.PI)) ** 0.7 * 0.075 * w * (1 - s * 0.35) * scallop;
    const tip = s > 0.8 ? ((s - 0.8) / 0.2) ** 2 * 0.16 * (top - foot) : 0;
    right.push([(w + bump) * Math.cos(a) ** 0.92, foot + (top - foot) * 0.84 * Math.sin(a) + bump * Math.sin(a) + tip]);
  }
  return [...right, ...right.slice(0, -1).reverse().map(([x, y]): [number, number] => [-x, y])];
};
/** A wall with an arch cut through it. */
const archway = (w: number, foot: number, top: number, deep: number): Shape => {
  const inner = archLine(w, foot, top);
  const v: number[] = [];
  const i: number[] = [];
  const n = inner.length;
  const c = 0.07;
  const normal = (k: number): [number, number] => { const a = inner[Math.max(0, k - 1)]; const b = inner[Math.min(n - 1, k + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  // the face, out to a plain rectangle; then a rounded lip; then the thickness
  const rows: ((p: [number, number], m: [number, number], k: number) => number[])[] = [
    ([x, y], _, k) => { if (k < 2 || k > n - 3) return [Math.sign(x) * 24, y, 0, 0, 0, 1]; const a = Math.atan2(y - foot, x); const far = 24 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)) * 1.1); return [Math.cos(a) * far, foot + Math.sin(a) * far, 0, 0, 0, 1]; },
    ([x, y], m) => [x - m[0] * c, y - m[1] * c, 0, 0, 0, 1],
    ([x, y], m) => [x - m[0] * c * 0.3, y - m[1] * c * 0.3, -c * 0.3, m[0] * 0.7, m[1] * 0.7, 0.7],
    ([x, y], m) => [x, y, -c, m[0], m[1], 0],
    ([x, y], m) => [x, y, -deep, m[0], m[1], 0],
  ];
  rows.forEach((row, r) => inner.forEach((p, k) => {
    const q = row(p, normal(k), k);
    v.push(...q, q[0] / 5 + (r > 3 ? 0.2 : 0), q[1] / 5);
    if (r && k) { const b = r * n + k; i.push(b - n - 1, b - n, b - 1, b - n, b, b - 1); }
  }));
  return { v, i };
};
const smooth = (pts: [number, number][], n: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let k = 0; k < pts.length - 1; k++) for (let s = 0; s < n; s++) {
    const t = s / n;
    const [a, b, c, d] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]];
    out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as [number, number]);
  }
  return [...out.map(([r, y]): [number, number] => [Math.max(0, r), y]), pts.at(-1)!];
};
const MADE: Record<string, () => Shape> = {
  sweep,
  ground: () => ({ v: [[-22, 16], [22, 16], [-22, 0], [22, 0]].flatMap(([x, z]) => [x, 0, z, 0, 1, 0, x / 5, -z / 5]), i: [0, 1, 2, 1, 3, 2] }),
  arch: () => archway(3.75, 2.5, 6.3, 0.7),
  card: SHAPES.card,
  leaf: SHAPES.sheet,
  box: SHAPES.box,
  ball: SHAPES.ball,
  band: SHAPES.band,
  tube: SHAPES.tube,
  balloon: () => lathe(smooth([[0.001, -1.27], [0.085, -1.26], [0.03, -1.17], [0.11, -1.08], [0.34, -0.86], [0.64, -0.5], [0.87, -0.06], [0.95, 0.34], [0.86, 0.72], [0.6, 1], [0.3, 1.13], [0, 1.17]], 6), 64),
  bell: () => lathe(smooth([[0.84, 0.02], [0.93, 0], [1, 0.02], [1.02, 0.07], [0.95, 0.15], [0.82, 0.3], [0.71, 0.55], [0.65, 0.85], [0.56, 1.08], [0.38, 1.23], [0.15, 1.3], [0.1, 1.35], [0.16, 1.42], [0.1, 1.5], [0, 1.52]], 5), 72),
};

/* ---------- shaders ---------- */
const VERT = `#version 300 es
in vec3 p; in vec3 n; in vec2 q; uniform mat4 m; uniform mat4 cam; uniform vec4 lens; uniform vec2 tile; uniform float curl; uniform float flat_;
out vec3 N; out vec3 P; out vec2 uv; out float D;
void main() {
  vec3 a = p; vec3 b = n; if (curl != 0.) { a.z += curl * (p.x * p.x * 1.4 + p.y * p.y); b = normalize(vec3(-2.8 * curl * p.x, -2. * curl * p.y, 1.)); }
  vec4 w = m * vec4(a, 1.); P = w.xyz; mat3 k = mat3(m);
  N = k[0] * b.x / dot(k[0], k[0]) + k[1] * b.y / dot(k[1], k[1]) + k[2] * b.z / dot(k[2], k[2]);
  vec4 e = cam * w; D = -e.z; uv = q * tile;
  gl_Position = flat_ > 0. ? vec4(e.xy * lens.xy, D / flat_ * 2. - 1., 1.) : vec4(e.x * lens.x + lens.z * D, e.y * lens.y, D - .2, D);
}`;
const DEPTH = `#version 300 es
precision highp float; in vec3 N; in vec3 P; in vec2 uv; in float D; uniform sampler2D pic; uniform float cut;
void main() { if (cut > .5 && texture(pic, uv).a < .5) discard; }`;
const FRAG = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 N; in vec3 P; in vec2 uv; in float D; out vec4 o;
uniform sampler2D pic, grain, sun, sky, floor_; uniform samplerCube room;
uniform mat4 sunM, skyM; uniform vec3 eye, col, lampDir, lampCol; uniform vec4 stuff; uniform vec4 more; uniform vec2 screen; uniform vec3 focus; uniform float pass, has, cut, wide, zero, mine, frame_; uniform vec4 gate[6]; uniform int gates; uniform sampler2D hole;
const float PI = 3.14159;
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 disc(int i, float n, float a) { float r = sqrt((float(i) + .5) / n), t = float(i) * 2.39996 + a; return r * vec2(cos(t), sin(t)); }
float shade(vec3 w, vec3 n, float a) {
  vec4 e = sunM * vec4(w + n * .03, 1.); vec2 u = e.xy / 15. + .5; float z = -e.z / 26.; float rim = max(abs(u.x - .5), abs(u.y - .5)); if (rim > .495) return 1.;
  float b = 0., c = 0.; for (int i = 0; i < 10; i++) { float d = texture(sun, u + disc(i, 10., a) * .03).r; if (d < z - .0012) { b += d; c++; } }
  if (c < .5) return 1.; float r = clamp((z - b / c) * 26. * .16, .018, .75) / 15.;
  float s = 0.; for (int i = 0; i < 30; i++) s += step(z - .0012 - r * .09, texture(sun, u + disc(i, 30., a) * r).r); return mix(s / 30., 1., smoothstep(.42, .495, rim));
}
// how much of the ceiling a point can see: the soft darkness under and between things
float open(vec3 w, vec3 n, float a) {
  float s = 0.; vec3 x = w + n * .06; for (int i = 0; i < 20; i++) { float k = i < 10 ? .16 : .75; vec4 e = skyM * vec4(x, 1.); vec2 q = disc(i < 10 ? i : i - 10, 10., a) * k; float d = texture(sky, (e.xy + q) / 15. + .5).r * 14.; float up = -e.z - d; s += up > .03 ? 1. - smoothstep(0., 3.2, up) * .75 : 0.; } return 1. - s / 20.;
}
bool through(vec4 g) { vec3 c = eye + (P - eye) * (g.z - eye.z) / (P.z - eye.z); vec2 u = (c.xy - g.xy) / g.w / 8. + vec2(.5, 0.); return u.x > 0. && u.x < 1. && u.y > 0. && u.y < .99 && texture(hole, u).r > .5; }
// what colour of light the film turns back into this colour
vec3 unfilm(vec3 y) { y = min(y, vec3(.93)); return (-.59 * y + .03 - sqrt(max(-1.0127 * y * y + 1.3702 * y + .0009, 0.))) / (2. * (2.43 * y - 2.51)) / .92; }
vec3 envAt(vec3 r, float rough) { return textureLod(room, r, rough * 6.5).rgb; }
void main() {
  for (int i = 0; i < gates; i++) { vec4 g = gate[i]; float k = float(i); if (eye.z <= g.z) continue; bool past = P.z < g.z;
    if (k < mine - .5) { if (!past || !through(g)) discard; } else if (k < mine + .5 && frame_ < .5 && past && through(g)) discard; }
  if (more.w > .5) { vec3 c = unfilm(texture(pic, 1. - abs(1. - mod(abs(uv), 2.))).rgb); if (pass > 1.5 && P.y < .004) discard; float b = clamp((D - focus.x) / D * focus.y, -1., 1.) * .62; o = pass > .5 && pass < 1.5 ? vec4(c, 1.) : vec4(c / (1. + c), b * .5 + .5); return; }
  vec4 t = vec4(1.); if (has > .5) t = texture(pic, uv); if (cut > .5 && t.a < .5) discard; if (pass > 1.5 && P.y < .004) discard;
  vec3 v = normalize(eye - P), n = normalize(N); bool back = dot(n, v) < 0.; if (back) n = -n;
  vec3 base = pow(col, vec3(2.2)) * t.rgb; float rough = stuff.x, metal = stuff.y, thin = stuff.z, coat = stuff.w; bool floorish = more.y > .5; float level = floorish ? smoothstep(.02, 0., P.y) : 0.;
  if (more.z > 0.) { o = vec4(base * more.z, 1.); return; }
  if (more.x > 0.) { vec3 g = abs(n); vec2 s = (g.y > g.x && g.y > g.z ? P.xz : g.x > g.z ? P.zy : P.xy) * .33; float h = texture(grain, s).g, hx = texture(grain, s + vec2(.004, 0.)).g, hy = texture(grain, s + vec2(0., .004)).g;
    vec3 tx = g.y > .6 ? vec3(1., 0., 0.) : vec3(1., 0., 0.), ty = g.y > .6 ? vec3(0., 0., 1.) : vec3(0., 1., 0.); n = normalize(n - (tx * (hx - h) + ty * (hy - h)) * more.x * 3.); base *= mix(1., .72 + h * .56, min(1., more.x)); rough = clamp(rough + (h - .5) * .16, .04, 1.); }
  if (floorish) rough = mix(.97, rough, level);
  float nv = max(dot(n, v), .02); float a = pass > .5 ? 0. : ign(gl_FragCoord.xy) * 6.2832; float nl = dot(n, lampDir);
  float s = nl > 0. ? shade(P, n, a) : 0.; float ao = pass > .5 ? 1. : open(P, n, a);
  // the key light is a pool, not a sun
  vec2 pool = vec2((P.x - .2) / wide, P.y - 1.7 - .25 * (P.z - zero)); float spot = .1 + .9 * exp(-dot(pool, pool) * .035);
  vec3 L = lampCol * spot; vec3 spec0 = mix(vec3(.04), base, metal);
  if (thin > 0.) { float edge = pow(1. - nv, 1.6); base = pow(base, vec3(mix(.86, 1.7, edge * thin))); }
  vec3 h = normalize(lampDir + v); float nh = max(dot(n, h), 0.), al = max(rough * rough, .012), al2 = al * al; float den = nh * nh * (al2 - 1.) + 1.;
  float gg = al2 / (PI * den * den) * .25 / mix(max(nl, .05) * nv, 1., .5 + rough * .3); vec3 fr = spec0 + (1. - spec0) * pow(1. - max(dot(h, v), 0.), 5.);
  vec3 lit = (base * (1. - metal) / PI + min(gg, 22.) * fr) * L * max(nl, 0.) * s;
  lit += base * L * thin * max(dot(-n, lampDir) * .5 + .5, 0.) * .13;
  vec3 irr = envAt(n, 1.05); float dimmer = mix(.3, 1., spot);
  lit += base * (1. - metal) * irr * ao * dimmer;
  vec3 r = reflect(-v, n); float kx = 1. - rough, ab = min(kx * kx, exp2(-9.28 * nv)) * kx + rough * -.0275 + .0425; vec2 bf; bf.x = clamp(1. - rough * .35 - ab, 0., 1.); bf.y = clamp(ab, 0., 1.);
  vec3 env = envAt(r, rough) * mix(ao, 1., metal * .55) * (floorish ? dimmer : 1.);
  if (level > 0. && pass < .5) { vec2 u = gl_FragCoord.xy / screen; vec3 m = vec3(0.); float w = 0.; for (int i = 0; i < 6; i++) { vec2 j = disc(i, 6., a) * vec2(.006, .012); vec4 x = textureLod(floor_, u + j, 2.); m += x.rgb / max(1. - x.rgb * .98, .02); w++; } env = mix(env, m / w, level); bf.y += .035 * level; }
  env *= mix(1., smoothstep(1., .6, rough), step(.5, rough) * (1. - metal));
  lit += env * (spec0 * bf.x + bf.y);
  // a lamp hidden behind the arch
  if (floorish && more.y < 1.5 && P.z < -4.2) { vec2 g = vec2(P.x, P.y - 2.9); lit += base * vec3(1.5, .95, .62) * exp(-dot(g, g) * .11) * 1.5; }
  if (coat > 0.) lit += envAt(r, .06) * (.03 + .5 * pow(1. - nv, 5.)) * coat * ao + lampCol * spot * s * pow(nh, 900.) * coat * 2.5;
  if (pass > .5 && pass < 1.5) { o = vec4(lit, 1.); return; }
  float coc = clamp((D - focus.x) / D * focus.y, -1., 1.); if (D > focus.x) coc *= .62;
  o = vec4(lit / (1. + lit), coc * .5 + .5);
}`;
const QUAD = `#version 300 es
out vec2 u; void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); u = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const LENS = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D shot; uniform vec2 size; uniform float seed;
vec3 un(vec3 c) { return c / max(1. - c, .012); }
vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() {
  float most = .009, asp = size.x / size.y; vec4 c = texture(shot, u); float own = abs(c.a * 2. - 1.); vec3 sum = un(c.rgb); float w = 1.;
  for (int i = 1; i < 30; i++) { float r = sqrt(float(i) / 30.) * most, a = float(i) * 2.39996; vec4 s = textureLod(shot, u + vec2(cos(a) / asp, sin(a)) * r, .5); float k = abs(s.a * 2. - 1.); if (s.a > c.a) k = min(k, own * 1.5); float q = smoothstep(r - .0012, r + .0008, k * most); sum += un(s.rgb) * q; w += q; }
  vec3 x = sum / w; vec3 glow = vec3(0.); for (int l = 4; l < 8; l++) for (int i = 0; i < 4; i++) { vec2 j = vec2(i & 1, i >> 1) - .5; glow += max(un(textureLod(shot, u + j * exp2(float(l)) / size, float(l)).rgb) - .9, 0.); } x += glow * .012;
  vec2 e = u - .5; x *= 1. - dot(e, e) * .55; x = film(x * .92); x = pow(x, vec3(.4545));
  x += (fract(sin(dot(gl_FragCoord.xy + seed, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .018; o = vec4(x, 1.);
}`;

type Prog = { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null };
export type Shot = { from: V3; to: V3; shift: number; /** distance that is sharp */ focus: number; aperture: number; lamp: V3; wide: number; seed: number;
  /** tilt of the camera, and how long its lens is */ roll?: number; zoom?: number;
  gates?: Gate[]; /** how far apart they are */ step?: number; /** where along the way the light falls */ along?: number;
  /** when this changes, so does what metal reflects */ key?: string;
};

export class Studio {
  private gl: WebGL2RenderingContext;
  private main: Prog; private depth: Prog; private lens: Prog;
  private shapes = new Map<string, { vao: WebGLVertexArrayObject; n: number; bufs: WebGLBuffer[] }>();
  private pics = new Map<object, WebGLTexture>();
  private blank: WebGLTexture;
  private sun; private sky; private room: WebGLTexture; private roomFbo: WebGLFramebuffer; private deep: boolean;
  private size = [0, 0];
  private ms: WebGLFramebuffer | null = null; private shot: { f: WebGLFramebuffer; t: WebGLTexture } | null = null; private mirror: { f: WebGLFramebuffer; t: WebGLTexture } | null = null; private trash: (() => void)[] = [];
  private ready: string | null = null;
  private hole: WebGLTexture;
  private made: Record<string, () => Shape>;

  static on(el: HTMLCanvasElement, grain: Pic, extra: Record<string, () => Shape>, hole: Pic = null): Studio | null {
    const gl = el.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
    if (!gl) return null;
    // drawn by the processor instead of a graphics chip: far too slow for this
    const who = gl.getExtension("WEBGL_debug_renderer_info");
    if (who && /swiftshader|llvmpipe|software|basic render/i.test(String(gl.getParameter(who.UNMASKED_RENDERER_WEBGL)))) return null;
    try { return new Studio(gl, grain, extra, hole); } catch (e) { console.warn(e); return null; }
  }
  private constructor(gl: WebGL2RenderingContext, private grain: Pic, extra: Record<string, () => Shape>, hole: Pic) {
    this.gl = gl;
    this.made = { ...MADE, ...extra };
    this.deep = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    this.main = this.prog(VERT, FRAG);
    this.depth = this.prog(VERT, DEPTH);
    this.lens = this.prog(QUAD, LENS);
    this.blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
    this.hole = this.pic(hole);
    this.sun = this.map(2048);
    this.sky = this.map(512);
    this.room = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.room);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 9, this.deep ? gl.RGBA16F : gl.RGBA8, 256, 256);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    this.roomFbo = gl.createFramebuffer();
    const z = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.roomFbo);
    gl.bindRenderbuffer(gl.RENDERBUFFER, z);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, 256, 256);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z);
    gl.enable(gl.DEPTH_TEST);
  }
  private prog(vs: string, fs: string): Prog {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    }
    ["p", "n", "q"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    const had = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n) => { if (!had.has(n)) had.set(n, gl.getUniformLocation(p, n)); return had.get(n)!; } };
  }
  /** A picture of distances, as a light sees them. */
  private map(size: number) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
    gl.drawBuffers([gl.NONE]);
    return { t, f, size };
  }
  private fit(w: number, h: number) {
    if (this.size[0] === w && this.size[1] === h) return;
    this.size = [w, h];
    const { gl } = this;
    this.trash.splice(0).forEach((f) => f());
    const kind = this.deep ? gl.RGBA16F : gl.RGBA8;
    const target = (w: number, h: number, depth: boolean) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1 + Math.floor(Math.log2(Math.max(w, h))), kind, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      const z = depth ? gl.createRenderbuffer() : null;
      if (z) { gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); }
      this.trash.push(() => { gl.deleteTexture(t); gl.deleteFramebuffer(f); if (z) gl.deleteRenderbuffer(z); });
      return { f, t };
    };
    this.shot = target(w, h, false);
    this.mirror = target(Math.max(8, w >> 1), Math.max(8, h >> 1), true);
    const ms = (this.ms = gl.createFramebuffer());
    const [c, z] = [gl.createRenderbuffer(), gl.createRenderbuffer()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    for (const [b, k, at] of [[c, kind, gl.COLOR_ATTACHMENT0], [z, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, b);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, k, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, b);
    }
    this.trash.push(() => { gl.deleteFramebuffer(ms); gl.deleteRenderbuffer(c); gl.deleteRenderbuffer(z); });
  }
  /** Another shape it can draw. Only the last dozen given this way are kept. */
  add(name: string, shape: () => Shape) {
    this.made[name] = shape;
    this.guests.push(name);
    if (this.guests.length < 13) return;
    const old = this.guests.shift()!;
    delete this.made[old];
    const s = this.shapes.get(old);
    if (s) { s.bufs.forEach((b) => this.gl.deleteBuffer(b)); this.gl.deleteVertexArray(s.vao); this.shapes.delete(old); }
  }
  private guests: string[] = [];
  private shape(name: string) {
    let s = this.shapes.get(name);
    if (s) return s;
    const { gl } = this;
    const bufs = [gl.createBuffer(), gl.createBuffer()];
    const d = this.made[name]();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[0]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d.v), gl.STATIC_DRAW);
    [3, 3, 2].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, [0, 12, 24][i]); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs[1]);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d.i), gl.STATIC_DRAW);
    s = { vao, n: d.i.length, bufs };
    this.shapes.set(name, s);
    return s;
  }
  private pic(im: Pic | undefined) {
    if (!im) return this.blank;
    let t = this.pics.get(im);
    if (t) { this.pics.delete(im); this.pics.set(im, t); return t; }
    const { gl } = this;
    // the one not used for longest makes room
    if (this.pics.size > 40) { const [old, tex] = this.pics.entries().next().value!; gl.deleteTexture(tex); this.pics.delete(old); }
    t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const any = gl.getExtension("EXT_texture_filter_anisotropic");
    if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    this.pics.set(im, t);
    return t;
  }
  private step = 0;
  private put(g: Prog, things: Thing[], full: boolean) {
    const { gl } = this;
    for (const { shape, m, p, world = 0, frame, photo } of things) {
      if (!full && (photo || shape === "sweep" || shape === "ground")) continue;
      const s = this.shape(shape);
      const tex = this.pic(p.pic);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.bindVertexArray(s.vao);
      gl.uniformMatrix4fv(g.u("m"), false, m);
      gl.uniform2f(g.u("tile"), ...(p.tile ?? [1, 1]));
      gl.uniform1f(g.u("curl"), p.curl ?? 0);
      gl.uniform1f(g.u("cut"), shape === "leaf" ? 1 : 0);
      if (full) {
        const c = rgb(p.color ?? "#ffffff");
        gl.uniform3f(g.u("col"), c[0] / 255, c[1] / 255, c[2] / 255);
        gl.uniform4f(g.u("stuff"), p.rough ?? 0.6, p.metal ?? 0, p.thin ?? 0, p.coat ?? 0);
        gl.uniform4f(g.u("more"), p.grain ?? 0, shape === "sweep" ? 1 : shape === "ground" ? 2 : 0, 0, photo ? 1 : 0);
        gl.uniform1f(g.u("mine"), world);
        gl.uniform1f(g.u("frame_"), frame ? 1 : 0);
        gl.uniform1f(g.u("zero"), -world * this.step);
        gl.uniform1f(g.u("has"), p.pic ? 1 : 0);
      }
      gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0);
    }
  }
  draw(w: number, h: number, things: Thing[], s: Shot) {
    const { gl } = this;
    if (gl.isContextLost()) return;
    this.fit(w, h);
    const look = (from: V3, to: V3) => { const f = to.map((x, i) => x - from[i]); return new At().z(s.roll ?? 0).x(-Math.atan2(f[1], Math.hypot(f[0], f[2]))).y(Math.atan2(f[0], -f[2])).to(-from[0], -from[1], -from[2]); };
    const mid = s.along ?? 0;
    this.step = s.step ?? 0;
    const ll = Math.hypot(...s.lamp);
    const dir = s.lamp.map((x) => x / ll) as V3;
    const light = (from: V3, to: V3) => { const f = to.map((x, i) => x - from[i]); return new At().x(-Math.atan2(f[1], Math.hypot(f[0], f[2]))).y(Math.atan2(f[0], -f[2])).to(-from[0], -from[1], -from[2]); };
    const sunM = light([dir[0] * 13, 1.6 + dir[1] * 13, mid - 0.8 + dir[2] * 13], [0, 1.6, mid - 0.8]).m;
    const skyM = light([0, 9, mid - 0.9], [0, 0, mid - 0.9001]).m;
    gl.useProgram(this.depth.p);
    gl.uniform1i(this.depth.u("pic"), 0);
    for (const [map, m, far] of [[this.sun, sunM, 26], [this.sky, skyM, 14]] as const) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, map.f);
      gl.viewport(0, 0, map.size, map.size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(this.depth.u("cam"), false, m);
      gl.uniform4f(this.depth.u("lens"), 2 / 15, 2 / 15, 0, 0);
      gl.uniform1f(this.depth.u("flat_"), far);
      this.put(this.depth, things, false);
    }
    const g = this.main;
    gl.useProgram(g.p);
    const grain = this.pic(this.grain);
    ["pic", "grain", "sun", "sky", "floor_", "room", "hole"].forEach((n, i) => gl.uniform1i(g.u(n), i));
    [null, grain, this.sun.t, this.sky.t, this.blank, null, this.hole].forEach((t, i) => { if (t) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); } });
    gl.uniformMatrix4fv(g.u("sunM"), false, sunM);
    gl.uniformMatrix4fv(g.u("skyM"), false, skyM);
    gl.uniform3f(g.u("lampDir"), ...dir);
    gl.uniform3f(g.u("lampCol"), 5.4, 4.75, 4.05);
    gl.uniform1f(g.u("flat_"), 0);
    gl.uniform1f(g.u("wide"), s.wide);
    gl.uniform3f(g.u("focus"), s.focus, s.aperture, 0);
    const gates = s.gates ?? [];
    gl.uniform1i(g.u("gates"), gates.length);
    if (gates.length) gl.uniform4fv(g.u("gate"), gates.flat());
    if (this.ready !== (s.key ?? "")) { this.ready = s.key ?? ""; this.shootRoom(g, things); }
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.room);
    // the set seen in the polished floor
    const cam = look(s.from, s.to);
    const lens = [w > h ? (2 * h) / w : 2, w > h ? 2 : (2 * w) / h].map((x) => x * (s.zoom ?? 1)).concat(s.shift, 0) as [number, number, number, number];
    gl.uniform4f(g.u("lens"), ...lens);
    gl.uniform2f(g.u("screen"), w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mirror!.f);
    gl.viewport(0, 0, Math.max(8, w >> 1), Math.max(8, h >> 1));
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(g.u("pass"), 2);
    gl.uniform3f(g.u("eye"), s.from[0], -s.from[1], s.from[2]);
    gl.uniformMatrix4fv(g.u("cam"), false, cam.size(1, -1, 1).m);
    // only where there is a polished floor to see it in
    if (things.some((x) => x.shape === "sweep" || x.shape === "ground")) this.put(g, things, true);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.mirror!.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    // the shot itself
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(g.u("pass"), 0);
    gl.uniform3f(g.u("eye"), ...s.from);
    gl.uniformMatrix4fv(g.u("cam"), false, cam.m);
    this.put(g, things, true);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.shot!.f);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.shot!.t);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(this.lens.p);
    gl.uniform1i(this.lens.u("shot"), 0);
    gl.uniform2f(this.lens.u("size"), w, h);
    gl.uniform1f(this.lens.u("seed"), s.seed);
    gl.disable(gl.DEPTH_TEST);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.DEPTH_TEST);
  }
  /** What shiny things reflect: the set itself, photographed all round from the middle, with the studio's lights. Twice, so light also bounces. */
  private shootRoom(g: Prog, things: Thing[]) {
    const { gl } = this;
    const c: V3 = [0, 1.1, 2.6];
    const faces: [V3, V3][] = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
    const lights: [At, V3, number][] = [
      [new At().to(-5.5, 5.6, 5.5).y(2.36).x(0.5).size(3.6, 3.6, 1), [1, 0.93, 0.84], 11],
      [new At().to(6.5, 3.2, 4.5).y(-2.2).size(0.9, 5.5, 1), [1, 0.95, 0.9], 7],
      [new At().to(0, 8.5, 0).x(TAU / 4).size(7, 4, 1), [1, 0.95, 0.92], 2.6],
      [new At().to(0, 3, 11).size(16, 8, 1), [1, 0.9, 0.84], 1.05],
    ];
    gl.uniform1f(g.u("pass"), 1);
    gl.uniform3f(g.u("eye"), ...c);
    gl.uniform4f(g.u("lens"), 1, 1, 0, 0);
    gl.viewport(0, 0, 256, 256);
    const spare = gl.createTexture();
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, spare);
    gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 9, this.deep ? gl.RGBA16F : gl.RGBA8, 256, 256);
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.roomFbo);
    for (const [into, seen] of [[spare, this.room], [this.room, spare]]) {
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, seen);
      faces.forEach(([f, u], i) => {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, into, 0);
        gl.clearColor(0.05, 0.015, 0.03, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
        const d = (a: number[]) => -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]);
        gl.uniformMatrix4fv(g.u("cam"), false, [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]);
        this.put(g, things, true);
        const s = this.shape("card");
        gl.bindVertexArray(s.vao);
        gl.uniform1f(g.u("has"), 0);
        gl.uniform1f(g.u("cut"), 0);
        for (const [m, col, power] of lights) {
          gl.uniformMatrix4fv(g.u("m"), false, m.m);
          gl.uniform3f(g.u("col"), ...col);
          gl.uniform4f(g.u("more"), 0, 0, power, 0);
          gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0);
        }
      });
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, into);
      gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
    }
    gl.deleteTexture(spare);
  }
}
export type { Thing };
