import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as connect } from "@/app/api/auth/connect/route";
import { GET as callback } from "@/app/api/auth/google/callback/route";
import { GET as google } from "@/app/api/auth/google/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { DELETE as remove, PUT as change } from "@/app/api/cards/[id]/route";
import { GET as replies } from "@/app/api/cards/[id]/rsvp/route";
import { POST as publish } from "@/app/api/cards/route";
import { GET as mine, POST as claim } from "@/app/api/me/cards/route";
import { safeNext } from "@/lib/server/accounts";
import { TEMPLATES } from "@/lib/templates";

const SITE = "http://localhost:3000";
let dir = "", visitor = 0;
beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), "nyota-"));
  vi.stubEnv("DATA_DIR", dir);
  for (const k of ["UPSTASH_REDIS_REST_URL", "KV_REST_API_URL", "NEXT_PUBLIC_SITE_URL", "VERCEL"]) vi.stubEnv(k, "");
  vi.stubEnv("GOOGLE_CLIENT_ID", "the-client");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "the-secret");
});
afterAll(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); rmSync(dir, { recursive: true, force: true }); });

/** A browser: it keeps its cookies. */
function browser() {
  const jar = new Map<string, string>(), ip = `10.0.0.${++visitor}`;
  const req = (url: string, body?: object, headers: Record<string, string> = {}, method = body ? "POST" : "GET") =>
    new Request(SITE + url, { method, headers: { host: "localhost:3000", "x-forwarded-for": ip, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...headers }, body: body && JSON.stringify(body) });
  const keep = (res: Response) => {
    for (const c of res.headers.getSetCookie()) {
      const [, k, v] = c.match(/^([^=]+)=([^;]*)/)!;
      if (/Max-Age=0/.test(c)) jar.delete(k); else jar.set(k, v);
    }
    return res;
  };
  const who = async () => (await (await me(req("/api/auth/me"))).json()).user;
  const viaGoogle = async (claims: object, tamper = false) => {
    const out = keep(await google(req("/api/auth/google?next=/studio?card=abc")));
    const to = new URL(out.headers.get("location")!);
    vi.stubGlobal("fetch", vi.fn(async (_: string, o: { body: URLSearchParams }) => {
      expect(Object.fromEntries(o.body)).toMatchObject({ code: "abc", client_secret: "the-secret", redirect_uri: `${SITE}/api/auth/google/callback` });
      const c = { iss: "https://accounts.google.com", aud: "the-client", exp: Date.now() / 1000 + 60, nonce: to.searchParams.get("nonce"), email_verified: true, ...claims };
      return Response.json({ id_token: `h.${Buffer.from(JSON.stringify(c)).toString("base64url")}.s` });
    }));
    return keep(await callback(req(`/api/auth/google/callback?code=abc&state=${tamper ? "other" : to.searchParams.get("state")}`))).headers.get("location")!.replace(SITE, "");
  };
  return { jar, req, keep, who, viaGoogle };
}
const asha = { name: "Asha", email: "Asha@Example.com ", password: "marigold-77" };
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });

describe("accounts", () => {
  it("signs up, logs out and logs in again", async () => {
    const b = browser();
    const res = b.keep(await signup(b.req("/api/auth/signup", asha)));
    expect(res.status).toBe(201);
    expect(res.headers.get("set-cookie")).toMatch(/HttpOnly; SameSite=Lax/);
    expect(await b.who()).toEqual({ name: "Asha", email: "asha@example.com" });
    const old = new Map(b.jar);
    b.keep(await logout(b.req("/api/auth/logout", {})));
    expect(await b.who()).toBeNull();
    for (const [k, v] of old) b.jar.set(k, v);
    expect(await b.who(), "an old cookie is dead after logging out").toBeNull();
    b.jar.clear();
    expect((await login(b.req("/api/auth/login", { ...asha, password: "wrong-one" }))).status).toBe(401);
    expect((await login(b.req("/api/auth/login", { email: "no@one.in", password: "wrong-one" }))).status).toBe(401);
    expect(b.keep(await login(b.req("/api/auth/login", asha))).status).toBe(200);
    expect(await b.who()).toBeTruthy();
  });
  it("never writes a password or a session down", () => {
    const all = readdirSync(dir).map((f) => readFileSync(path.join(dir, f), "utf8") + f).join();
    expect(all).not.toContain(asha.password);
    expect(all).toContain("session_");
  });
  it("turns away bad details, second accounts and other sites", async () => {
    const b = browser(), go = async (x: object, h = {}) => (await signup(b.req("/api/auth/signup", { ...asha, ...x }, h))).status;
    expect(await go({})).toBe(409);
    expect(await go({ email: "nope" })).toBe(400);
    expect(await go({ email: "a@b.in", password: "short" })).toBe(400);
    expect(await go({ email: "a@b.in", name: " " })).toBe(400);
    expect(await go({ email: "a@b.in" }, { origin: "https://evil.example" })).toBe(403);
    const two = await Promise.all([0, 1].map(() => signup(b.req("/api/auth/signup", { ...asha, email: "same@time.in" }))));
    expect(two.map((r) => r.status).sort()).toEqual([201, 409]);
  });
  it("slows down guessing, even from many places", async () => {
    let last = 0;
    for (let i = 0; i < 32; i++) { const b = browser(); last = (await login(b.req("/api/auth/login", { email: "target@x.in", password: "guess-guess" }))).status; }
    expect(last).toBe(429);
  });
  it("only ever goes on to a page of this site", () => {
    for (const bad of ["https://evil.in", "//evil.in", "/\\evil.in", "/\t/evil.in", "/..//evil.in", "javascript:1", undefined, 4]) expect(new URL(safeNext(bad), SITE).origin, String(bad)).toBe(SITE);
    expect(safeNext("/studio?card=x")).toBe("/studio?card=x");
    expect(safeNext("/..//evil.in")).toBe("/my");
  });
});

