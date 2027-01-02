import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { beatOf, tuneOf } from "@/lib/audio/music";
import { MUSIC, restoreCard, sanitizeCard, type Music } from "@/lib/card";
import { timelineOf } from "@/lib/engine/film";
import { designsOf, FESTIVALS_INDEX, soundsFor } from "@/lib/festivals";
import { isSolemn } from "@/lib/photos";
import { SONGS, tubeId, TUNE_NAMES } from "@/lib/sounds";
import { TEMPLATES } from "@/lib/templates";

const keys = Object.keys(MUSIC) as Music[];
const by = (id: string) => TEMPLATES.find((t) => t.id === id)!.card;
const dress = (occasion: string, design: string) => designsOf(FESTIVALS_INDEX.find((x) => x.id === occasion)!).find((t) => t.id === design)!.card;

describe("tunes", () => {
  it.each(keys.filter((k) => k !== "none"))("%s has a file, a name and a loop that lands on the bar", (k) => {
    const file = `public/music/${k}.m4a`;
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(900_000);
    expect(TUNE_NAMES[k]).toBeTruthy();
    const { bar, body, from, to } = tuneOf(k)!;
    expect(from).toBeGreaterThanOrEqual(body);
    expect(Math.abs((to - from) / bar - Math.round((to - from) / bar))).toBeLessThan(0.001);
    expect(to - from).toBeGreaterThan(25);
  });
  it("leaves no stray files", () => {
    expect(readdirSync("public/music").map((f) => f.replace(".m4a", "")).sort()).toEqual(keys.filter((k) => k !== "none").sort());
  });
  it("cuts scenes on the beat, at a pace people can read", () => {
    for (const t of TEMPLATES) {
      const beat = beatOf(t.card.music);
      const tl = timelineOf(t.card);
      for (const s of tl.scenes) expect(Math.abs(s.start / beat - Math.round(s.start / beat))).toBeLessThan(0.01);
      expect(tl.scenes[1].start).toBeGreaterThan(3);
      expect(tl.duration).toBeLessThan(75);
    }
  });
});

describe("what each card sounds like", () => {
  it("gives every template and every occasion a tune and, where it has one, a real song", () => {
    for (const x of FESTIVALS_INDEX) for (const { card } of designsOf(x)) {
      expect(keys).toContain(card.music);
      if (card.tube) expect(card.tube.id).toMatch(/^[\w-]{11}$/);
      const s = soundsFor(card)!;
      expect(s.music, `${x.id} on ${card.template}`).toBe(card.music);
      expect(s.song).toEqual(card.tube);
    }
  });
  it("matches the day", () => {
    expect([by("ganpati").music, by("ganpati").tube?.title]).toEqual(["ganpati", "Deva Shree Ganesha"]);
    expect([by("garba-raat").music, by("garba-raat").tube?.title]).toEqual(["garba", "Chogada"]);
    expect(by("onam").tube?.title).toBe("Thiruvaavaniraavu");
    expect(by("hanuman").tube?.title).toBe("Shree Hanuman Chalisa");
  });
  it("keeps a borrowed design from bringing another day's music along", () => {
    expect([dress("diwali", "diwali-soiree").music]).toEqual(["diwali"]);
    expect(dress("holika-dahan", "lohri-night").tube?.title).toBe("Rang Barse");
    for (const t of designsOf(FESTIVALS_INDEX.find((x) => x.id === "raksha-bandhan")!)) expect(t.card.tube?.title).toBe("Dhaagon Se Baandhaa");
  });
  it("stays quiet where music would hurt", () => {
    expect(by("muharram").music).toBe("none");
    for (const x of FESTIVALS_INDEX) for (const { card } of designsOf(x)) {
      if (x.id === "quran-khwani") expect(card.music).toBe("none");
      if (isSolemn(card) || x.id === "quran-khwani") expect(card.tube, x.id).toBeUndefined();
    }
  });
  it("has no song twice", () => {
    const ids = Object.values(SONGS).map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("songs on YouTube", () => {
  it("finds the video in every kind of link", () => {
    for (const s of ["https://www.youtube.com/watch?v=BddP6PYo2gs", "youtu.be/BddP6PYo2gs?si=abc", "https://m.youtube.com/watch?app=desktop&v=BddP6PYo2gs&t=3s", "https://music.youtube.com/watch?v=BddP6PYo2gs", "https://youtube.com/shorts/BddP6PYo2gs"]) expect(tubeId(s)).toBe("BddP6PYo2gs");
    for (const s of ["", "hello", "https://evil.example/watch?v=BddP6PYo2gs", "https://youtube.com.evil.example/watch?v=BddP6PYo2gs", "https://www.youtube.com/watch?v=short", "https://www.youtube.com/@channel"]) expect(tubeId(s)).toBeNull();
  });
  it("lets only a video's id into a card", () => {
    const base = by("rang-mahal");
    expect(sanitizeCard({ tube: { id: "BddP6PYo2gs", title: "Kesariya", from: "Brahmāstra" } }, base).tube).toEqual({ id: "BddP6PYo2gs", title: "Kesariya", from: "Brahmāstra" });
    for (const id of ["../../evil", "javascript:1", "BddP6PYo2gs?x", 5, null]) expect(sanitizeCard({ tube: { id } }, base).tube).toBeUndefined();
  });
  it("does not add a song to cards made before there were any", () => {
    const { tube, ...old } = by("rang-mahal");
    expect(tube).toBeDefined();
    expect(restoreCard({ ...old, music: "dhol" }, by("rang-mahal"))).toMatchObject({ music: "dhol", tube: undefined });
  });
});
