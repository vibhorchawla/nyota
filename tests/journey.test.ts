import { describe, expect, it } from "vitest";
import { DATES, NOTES, OPENERS, sanitizeCard, SHOWS } from "@/lib/card";
import { compose, revise } from "@/lib/composer";
import { newJourney } from "@/lib/journey";
import { album } from "@/lib/photos";
import { TEMPLATES } from "@/lib/templates";

const cards = TEMPLATES.map((t) => t.card);
const path = (c: (typeof cards)[number]) => [c.opener, c.journey.note, c.journey.date, c.journey.shows, c.journey.first].join();

describe("templates", () => {
  it("each have their own way through and their own cover", () => {
    expect(new Set(cards.map((c) => [c.opener, c.journey.note, c.journey.date].join())).size).toBe(cards.length);
    expect(new Set(cards.map((c) => album(c).hero.key)).size).toBe(cards.length);
  });
  it("between them use every opening and every reveal", () => {
    expect(new Set(cards.map((c) => c.opener)).size).toBe(Object.keys(OPENERS).length);
    expect(new Set(cards.map((c) => c.journey.note)).size).toBe(Object.keys(NOTES).length);
    expect(new Set(cards.map((c) => c.journey.date)).size).toBe(Object.keys(DATES).length);
    expect(new Set(cards.map((c) => c.journey.shows)).size).toBe(Object.keys(SHOWS).length);
  });
  it("never lean on one opening", () => {
    for (const o of Object.keys(OPENERS)) expect(cards.filter((c) => c.opener === o).length, o).toBeLessThanOrEqual(2);
  });
});

describe("a new draw", () => {
  const brief = "Wedding of Priya and Rohan on 14 February 2027 at Taj Lawns, 7 pm";
  it("gives the same brief a different card each time, with the same facts", () => {
    const made = Array.from({ length: 30 }, (_, i) => compose(brief, i + 1).card);
    expect(new Set(made.map(path)).size).toBeGreaterThan(24);
    expect(new Set(made.map((c) => c.world)).size).toBeGreaterThan(1);
    for (const c of made) expect(c.text).toMatchObject({ title: "Priya & Rohan", date: "14 February 2027", venue: "Taj Lawns", time: "7 pm" });
  });
  it("never plays the same trick twice in one card", () => {
    for (const c of cards) for (let s = 1; s < 60; s++) {
      const { opener, journey } = newJourney(c, s);
      expect(new Set([opener, journey.note, journey.date]).size, `${c.occasion} ${s}`).toBe(3);
    }
  });
  it("stays quiet at a memorial", () => {
    for (let s = 1; s < 60; s++) {
      const { card } = compose("Prayer meet for Harish Menon, 17 January 2027 at 5 pm", s);
      expect(["ripple", "flame", "clouds", "mist"]).toContain(card.opener);
      expect(["words", "lamps", "hold", "mist"]).toContain(card.journey.note);
      expect(["lamps", "petals", "tear"]).toContain(card.journey.date);
    }
  });
  it("keeps what was asked for", () => {
    for (let s = 1; s < 20; s++) {
      const { card } = compose(`${brief}. Open with a sealed scroll, the note on a polaroid, and a departure board for the date`, s);
      expect([card.opener, card.journey.note, card.journey.date]).toEqual(["scroll", "develop", "flaps"]);
    }
  });
});

describe("changing the way through", () => {
  const card = compose("Birthday party for Myra turning 5 on 20 February 2027", 5).card;
  it.each(["surprise me", "make it something new", "give it a different opening"])("%s", (say) => {
    const r = revise(card, say, 11);
    expect(r.changed).toEqual(["a new design, opening and reveals"]);
    expect(r.card.opener).not.toBe(card.opener);
    expect(r.card.text).toEqual(card.text);
  });
  it("shuffles library pictures but not the maker's own cover", () => {
    const mine = "data:image/jpeg;base64,/9j/AAAA";
    expect(revise({ ...card, backdrop: "cake" }, "different photos please", 99)).toMatchObject({ changed: ["photos"], card: { seed: 99, backdrop: undefined } });
    expect(revise({ ...card, backdrop: mine }, "shuffle the photos", 99).card.backdrop).toBe(mine);
  });
  it("takes one named reveal and leaves the rest", () => {
    const r = revise({ ...card, journey: { ...card.journey, date: "tear" } }, "pop the balloons for the date", 3);
    expect(r.card.journey).toEqual({ ...card.journey, date: "balloons" });
    expect(r.card.world).toBe(card.world);
  });
});

it("refuses reveals that don't exist", () => {
  const c = sanitizeCard({ ...cards[0], journey: { note: "__proto__", date: "explode", shows: 4 }, seed: "x" }, cards[0]);
  expect(c.journey).toEqual(cards[0].journey);
  expect(c.seed).toBe(cards[0].seed);
});
it("fills in a way through for cards saved before there was a choice", () => {
  const old: Record<string, unknown> = { ...cards[0] };
  delete old.journey;
  delete old.seed;
  expect(sanitizeCard(old, cards[0]).journey).toEqual(cards[0].journey);
});
