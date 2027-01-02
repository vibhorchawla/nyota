import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { DELETE as remove, GET as look, PUT as change } from "@/app/api/cards/[id]/route";
import { POST as publish } from "@/app/api/cards/route";
import { POST as confirm } from "@/app/api/pay/confirm/route";
import { POST as order } from "@/app/api/pay/order/route";
import { GET as plan } from "@/app/api/pay/route";
import { charging } from "@/lib/server/pay";
import { TEMPLATES } from "@/lib/templates";

const SITE = "http://localhost:3000", card = TEMPLATES[0].card;
let dir = "", n = 0;
beforeAll(() => {
  dir = mkdtempSync(path.join(tmpdir(), "nyota-"));
  vi.stubEnv("DATA_DIR", dir);
  for (const k of ["UPSTASH_REDIS_REST_URL", "KV_REST_API_URL", "NEXT_PUBLIC_SITE_URL", "VERCEL", "VERCEL_ENV"]) vi.stubEnv(k, "");
});
beforeEach(() => { vi.stubEnv("RAZORPAY_KEY_ID", "rzp_test_abc"); vi.stubEnv("RAZORPAY_KEY_SECRET", "hush"); vi.stubEnv("VERCEL_ENV", ""); });
afterAll(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); rmSync(dir, { recursive: true, force: true }); });

