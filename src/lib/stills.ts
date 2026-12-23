import { mix, type Card } from "./card";
import { createFilm, type Film } from "./engine/film";

/** Films for thumbnails, built one at a time so a gallery never freezes the page. */
let queue: Promise<unknown> = Promise.resolve();
const cache = new Map<string, Promise<Film>>();

export function filmFor(key: string, card: Card, width: number): Promise<Film> {
  const id = `${key}@${width}`;
  let f = cache.get(id);
  if (!f) {
    f = queue.then(() => new Promise((r) => setTimeout(r, 8))).then(() => createFilm(card, width, { front: true }));
    queue = f.catch(() => {});
    cache.set(id, f);
    if (cache.size > 48) cache.delete(cache.keys().next().value!);
  }
  return f;
}

/** 1200×630 picture for link previews in chat apps. */
export async function linkPoster(card: Card): Promise<string> {
  const film = await createFilm(card, 720, { front: true });
  const frame = document.createElement("canvas");
  frame.width = film.W;
  frame.height = film.H;
  film.draw(frame.getContext("2d")!, film.timeline.poster);
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 1200, 630);
  g.addColorStop(0, card.palette.deep);
  g.addColorStop(1, mix(card.palette.deep, card.palette.bloom[0], 0.4));
  x.fillStyle = g;
  x.fillRect(0, 0, 1200, 630);
  // the lettering sits in the upper middle of the frame, so crop there
  const crop = Math.min(film.H, film.W * 1.02);
  const w = 630 * (film.W / crop);
  x.drawImage(frame, 0, (film.H - crop) * 0.34, film.W, crop, (1200 - w) / 2, 0, w, 630);
  return c.toDataURL("image/jpeg", 0.82);
}
