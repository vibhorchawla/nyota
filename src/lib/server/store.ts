import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { mediaRef, type Card } from "../card";

/**
 * Published cards and their replies. Files on disk by default; set the two
 * Upstash variables to use Redis, which serverless hosts need. Vercel's own
 * Upstash integration names them KV_REST_API_*, so those work too.
 */
export type Reply = { name: string; coming: "yes" | "no" | "maybe"; guests: number; wish: string; at: number };
/** `user` is the account that keeps the card, if its maker has one. A `draft` is still being uploaded: it can't be opened and hasn't been counted or paid for. */
export type Published = { id: string; card: Card; at: number; owner: string; user?: string; draft?: true };

interface Store {
  get(key: string): Promise<string | null>;
  /** `seconds` lets a database clear it away by itself; readers still check the time. */
  set(key: string, value: string, seconds?: number): Promise<void>;
  /** Only if nothing is there yet. False when something is. */
  add(key: string, value: string): Promise<boolean>;
  push(key: string, value: string): Promise<void>;
  drop(...keys: string[]): Promise<void>;
  list(key: string): Promise<string[]>;
}

const dir = () => process.env.DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "data");
const file = (key: string, ext: string) => path.join(dir(), key.replace(/[^a-z0-9_-]/gi, "_") + ext);
const missing = (e: unknown) => (e as NodeJS.ErrnoException).code === "ENOENT";

const disk: Store = {
  async get(key) {
    try {
      return await fs.readFile(file(key, ".json"), "utf8");
    } catch (e) {
      if (missing(e)) return null;
      throw e;
    }
  },
  async set(key, value) {
    await fs.mkdir(dir(), { recursive: true });
    const target = file(key, ".json");
    const temp = `${target}.${randomBytes(4).toString("hex")}`;
    await fs.writeFile(temp, value);
    await fs.rename(temp, target);
  },
  async add(key, value) {
    await fs.mkdir(dir(), { recursive: true });
    try {
      await fs.writeFile(file(key, ".json"), value, { flag: "wx" });
      return true;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "EEXIST") return false;
      throw e;
    }
  },
  async push(key, value) {
    await fs.mkdir(dir(), { recursive: true });
    await fs.appendFile(file(key, ".jsonl"), value + "\n");
  },
  async drop(...keys) {
    await Promise.all(keys.flatMap((key) => [".json", ".jsonl"].map((ext) => fs.rm(file(key, ext), { force: true }))));
  },
  async list(key) {
    try {
      return (await fs.readFile(file(key, ".jsonl"), "utf8")).split("\n").filter(Boolean);
    } catch (e) {
      if (missing(e)) return [];
      throw e;
    }
  },
};

const link = () => ({ url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN });
async function redis<T>(...command: string[]): Promise<T> {
  const { url, token } = link();
  const res = await fetch(url!, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`storage ${res.status}`);
  return ((await res.json()) as { result: T }).result;
}
const cloud: Store = {
  get: (k) => redis("GET", k),
  set: async (k, v, s) => void (await redis("SET", k, v, ...(s ? ["EX", String(s)] : []))),
  add: async (k, v) => (await redis("SET", k, v, "NX")) === "OK",
  push: async (k, v) => void (await redis("RPUSH", k, v)),
  drop: async (...k) => void (k.length && (await redis("DEL", ...k))),
  list: (k) => redis("LRANGE", k, "0", "4999"),
};
const linked = () => !!(link().url && link().token);
export const store = () => (linked() ? cloud : disk);
/** Vercel has no lasting disk, so a card saved there without a database would be lost. */
export const canSave = () => linked() || !process.env.VERCEL;

export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const ID = /^[a-z0-9]{10}$/;
function newId() {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(10), (b) => abc[b % abc.length]).join("");
}