/** A stand-in for Razorpay that remembers orders and what was paid on them. */
function bank() {
  const orders = new Map<string, { amount: number; items: { id: string; order_id: string; amount: number; currency: string; status: string }[] }>();
  const calls: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (url: string, o: RequestInit) => {
    const at = url.replace("https://api.razorpay.com/v1", ""), b = o.body ? JSON.parse(String(o.body)) : {};
    calls.push(`${o.method} ${at}`);
    expect((o.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from("rzp_test_abc:hush").toString("base64")}`);
    if (at === "/orders") { const id = `order_${++n}`; orders.set(id, { amount: b.amount, items: [] }); return Response.json({ id, amount: b.amount }); }
    const got = at.match(/^\/orders\/(\w+)\/payments$/);
    if (got) return Response.json({ items: orders.get(got[1])!.items });
    const p = [...orders.values()].flatMap((x) => x.items).find((x) => at === `/payments/${x.id}/capture`)!;
    expect(b).toEqual({ amount: p.amount, currency: "INR" });
    p.status = "captured";
    return Response.json(p);
  }));
  const pay = (id: string, status = "captured", amount = orders.get(id)!.amount) => { const p = `pay_${++n}`; orders.get(id)!.items.push({ id: p, order_id: id, amount, currency: "INR", status }); return p; };
  return { calls, pay };
}
async function person() {
  const ip = `10.1.0.${++n}`;
  let cookie = "";
  const req = (url: string, body?: object, method = body ? "POST" : "GET") => new Request(SITE + url, { method, headers: { host: "localhost:3000", "x-forwarded-for": ip, cookie }, body: body && JSON.stringify(body) });
  const res = await signup(req("/api/auth/signup", { name: "Asha", email: `a${n}@b.in`, password: "marigold-77" }));
  cookie = res.headers.get("set-cookie")!.split(";")[0];
  return { req, send: async (x: object = {}) => publish(req("/api/cards", { card, ...x })), left: async () => (await (await plan(req("/api/pay"))).json()).left };
}
const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
const sign = (o: string, p: string, secret = "hush") => createHmac("sha256", secret).update(`${o}|${p}`).digest("hex");

describe("paying for cards", () => {
  it("is free, with no account needed, until the keys are added", async () => {
    vi.stubEnv("RAZORPAY_KEY_SECRET", "");
    expect((await publish(new Request(`${SITE}/api/cards`, { method: "POST", body: JSON.stringify({ card }) }))).status).toBe(201);
    expect(await (await plan(new Request(`${SITE}/api/pay`))).json()).toEqual({ on: false });
  });
  it("ignores test keys on the live site only", () => {
    expect(charging()).toBe(true);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(charging()).toBe(false);
    vi.stubEnv("RAZORPAY_KEY_ID", "rzp_live_abc");
    expect(charging()).toBe(true);
  });
  it("gives two cards, then asks for 70 rupees, then gives one more", async () => {
    const b = bank(), a = await person();
    expect((await publish(new Request(`${SITE}/api/cards`, { method: "POST", body: JSON.stringify({ card }) }))).status).toBe(401);
    expect([(await a.send()).status, (await a.send()).status, (await a.send()).status]).toEqual([201, 201, 402]);
    const o = await (await order(a.req("/api/pay/order", {}))).json();
    expect(o).toMatchObject({ paid: false, amount: 7000, key: "rzp_test_abc" });
    expect((await (await order(a.req("/api/pay/order", {}))).json()).order, "trying again uses the same order").toBe(o.order);
    const p = b.pay(o.order, "authorized");
    expect((await confirm(a.req("/api/pay/confirm", { order: o.order, payment: p, signature: sign(o.order, p) }))).status).toBe(200);
    expect(b.calls).toContain(`POST /payments/${p}/capture`);
    await confirm(a.req("/api/pay/confirm", { order: o.order, payment: p, signature: sign(o.order, p) }));
    expect(await a.left(), "one payment is one card, however often it is confirmed").toBe(1);
    expect([(await a.send()).status, (await a.send()).status]).toEqual([201, 402]);
  });
  it("turns away forged, borrowed, failed and wrong payments", async () => {
    const b = bank(), a = await person(), other = await person();
    await a.send(); await a.send(); await other.send(); await other.send();
    const o = (await (await order(a.req("/api/pay/order", {}))).json()).order;
    const go = async (who: typeof a, p: string, s: string) => (await confirm(who.req("/api/pay/confirm", { order: o, payment: p, signature: s }))).status;
    const bad = b.pay(o, "failed");
    expect(await go(a, bad, sign(o, bad, "guess"))).toBe(400);
    expect(await go(a, bad, "zz")).toBe(400);
    expect(await go(a, bad, sign(o, bad))).toBe(409);
    const cheap = b.pay(o, "captured", 100);
    expect(await go(a, cheap, sign(o, cheap))).toBe(409);
    const p = b.pay(o);
    expect(await go(other, p, sign(o, p))).toBe(400);
    expect(await other.left()).toBe(0);
  });
  it("finds a payment after the page was closed, instead of charging again", async () => {
    const b = bank(), a = await person();
    await a.send(); await a.send();
    const o = (await (await order(a.req("/api/pay/order", {}))).json()).order;
    b.pay(o);
    expect(await (await order(a.req("/api/pay/order", {}))).json()).toEqual({ paid: true });
    expect(await a.left()).toBe(1);
  });
  it("counts a card with photos only once it is finished", async () => {
    bank();
    const a = await person(), { id, key } = await (await a.send({ more: true })).json();
    expect(await a.left()).toBe(2);
    expect((await look(new Request(`${SITE}/api/cards/${id}`), ctx(id))).status, "nobody else can open it yet").toBe(404);
    const put = () => change(new Request(`${SITE}/api/cards/${id}`, { method: "PUT", headers: { "x-owner-key": key }, body: JSON.stringify({ card }) }), ctx(id));
    expect((await put()).status).toBe(200);
    expect((await put()).status, "changing it later is free").toBe(200);
    expect(await a.left()).toBe(1);
    await remove(a.req(`/api/cards/${id}?unfinished`, undefined, "DELETE"), ctx(id));
    expect((await look(new Request(`${SITE}/api/cards/${id}`), ctx(id))).status, "a finished card survives the clearing up").toBe(200);
    // drafts begun while a card was left can't all be finished for free
    const many = await Promise.all([1, 2, 3].map(async () => (await a.send({ more: true })).json()));
    const done = [];
    for (const m of many) done.push((await change(new Request(`${SITE}/api/cards/${m.id}`, { method: "PUT", headers: { "x-owner-key": m.key }, body: JSON.stringify({ card }) }), ctx(m.id))).status);
    expect(done).toEqual([200, 402, 402]);
  });
  it("doesn't let two sent at the same moment share the last card", async () => {
    const b = bank(), a = await person();
    await a.send();
    expect((await Promise.all([a.send(), a.send(), a.send()])).filter((r) => r.status === 201)).toHaveLength(1);
    b.pay((await (await order(a.req("/api/pay/order", {}))).json()).order);
    expect((await (await order(a.req("/api/pay/order", {}))).json()).paid).toBe(true);
    expect((await a.send()).status, "the one turned away doesn't use up the card paid for next").toBe(201);
  });
});
