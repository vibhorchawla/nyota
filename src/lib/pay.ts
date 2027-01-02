import type { Card, PlaceShot } from "./card";
import type { Facts } from "./fill";

/** What sending the next card takes, as the server sees it. */
export type Plan = { on: false } | { on: true; user: boolean; left: number; google: boolean };
export const getPlan = () => fetch("/api/pay").then((r) => (r.ok ? (r.json() as Promise<Plan>) : null)).catch(() => null);

type Back = { razorpay_payment_id: string; razorpay_signature: string };
type Checkout = { open(): void };
declare global {
  interface Window { Razorpay?: new (o: object) => Checkout }
}
const checkout = () => new Promise<void>((ok, no) => {
  if (window.Razorpay) return ok();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => ok();
  s.onerror = () => { s.remove(); no(new Error("The payment window couldn't be opened. Check your connection, or turn off any ad blocker for this page.")); };
  document.head.append(s);
});
const post = async (url: string, body: object = {}) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error || "The payment couldn't be started. Please try again.");
  return d;
};
/** Pays for one card. True once Razorpay confirms it, false when the person closes the window. */
export async function payForCard(): Promise<boolean> {
  const [o] = await Promise.all([post("/api/pay/order"), checkout()]);
  if (o.paid) return true;
  const back = await new Promise<Back | null>((done) => {
    new window.Razorpay!({
      key: o.key, order_id: o.order, amount: o.amount, currency: "INR", name: "Nyota", description: "One card, with its link and video",
      prefill: { name: o.name, email: o.email }, theme: { color: "#c2185b" }, handler: done, modal: { ondismiss: () => done(null), confirm_close: true },
    }).open();
  });
  if (!back) return false;
  await post("/api/pay/confirm", { order: o.order, payment: back.razorpay_payment_id, signature: back.razorpay_signature });
  return true;
}

/** A card put aside while its maker logs in, photos and songs included. Ordinary browser storage is too small for those. */
export type Aside = { card: Card; facts?: Facts; photos?: string[]; place?: PlaceShot[]; sound?: Partial<Card>; template?: string; day?: string };
const shelf = <T,>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) => new Promise<T>((ok, no) => {
  const open = indexedDB.open("nyota", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("aside");
  open.onerror = () => no(open.error);
  open.onsuccess = () => {
    const t = open.result.transaction("aside", mode), r = run(t.objectStore("aside"));
    t.oncomplete = () => { ok(r.result); open.result.close(); };
    t.onerror = t.onabort = () => { no(t.error); open.result.close(); };
  };
});
export const putAside = (a: Aside) => shelf("readwrite", (s) => s.put(a, "card")).catch(() => {});
export const takeBack = async (): Promise<Aside | null> => {
  const a = await shelf<Aside | undefined>("readonly", (s) => s.get("card")).catch(() => undefined);
  return a ?? null;
};
export const clearAside = () => shelf("readwrite", (s) => s.delete("card")).catch(() => {});
