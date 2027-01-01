/**
 * Sends a card to the server in small pieces: hosts such as Vercel refuse any request over
 * 4.5 MB, and six photos with a song come to more than that. Each picture and recording goes
 * up on its own, then the card follows with links to them.
 */
import { mediaRef, type Card } from "./card";

type Keys = { id: string; key: string };

/** Replace every embedded or borrowed file in a card with whatever `swap` returns for it. */
export async function swapMedia(card: Card, swap: (ref: string) => Promise<string>): Promise<Card> {
  const one = (v: string) => (v.startsWith("data:") || mediaRef(v) ? swap(v) : v);
  const [photos, place, events, backdrop, voice, song] = await Promise.all([
    Promise.all(card.photos.map(one)),
    Promise.all(card.place.map(async (s) => ({ ...s, photo: await one(s.photo), ...(s.depth && { depth: await one(s.depth) }) }))),
    Promise.all(card.events.map(async (e) => (e.photo ? { ...e, photo: await one(e.photo) } : e))),
    card.backdrop && one(card.backdrop), card.voice && one(card.voice), card.song && one(card.song),
  ]);
  return { ...card, photos, place, events, backdrop: backdrop || undefined, voice: voice || undefined, song: song || undefined };
}

async function call(url: string, method: string, key: string, body?: object) {
  const res = await fetch(url, { method, headers: { ...(body && { "Content-Type": "application/json" }), ...(key && { "x-owner-key": key }) }, body: body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "The card couldn't be saved. Please try again.");
  return data;
}
const asData = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("One of the photos is no longer on the server. Please add it again.");
  const blob = await res.blob();
  return new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => no(new Error("One of the photos couldn't be read. Please add it again."));
    r.readAsDataURL(blob);
  });
};

/** Files already on the server this visit, so saving again only sends what changed. */
const sent = new Map<string, string>();

/** Create or update a card's link. A new link that can't be finished is taken down again. */
export async function publishCard(card: Card, owner: Keys | null, poster?: string): Promise<Keys> {
  const blank = await swapMedia(card, async () => "");
  const at: Keys = owner ?? (await call("/api/cards", "POST", "", { card: blank, poster }));
  try {
    const jobs = new Map<string, Promise<string>>();
    // one at a time keeps a phone's connection from choking on several large files
    let line: Promise<unknown> = Promise.resolve();
    const upload = (ref: string) => {
      if (mediaRef(ref)?.card === at.id) return Promise.resolve(ref);
      const mark = `${at.id} ${ref}`;
      let job = jobs.get(ref);
      if (!job) {
        job = line.then(async () => {
          const had = sent.get(mark);
          if (had) return had;
          const { url } = await call(`/api/cards/${at.id}/media`, "POST", at.key, { data: ref.startsWith("data:") ? ref : await asData(ref) });
          sent.set(mark, url);
          return url as string;
        });
        line = job.catch(() => {});
        jobs.set(ref, job);
      }
      return job;
    };
    const linked = await swapMedia(card, upload);
    if (owner || jobs.size) await call(`/api/cards/${at.id}`, "PUT", at.key, { card: linked, poster });
    return at;
  } catch (e) {
    if (!owner) await call(`/api/cards/${at.id}`, "DELETE", at.key).catch(() => {});
    throw e;
  }
}