export async function getCard(id: string): Promise<Published | null> {
  if (!ID.test(id)) return null;
  const raw = await store().get(`card_${id}`);
  return raw ? (JSON.parse(raw) as Published) : null;
}
/** The owner key is shown once, to the maker's browser; only its hash is stored. */
export async function createCard(card: Card, user?: string, draft?: boolean): Promise<{ id: string; key: string }> {
  const id = newId();
  const key = randomBytes(18).toString("base64url");
  await store().set(`card_${id}`, JSON.stringify({ id, card: ownFiles(id, card), at: Date.now(), owner: hash(key), ...(user && { user }), ...(draft && { draft: true as const }) } satisfies Published));
  if (user) await store().push(`cards_${user}`, id);
  return { id, key };
}
export function owns(p: Published, key: string | null): boolean {
  if (!key) return false;
  return timingSafeEqual(Buffer.from(hash(key)), Buffer.from(p.owner));
}
/** Puts a card made before logging in into an account. Its key proves whose it is. */
export async function claimCard(id: string, key: string, user: string) {
  const p = await getCard(id);
  if (!p || p.user || !owns(p, key)) return;
  await store().set(`card_${id}`, JSON.stringify({ ...p, user } satisfies Published));
  await store().push(`cards_${user}`, id);
}
/** An account's cards, newest first. Deleted ones drop out here. */
export async function cardsOf(user: string): Promise<Published[]> {
  const ids = [...new Set(await store().list(`cards_${user}`))].reverse().slice(0, 100);
  return (await Promise.all(ids.map(getCard))).filter((p): p is Published => p?.user === user && !p.draft).sort((a, b) => b.at - a.at);
}
/** The files a card uses. Only its own: a card can't point at, or later delete, someone else's. */
const filesOf = (id: string, card: Card) =>
  [...card.photos, card.backdrop, card.voice, card.song, ...card.events.map((e) => e.photo), ...card.place.flatMap((s) => [s.photo, s.depth])].map(mediaRef).flatMap((m) => (m?.card === id ? [m.file] : []));
function ownFiles(id: string, card: Card): Card {
  const mine = (v?: string) => (!mediaRef(v) || mediaRef(v)!.card === id ? v : undefined);
  return { ...card, photos: card.photos.filter(mine), place: card.place.filter((s) => mine(s.photo)).map((s) => ({ ...s, depth: mine(s.depth) })), backdrop: mine(card.backdrop), voice: mine(card.voice), song: mine(card.song), events: card.events.map((e) => ({ ...e, photo: mine(e.photo) })) };
}
export async function updateCard(p: Published, given: Card) {
  const card = ownFiles(p.id, given);
  await store().set(`card_${p.id}`, JSON.stringify({ ...p, card } satisfies Published));
  const kept = new Set(filesOf(p.id, card));
  await store().drop(...filesOf(p.id, p.card).filter((f) => !kept.has(f)).map((f) => `media_${p.id}_${f}`));
}

const MEDIA = /^data:(image\/(?:jpeg|png|webp)|audio\/(?:mpeg|mp3|wav|mp4|ogg|webm|aac));base64,([A-Za-z0-9+/=]+)$/;
/** Keeps one photo or recording and returns its address, or null when it is neither. */
export async function saveMedia(id: string, data: unknown): Promise<string | null> {
  const m = typeof data === "string" ? data.match(MEDIA) : null;
  if (!m) return null;
  const name = m[1][0] + hash(data as string).slice(0, 32);
  await store().set(`media_${id}_${name}`, data as string);
  return `/api/cards/${id}/media/${name}`;
}
export async function getMedia(id: string, name: string): Promise<{ type: string; bytes: Buffer<ArrayBuffer> } | null> {
  if (!mediaRef(`/api/cards/${id}/media/${name}`)) return null;
  const m = (await store().get(`media_${id}_${name}`))?.match(MEDIA);
  return m ? { type: m[1], bytes: Buffer.from(m[2], "base64") } : null;
}
/** Takes the card, its files and every reply to it off the server. */
export async function removeCard({ id, card }: Published) {
  await store().drop(...filesOf(id, card).map((f) => `media_${id}_${f}`), `replies_${id}`, `poster_${id}`, `card_${id}`);
}
export const addReply = (id: string, r: Reply) => store().push(`replies_${id}`, JSON.stringify(r));
export const getReplies = async (id: string): Promise<Reply[]> => (await store().list(`replies_${id}`)).map((s) => JSON.parse(s));

/** The still that chat apps show next to the link. */
const JPEG = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/;
export async function savePoster(id: string, poster: unknown) {
  if (typeof poster === "string" && poster.length < 600_000 && JPEG.test(poster)) await store().set(`poster_${id}`, poster);
}
export async function getPoster(id: string): Promise<Buffer<ArrayBuffer> | null> {
  if (!ID.test(id)) return null;
  const m = (await store().get(`poster_${id}`))?.match(JPEG);
  return m ? Buffer.from(m[1], "base64") : null;
}
