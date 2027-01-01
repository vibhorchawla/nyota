import { describe, expect, it } from "vitest";
import { compose, revise } from "@/lib/composer";
import { DESIGN_NAMES } from "@/lib/directions";
import { DESIGNS } from "@/lib/card";
import { designsFor } from "@/lib/journey";
import { album } from "@/lib/photos";
import { TEMPLATES } from "@/lib/templates";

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
