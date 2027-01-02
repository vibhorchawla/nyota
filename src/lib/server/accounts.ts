import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { hash, owns, store, type Published } from "./store";

/** People who log in, with an email and password, with Google, or both. */
export type User = { id: string; name: string; email: string; pass?: string; google?: string; at: number; /** Goes up to end every session at once. */ turn: number };
type Session = { user: string; turn: number; until: number };
export type GoogleId = { sub: string; email: string; name: string };
type Pending = GoogleId & { next: string; until: number };

const DAYS = 30;
export const SESSION = "nyota_session", LINK = "nyota_link";
const token = () => randomBytes(32).toString("base64url");
export const tidyEmail = (v: unknown) => {
  const s = typeof v === "string" ? v.trim().toLowerCase() : "";
  return s.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : "";
};

/* ---------- passwords ---------- */
const stretch = (password: string, salt: Buffer) =>
  new Promise<Buffer>((ok, no) => scrypt(password.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 << 20 }, (e, k) => (e ? no(e) : ok(k))));
async function seal(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64url")}.${(await stretch(password, salt)).toString("base64url")}`;
}
const NOBODY = `${Buffer.alloc(16).toString("base64url")}.${Buffer.alloc(32).toString("base64url")}`;
/** Takes as long for someone who isn't there, so the time taken gives nothing away. */
async function fits(password: string, pass = NOBODY) {
  const [salt, key] = pass.split(".").map((s) => Buffer.from(s, "base64url"));
  return timingSafeEqual(await stretch(password, salt), key) && pass !== NOBODY;
}

/* ---------- people ---------- */
const read = async <T,>(key: string) => JSON.parse((await store().get(key)) ?? "null") as T | null;
const keep = (u: User) => store().set(`user_${u.id}`, JSON.stringify(u));
async function find(by: "email" | "google", value: string) {
  const id = await store().get(`${by}_${hash(value)}`);
  return id ? read<User>(`user_${id}`) : null;
}
async function create(u: Pick<User, "name" | "email" | "pass" | "google">): Promise<User | null> {
  const user: User = { ...u, id: randomBytes(12).toString("hex"), at: Date.now(), turn: 0 };
  await keep(user);
  // the email is taken last and only once, so two sign-ups at the same moment can't both have it
  if (!(await store().add(`email_${hash(user.email)}`, user.id))) {
    await store().drop(`user_${user.id}`);
    return null;
  }
  if (user.google) await store().set(`google_${hash(user.google)}`, user.id);
  return user;
}
/** Null when the email already has an account. */
export const signUp = async (name: string, email: string, password: string) => create({ name, email, pass: await seal(password) });
export async function logIn(email: string, password: string): Promise<User | null> {
  const u = await find("email", email);
  return (await fits(password, u?.pass)) ? u : null;
}
/**
 * Someone Google vouches for. An email that already has a password account isn't joined to it
 * silently: whoever made that account never proved the email was theirs.
 */
export async function withGoogle(g: GoogleId): Promise<User | "ask" | null> {
  const known = await find("google", g.sub);
  if (known) return known;
  const same = await find("email", g.email);
  if (same) return same.google ? null : "ask";
  return create({ name: g.name, email: g.email, google: g.sub });
}
/** Joins Google to the password account. Without the password, Google's word wins: the old password and every old session stop working. */
export async function connect(g: GoogleId, password: string | null): Promise<User | null> {
  const u = await find("email", g.email);
  if (!u || u.google) return null;
  if (password !== null && !(await fits(password, u.pass))) return null;
  const user: User = { ...u, google: g.sub, ...(password === null && { pass: undefined, turn: u.turn + 1 }) };
  await keep(user);
  await store().set(`google_${hash(g.sub)}`, u.id);
  return user;
}

/* ---------- cookies and sessions ---------- */
export const cookie = (req: Request, name: string) =>
  req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? "";
/** The address people use, which behind a proxy isn't the one the server sees. */
export function originOf(req: Request) {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  if (set) return new URL(set).origin;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
  return `${req.headers.get("x-forwarded-proto")?.split(",")[0].trim() || new URL(req.url).protocol.slice(0, -1)}://${host}`;
}
export const setCookie = (req: Request, name: string, value: string, seconds: number, path = "/") =>
  `${name}=${value}; Path=${path}; Max-Age=${seconds}; HttpOnly; SameSite=Lax${originOf(req).startsWith("https:") ? "; Secure" : ""}`;
/** A form on someone else's site mustn't log a visitor in or out. */
export const foreign = (req: Request) => {
  const from = req.headers.get("origin");
  return req.headers.get("sec-fetch-site") === "cross-site" || (!!from && from !== originOf(req) && new URL(from === "null" ? "http://null" : from).host !== req.headers.get("host"));
};
/** Only a path on this site, never another site's address. */
export function safeNext(v: unknown) {
  if (typeof v !== "string" || !/^\/(?![/\\])/.test(v) || v.length > 300) return "/my";
  const u = new URL(v, "http://here");
  return u.host === "here" && !u.pathname.startsWith("//") ? u.pathname + u.search : "/my";
}
/** Starts a session and returns its cookie. Only a hash is stored, so the database alone can't log anyone in. */
export async function startSession(req: Request, u: User) {
  const t = token();
  await store().set(`session_${hash(t)}`, JSON.stringify({ user: u.id, turn: u.turn, until: Date.now() + DAYS * 864e5 } satisfies Session), DAYS * 86400);
  return setCookie(req, SESSION, t, DAYS * 86400);
}
export async function whoIs(req: Request): Promise<User | null> {
  const t = cookie(req, SESSION);
  if (!t) return null;
  const s = await read<Session>(`session_${hash(t)}`);
  if (!s || s.until < Date.now()) return null;
  const u = await read<User>(`user_${s.user}`);
  return u && u.turn === s.turn ? u : null;
}
export async function endSession(req: Request) {
  const t = cookie(req, SESSION);
  if (t) await store().drop(`session_${hash(t)}`);
}
/** Holds what Google said for ten minutes while its owner types their password. */
export async function holdLink(req: Request, g: GoogleId, next: string) {
  const t = token();
  await store().set(`link_${hash(t)}`, JSON.stringify({ ...g, next, until: Date.now() + 6e5 } satisfies Pending), 600);
  return setCookie(req, LINK, t, 600);
}
export async function heldLink(req: Request): Promise<Pending | null> {
  const t = cookie(req, LINK);
  const p = t ? await read<Pending>(`link_${hash(t)}`) : null;
  return p && p.until > Date.now() ? p : null;
}
export const dropLink = (req: Request) => store().drop(`link_${hash(cookie(req, LINK))}`);

/** The maker: by the key their browser holds, or by being logged in to the account that keeps the card. */
export const mayEdit = async (p: Published, req: Request) => owns(p, req.headers.get("x-owner-key")) || (!!p.user && (await whoIs(req))?.id === p.user);
