import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { CARD_RUPEES, FREE_CARDS } from "../price";
import type { User } from "./accounts";
import { store } from "./store";

/**
 * The first cards of an account are free; after that each one is paid for through Razorpay.
 * Nothing the browser says counts as paid: every payment is looked up with Razorpay first.
 */
type Order = { id: string; user: string; amount: number; at: number; key: string };
type Payment = { id: string; order_id: string; amount: number; currency: string; status: string };

const keys = () => ({ id: process.env.RAZORPAY_KEY_ID ?? "", secret: process.env.RAZORPAY_KEY_SECRET ?? "" });
/** Without keys every card is free. Test keys don't count on the live site, where a test card would pay for anything. */
export const charging = () => {
  const { id, secret } = keys();
  return !!id && !!secret && !(id.startsWith("rzp_test_") && process.env.VERCEL_ENV === "production");
};
export const payKey = () => keys().id;

async function razorpay<T>(path: string, body?: object): Promise<T> {
  const { id, secret } = keys();
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET", cache: "no-store", signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`, ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`razorpay ${res.status} ${path.split("/")[1]}`);
  return res.json() as Promise<T>;
}

const once = async (key: string) => [...new Set(await store().list(key))];
/** Cards that used a place, without those turned away after all. */
async function used(user: string) {
  const [spent, back] = await Promise.all([once(`spent_${user}`), once(`unspent_${user}`)]);
  return spent.filter((id) => !back.includes(id));
}
/** How many more cards this account can send. */
export async function cardsLeft(user: string) {
  const [spent, paid] = await Promise.all([used(user), once(`paid_${user}`)]);
  return Math.max(0, FREE_CARDS + paid.length - spent.length);
}
/** Uses one card up. The same card never counts twice, and its place in the line decides when two are sent at the same moment. */
export async function spend(user: string, card: string) {
  if (!(await used(user)).includes(card)) {
    if (!(await cardsLeft(user))) return false;
    await store().push(`spent_${user}`, card);
  }
  const [now, paid] = await Promise.all([used(user), once(`paid_${user}`)]);
  const place = now.indexOf(card);
  if (place >= 0 && place < FREE_CARDS + paid.length) return true;
  // the next card that is paid for mustn't go to this one
  await store().push(`unspent_${user}`, card);
  return false;
}

const readOrder = async (id: string) => JSON.parse((await store().get(`order_${id}`)) ?? "null") as Order | null;
/** Asks Razorpay whether an order was paid, takes the money if it is only held, and then gives the card. */
async function settle(o: Order): Promise<boolean> {
  if ((await once(`paid_${o.user}`)).includes(o.id)) return true;
  const { items } = await razorpay<{ items: Payment[] }>(`/orders/${o.id}/payments`);
  const good = items.filter((p) => p.order_id === o.id && p.amount === o.amount && p.currency === "INR");
  const held = good.find((p) => p.status === "authorized");
  if (!good.some((p) => p.status === "captured")) {
    if (!held) return false;
    const p = await razorpay<Payment>(`/payments/${held.id}/capture`, { amount: o.amount, currency: "INR" });
    if (p.status !== "captured") return false;
  }
  await store().push(`paid_${o.user}`, o.id);
  return true;
}
/** Orders still open, newest last. Razorpay gives back money that is held for over three days. */
async function open(user: string) {
  const [ids, paid] = await Promise.all([once(`orders_${user}`), once(`paid_${user}`)]);
  const all = await Promise.all(ids.filter((id) => !paid.includes(id)).slice(-4).map(readOrder));
  return all.filter((o): o is Order => !!o && o.key === payKey() && Date.now() - o.at < 3 * 864e5);
}
/** Finds payments that went through after the page was closed or the connection dropped. */
export async function catchUp(user: string) {
  const done = await Promise.all((await open(user)).map((o) => settle(o).catch((e) => { console.error("[nyota] payment check failed:", (e as Error).message); return false; })));
  return done.some(Boolean);
}
/** An order to pay. One begun today is used again, and Razorpay lets an order be paid only once. */
export async function startOrder(user: User): Promise<Order> {
  const amount = CARD_RUPEES * 100;
  const had = (await open(user.id)).reverse().find((o) => o.amount === amount && Date.now() - o.at < 864e5);
  if (had) return had;
  const made = await razorpay<{ id: string; amount: number }>("/orders", { amount, currency: "INR", receipt: `${user.id}-${Date.now().toString(36)}`, notes: { account: user.id } });
  const o: Order = { id: made.id, user: user.id, amount, at: Date.now(), key: payKey() };
  await store().set(`order_${o.id}`, JSON.stringify(o));
  await store().push(`orders_${user.id}`, o.id);
  return o;
}
/** Checks Razorpay's signature on what the browser brought back, then the payment itself. Null when it isn't genuine or isn't theirs. */
export async function confirmOrder(user: string, order: string, payment: string, signature: string): Promise<boolean | null> {
  const o = /^order_\w{1,40}$/.test(order) ? await readOrder(order) : null;
  if (!o || o.user !== user) return null;
  const want = createHmac("sha256", keys().secret).update(`${o.id}|${payment}`).digest();
  const got = Buffer.from(signature, "hex");
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  return settle(o);
}