describe("log in with Google", () => {
  it("makes an account the first time and finds it the next", async () => {
    const g = { sub: "1", email: "Ravi@gmail.com", given_name: "Ravi" }, a = browser(), b = browser();
    expect(await a.viaGoogle(g)).toBe("/studio?card=abc");
    expect(await a.who()).toEqual({ name: "Ravi", email: "ravi@gmail.com" });
    await b.viaGoogle({ ...g, email: "renamed@gmail.com" });
    expect((await b.who()).email).toBe("ravi@gmail.com");
    expect((await login(b.req("/api/auth/login", { email: "ravi@gmail.com", password: "anything-at-all" }))).status).toBe(401);
  });
  it("refuses answers that aren't for this visitor or this site", async () => {
    const g = { sub: "9", email: "x@gmail.com" };
    for (const bad of [{ aud: "another" }, { iss: "https://evil" }, { exp: 1 }, { nonce: "old" }, { email_verified: false }]) {
      const b = browser();
      expect(await b.viaGoogle({ ...g, ...bad }), JSON.stringify(bad)).toBe("/login?error=google");
      expect(await b.who()).toBeNull();
    }
    expect(await browser().viaGoogle(g, true)).toBe("/login?error=google");
  });
  it("asks for the password before joining an existing account", async () => {
    const g = { sub: "2", email: "asha@example.com" }, b = browser();
    expect(await b.viaGoogle(g)).toBe("/login?connect=1");
    expect(await b.who()).toBeNull();
    expect((await connect(b.req("/api/auth/connect", { password: "not-this-1" }))).status).toBe(401);
    expect((await b.keep(await connect(b.req("/api/auth/connect", { password: asha.password }))).json()).next).toBe("/studio?card=abc");
    expect((await b.who()).name).toBe("Asha");
    expect((await login(b.req("/api/auth/login", asha))).status).toBe(200);
    const c = browser();
    await c.viaGoogle(g);
    expect((await c.who()).name).toBe("Asha");
    expect((await connect(browser().req("/api/auth/connect", { forgot: true }))).status).toBe(410);
  });
  it("lets the email's real owner take over, ending the old password and sessions", async () => {
    const squat = browser(), b = browser(), d = { name: "Someone", email: "real@gmail.com", password: "planted-pass" };
    squat.keep(await signup(squat.req("/api/auth/signup", d)));
    expect(await squat.who()).toBeTruthy();
    await b.viaGoogle({ sub: "3", email: "real@gmail.com" });
    b.keep(await connect(b.req("/api/auth/connect", { forgot: true })));
    expect(await b.who()).toBeTruthy();
    expect(await squat.who()).toBeNull();
    expect((await login(squat.req("/api/auth/login", d))).status).toBe(401);
  });
  it("is off without its keys", async () => {
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    expect((await google(browser().req("/api/auth/google"))).headers.get("location")).toBe(`${SITE}/login?error=google-off`);
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "the-secret");
  });
});

describe("an account's cards", () => {
  const card = TEMPLATES[0].card;
  it("keeps cards made before and after logging in, for their maker alone", async () => {
    const a = browser(), b = browser();
    const before = await (await publish(a.req("/api/cards", { card }))).json();
    a.keep(await signup(a.req("/api/auth/signup", { ...asha, email: "maker@x.in" })));
    b.keep(await signup(b.req("/api/auth/signup", { ...asha, email: "other@x.in" })));
    expect((await (await claim(b.req("/api/me/cards", { cards: [{ id: before.id, key: "guessed" }] }))).json()).cards).toEqual([]);
    expect((await (await claim(a.req("/api/me/cards", { cards: [before] }))).json()).cards).toHaveLength(1);
    expect((await (await claim(b.req("/api/me/cards", { cards: [before] }))).json()).cards).toEqual([]);
    const after = await (await publish(a.req("/api/cards", { card }))).json();
    const list = (await (await mine(a.req("/api/me/cards"))).json()).cards;
    expect(list.map((c: { id: string }) => c.id).sort()).toEqual([before.id, after.id].sort());
    expect(JSON.stringify(list)).not.toMatch(/owner|"key"/);
    // no key needed when logged in; nothing for anyone else
    const url = `/api/cards/${after.id}`;
    for (const [x, want] of [[a, 200], [b, 403], [browser(), 403]] as const) {
      expect((await replies(x.req(`${url}/rsvp`), ctx(after.id))).status).toBe(want);
      expect((await change(x.req(url, { card }, {}, "PUT"), ctx(after.id))).status).toBe(want);
    }
    expect((await remove(b.req(url, undefined, {}, "DELETE"), ctx(after.id))).status).toBe(403);
    expect((await remove(a.req(url, undefined, {}, "DELETE"), ctx(after.id))).status).toBe(200);
    expect((await (await mine(a.req("/api/me/cards"))).json()).cards).toHaveLength(1);
    expect((await mine(browser().req("/api/me/cards"))).status).toBe(401);
  });
});
