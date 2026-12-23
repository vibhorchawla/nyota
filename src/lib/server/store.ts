import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Card } from "../card";

/**
 * Published cards and their replies. Files on disk by default; set the two
 * Upstash variables to use Redis, which serverless hosts need.
 */
export type Reply = { name: string; coming: "yes" | "no" | "maybe"; guests: number; wish: string; at: number };
export type Published = { id: string; card: Card; at: number; owner: string };

interface Store {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  push(key: string, value: string): Promise<void>;
  drop(key: string): Promise<void>;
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
  async push(key, value) {
    await fs.mkdir(dir(), { recursive: true });
    await fs.appendFile(file(key, ".jsonl"), value + "\n");
  },
  async drop(key) {
    await Promise.all([".json", ".jsonl"].map((ext) => fs.rm(file(key, ext), { force: true })));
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

async function redis<T>(...command: string[]): Promise<T> {
  const res = await fetch(process.env.UPSTASH_REDIS_REST_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`storage ${res.status}`);
  return ((await res.json()) as { result: T }).result;
}
const cloud: Store = {
  get: (k) => redis("GET", k),
  set: async (k, v) => void (await redis("SET", k, v)),
  push: async (k, v) => void (await redis("RPUSH", k, v)),
  drop: async (k) => void (await redis("DEL", k)),
  list: (k) => redis("LRANGE", k, "0", "4999"),
};
const store = () => (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN ? cloud : disk);

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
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
export async function createCard(card: Card): Promise<{ id: string; key: string }> {
  const id = newId();
  const key = randomBytes(18).toString("base64url");
  await store().set(`card_${id}`, JSON.stringify({ id, card, at: Date.now(), owner: hash(key) } satisfies Published));
  return { id, key };
}
export function owns(p: Published, key: string | null): boolean {
  if (!key) return false;
  return timingSafeEqual(Buffer.from(hash(key)), Buffer.from(p.owner));
}
export async function updateCard(p: Published, card: Card) {
  await store().set(`card_${p.id}`, JSON.stringify({ ...p, card } satisfies Published));
}
/** Takes the card and every reply to it off the server. */
export async function removeCard(id: string) {
  await Promise.all(["card", "replies", "poster"].map((k) => store().drop(`${k}_${id}`)));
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
