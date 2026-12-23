import { describe, expect, it } from "vitest";
import { compose, revise } from "@/lib/composer";
import { briefOf, DESIGN_NAMES, directions, withFacts, type Facts } from "@/lib/directions";
import { DESIGNS } from "@/lib/card";
import { designsFor } from "@/lib/journey";
import { album } from "@/lib/photos";
import { TEMPLATES } from "@/lib/templates";

const blank: Facts = { occasion: "", about: "", names: "", date: "", time: "", venue: "", address: "" };
const four = (brief: string, seed: number) => directions(compose(brief, seed).card, brief, seed);

describe("four designs for one brief", () => {
  it("never repeats a design or a cover picture, and keeps the words", () => {
    for (const brief of ["Wedding of Priya and Rohan", "Myra turns 5", "Happy Diwali", "Eid Mubarak", "Launch of our store", "Merry Christmas"])
      for (let seed = 1; seed < 25; seed++) {
        const set = four(brief, seed);
        expect(set.length, brief).toBeGreaterThanOrEqual(3);
        expect(new Set(set.map((c) => c.design)).size).toBe(set.length);
        expect(new Set(set.map((c) => album(c).hero.key)).size, `${brief} ${seed}`).toBe(set.length);
        expect(new Set(set.map((c) => c.text.title)).size).toBe(1);
      }
  });
  it("keeps what was asked for by name", () => {
    for (let seed = 1; seed < 20; seed++) {
      const set = four("Birthday for Arjun, turning 30, with a neon sign, navy and gold", seed);
      expect(set[0].design).toBe("neon");
      expect(new Set(set.map((c) => JSON.stringify(c.palette))).size).toBe(1);
      expect(four("Wedding of Tara and Neil on the beach", seed).every((c) => c.world === "coast")).toBe(true);
    }
  });
  it("keeps materials where they belong", () => {
    for (let seed = 1; seed < 40; seed++) {
      for (const c of four("Prayer meet for Harish Menon", seed)) expect(["still", "press", "window"]).toContain(c.design);
      for (const c of four("Wedding of Priya and Rohan", seed)) expect(["neon", "balloons", "blocks", "news", "marquee", "court", "powder"]).not.toContain(c.design);
    }
  });
  it("shows new ones when asked for more", () => {
    const first = four("Wedding of Priya and Rohan", 3);
    const next = directions(first[0], "Wedding of Priya and Rohan", 9, 4, first.map((c) => c.design));
    expect(next.some((c) => first.some((f) => f.design === c.design))).toBe(false);
  });
});

describe("brief", () => {
  it("reads separate boxes and keeps them word for word", () => {
    const f = { ...blank, occasion: "Wedding", names: "Priya & Rohan", date: "14 Feb 2027, Sunday", venue: "Taj Lawns", address: "Hyderabad" };
    const card = withFacts(compose(briefOf(f), 4).card, f);
    expect(card.text).toMatchObject({ title: "Priya & Rohan", date: "14 Feb 2027, Sunday", venue: "Taj Lawns", address: "Hyderabad" });
    expect(compose(briefOf({ ...blank, occasion: "Birthday", names: "Myra" }), 4).card.text.title).toBe("Myra's Birthday");
  });
  it("understands every occasion offered as a button", () => {
    const names = { "Launch event": "Launch event", "Music night": "Music night", "Match day": "Match day", Puja: "Puja", "Thank you": "Thank you", Farewell: "Farewell" };
    for (const [say, want] of Object.entries(names)) expect(compose(`${say}.`).card.occasion).toBe(want);
  });
});

describe("designs", () => {
  it("are all named and used", () => {
    expect(Object.keys(DESIGN_NAMES).sort()).toEqual(Object.keys(DESIGNS).sort());
    expect(new Set(TEMPLATES.map((t) => t.card.design)).size).toBe(Object.keys(DESIGNS).length);
    for (const t of TEMPLATES) expect(designsFor(t.card), t.id).toContain(t.card.design);
  });
  it("change when named", () => {
    const card = compose("Wedding of Priya and Rohan").card;
    expect(revise(card, "write it in marigold petals").card.design).toBe("petals");
    expect(revise(card, "make it a magazine cover").card.design).toBe("magazine");
    expect(revise(card, "surprise me", 5).card.design).not.toBe(card.design);
  });
});

describe("pictures that suit the place and the faith", () => {
  it("reads the venue", () => {
    const at = (venue: string) => album({ ...compose("Party").card, text: { ...compose("Party").card.text, venue } }).venue.key;
    expect(["palmsdusk", "wetsand", "palmsunset", "seafoam", "goldensea"]).toContain(at("Cola Beach"));
    expect(["library", "gradlanterns"]).toContain(at("St Xavier's College"));
    expect(["templespire", "mandaptent", "mandapsky", "bell"]).toContain(at("Krishna Temple"));
  });
  it("keeps one faith's pictures out of another's card", () => {
    for (let seed = 1; seed < 40; seed++) {
      const all = (p: string) => { const a = album(compose(p, seed).card); return [a.hero, a.message, a.date, a.close, a.venue, ...a.moments, ...a.events].map((x) => x.key).join(" "); };
      expect(all("Nikah of Zoya and Rehan at Taj Lawns")).not.toMatch(/ganesh|durga|temple|mandap|diya|rangoli|church|champagne|cocktail/);
      expect(all("Church wedding of Clara and Joel")).not.toMatch(/ganesh|durga|temple|mandap|mosque|minaret|diya|henna/);
      expect(all("Ganesh puja at home")).not.toMatch(/church|vault|mosque|minaret/);
    }
  });
});
