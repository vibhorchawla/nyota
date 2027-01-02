import { forget, myCards, type Mine } from "./mine";

export type Me = { name: string; email: string };
/** Sent to start a card from something that isn't a link to /create; its detail is where to go. */
export const MAKE = "nyota:make";
let asked: Promise<Me | null> | undefined;
/** Who is logged in, asked once a page. */
export const me = () => (asked ??= fetch("/api/auth/me").then(async (r) => (r.ok ? (await r.json()).user : null)).catch(() => null));

/** Cards kept with the account, after bringing in any this browser made on its own. Their keys stay blank: being logged in is enough. */
export async function accountCards(): Promise<Mine[] | null> {
  const local = myCards();
  const res = await fetch("/api/me/cards", local.length ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cards: local.map(({ id, key }) => ({ id, key })) }) } : undefined).catch(() => null);
  return res?.ok ? (await res.json()).cards.map((c: Omit<Mine, "key">) => ({ ...c, key: "" })) : null;
}
export async function logOut() {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  if (!res.ok) throw new Error();
  for (const id of (await res.json()).cards) forget(id);
  // a full load, so nothing of the account stays on screen
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.href = "/";
}
