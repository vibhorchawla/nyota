import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sanitizeCard, type Card } from "../src/lib/card";
import { compose } from "../src/lib/composer";
import { album, PHOTOS, shotOf, WORLD_PHOTOS } from "../src/lib/photos";
import { TEMPLATES } from "../src/lib/templates";

const wedding = TEMPLATES[0].card;
const mine = "data:image/jpeg;base64,/9j/AAAA";
const all = (c: Card) => {
  const a = album(c);
  return [a.hero, a.message, a.date, a.close, a.venue, ...a.events, ...a.moments];
};

describe("photo library", () => {
  it("has both sizes and a credit for every picture", () => {
    const credits = JSON.parse(readFileSync("public/photos/credits.json", "utf8"));
    for (const id of Object.keys(PHOTOS)) {
      expect(existsSync(`public/photos/${id}.webp`), id).toBe(true);
      expect(existsSync(`public/photos/s/${id}.webp`), `small ${id}`).toBe(true);
      expect(credits[id], `credit ${id}`).toBeTruthy();
    }
  });
});

describe("album", () => {
  it("fills every template with library pictures and never repeats one in the film", () => {
    for (const t of TEMPLATES) {
      const a = album(t.card);
      const film = [a.hero, a.message, a.date, a.close, ...a.events, ...a.moments].map((s) => s.key);
      expect(all(t.card).every((s) => !s.own && s.src), t.id).toBe(true);
      expect(film.length - new Set(film).size, `${t.id}: ${film}`).toBe(0);
    }
  });
  it("matches functions to what they are", () => {
    for (let seed = 1; seed < 40; seed++) {
      const [mehendi, sangeet, pheras] = album({ ...wedding, seed }).events.map((s) => s.key);
      expect(["mehndi", "henna"]).toContain(mehendi);
      expect(["canopy", "stagelight", "umbrellasgreen", "lightstreet"]).toContain(sangeet);
      expect(["couplehands", "mandapsky", "bridehands"]).toContain(pheras);
    }
  });
  it("uses the maker's photos instead of stand-ins", () => {
    const a = album({ ...wedding, photos: [mine, mine + "B"] });
    expect(a.moments.map((s) => s.src)).toEqual([mine, mine + "B"]);
    expect(a.moments.every((s) => s.own)).toBe(true);
  });
  it("respects a chosen cover and function picture", () => {
    const events = wedding.events.map((e, i) => (i === 1 ? { ...e, photo: mine } : e));
    const a = album({ ...wedding, backdrop: "redroses", events });
    expect(a.hero.key).toBe("redroses");
    expect(a.events[1].src).toBe(mine);
  });
  it("keeps cheerful stand-ins away from a memorial", () => {
    const quiet = ["seaofclouds", "stilllake", "pinksea", "onecandle", "pillarcandle", "blueboat", "oldtree", "autumnlake", "glasscandle", "frangipani", "whitelotus", "whiteroses"];
    for (let seed = 1; seed < 40; seed++) for (const s of all(compose("Prayer meet for Harish Menon, 17 January 2027", seed).card)) expect(quiet).toContain(s.key);
  });
  it("draws different pictures for different cards, and the same ones for the same card", () => {
    const sets = Array.from({ length: 20 }, (_, i) => all({ ...wedding, backdrop: undefined, seed: i + 1 }).map((s) => s.key).join());
    expect(new Set(sets).size).toBe(20);
    expect(new Set(sets.map((s) => s.split(",")[0])).size).toBeGreaterThan(4);
    expect(all({ ...wedding, seed: 7 })).toEqual(all({ ...wedding, seed: 7 }));
  });
});

describe("pictures in untrusted cards", () => {
  it("drops links to other sites and unknown names", () => {
    const c = sanitizeCard({ ...wedding, backdrop: "https://evil.example/x.png", events: [{ name: "Haldi", when: "", where: "", photo: "../secret" }] }, wedding);
    expect(c.backdrop).toBeUndefined();
    expect(c.events[0].photo).toBeUndefined();
  });
  it("gives every scene a first picture", () => {
    for (const ids of Object.values(WORLD_PHOTOS)) expect(shotOf(ids[0]).src).toMatch(/^\/photos\//);
  });
});
