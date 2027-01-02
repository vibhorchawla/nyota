import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { beatOf, tuneOf } from "@/lib/audio/music";
import { MUSIC, type Music } from "@/lib/card";
import { timelineOf } from "@/lib/engine/film";
import { designsOf, FESTIVALS_INDEX, soundsFor } from "@/lib/festivals";
import { isSolemn } from "@/lib/photos";
import { SONGS, TUNE_NAMES } from "@/lib/sounds";
import { TEMPLATES } from "@/lib/templates";

const keys = Object.keys(MUSIC) as Music[];
const by = (id: string) => TEMPLATES.find((t) => t.id === id)!.card;
const dress = (occasion: string, design: string) => designsOf(FESTIVALS_INDEX.find((x) => x.id === occasion)!).find((t) => t.id === design)!.card;

const songs = (card: Parameters<typeof soundsFor>[0]) => soundsFor(card)!.songs.map((s) => s.title);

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
  it("gives every template and every occasion a tune", () => {
    for (const x of FESTIVALS_INDEX) for (const { card } of designsOf(x)) {
      expect(keys).toContain(card.music);
      const s = soundsFor(card)!;
      expect(s.music, `${x.id} on ${card.template}`).toBe(card.music);
    }
  });
  it("matches the day", () => {
    expect([by("ganpati").music, songs(by("ganpati"))[0]]).toEqual(["ganpati", "Deva Shree Ganesha"]);
    expect([by("garba-raat").music, songs(by("garba-raat"))[0]]).toEqual(["garba", "Chogada"]);
    expect(songs(by("onam"))[0]).toBe("Thiruvaavaniraavu");
    expect(songs(by("hanuman"))[0]).toBe("Shree Hanuman Chalisa");
  });
  it("keeps a borrowed design from bringing another day's music along", () => {
    expect([dress("diwali", "diwali-soiree").music]).toEqual(["diwali"]);
    expect(songs(dress("holika-dahan", "lohri-night"))[0]).toBe("Rang Barse");
    for (const t of designsOf(FESTIVALS_INDEX.find((x) => x.id === "raksha-bandhan")!)) expect(songs(t.card)[0]).toBe("Dhaagon Se Baandhaa");
  });
  it("stays quiet where music would hurt", () => {
    expect(by("muharram").music).toBe("none");
    for (const x of FESTIVALS_INDEX) for (const { card } of designsOf(x)) {
      if (x.id === "quran-khwani") expect(card.music).toBe("none");
      if (isSolemn(card) || x.id === "quran-khwani") expect(songs(card), x.id).toEqual([]);
    }
  });
  it("has no song twice", () => {
    const ids = Object.values(SONGS).map((s) => `${s.title} ${s.from}`);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
