import { describe, expect, it } from "vitest";
import { compose, revise } from "@/lib/composer";
import { TEMPLATES } from "@/lib/templates";

const FULL = "Wedding invitation for Priya and Rohan on 14 Feb 2027 at Taj Lawns, Banjara Hills, Hyderabad, 7 pm onwards. Emerald green and gold. Mehendi on 12 Feb 4 pm at Poolside, Sangeet on 13 Feb 7 pm at Durbar Hall, Reception on 14 Feb 8 pm";

describe("compose", () => {
  it("reads names, date, place, time and functions", () => {
    const { card } = compose(FULL);
    expect(card.text).toMatchObject({ title: "Priya & Rohan", date: "14 February 2027", venue: "Taj Lawns", address: "Banjara Hills, Hyderabad", time: "7 pm onwards", monogram: "P&R" });
    expect(card.events).toEqual([
      { name: "Mehendi", when: "12 Feb, 4 pm", where: "Poolside" },
      { name: "Sangeet", when: "13 Feb, 7 pm", where: "Durbar Hall" },
      { name: "Reception", when: "14 Feb, 8 pm", where: "" },
    ]);
  });
  it("understands lower case and Hindi names", () => {
    expect(compose("wedding of rohan and priya on the beach in Goa").card).toMatchObject({ world: "coast", text: { title: "Rohan & Priya", address: "Goa" } });
    expect(compose("मेरे भाई की शादी का निमंत्रण, अमित और नेहा").card.text.title).toBe("अमित & नेहा");
  });
  it("does not mistake extras for an address", () => {
    expect(compose("Birthday for my daughter Myra turning 5, 4 pm at Jumping Jacks, balloons and confetti").card.text).toMatchObject({ title: "Myra Turns 5", venue: "Jumping Jacks", address: "" });
    expect(compose("Dad's 60th birthday dinner at The Oberoi, 3 May").card.text).toMatchObject({ title: "Dad Turns 60", venue: "The Oberoi", address: "" });
  });
  it("tells a greeting from an invitation", () => {
    expect(compose("Happy Diwali greeting from the Sharma family").card).toMatchObject({ rsvp: false, text: { signoff: "With love, the Sharma family" } });
    expect(compose("Diwali party at our house on 30 October 8 pm").card.rsvp).toBe(true);
  });
  it("never passes a template's sample facts off as the user's", () => {
    for (const t of TEMPLATES) {
      const { card } = compose(`${t.card.occasion} card`);
      expect([card.text.date, card.text.venue, card.text.address, card.events.length]).toEqual(["", "", "", 0]);
      for (const o of TEMPLATES) if (o.card.text.title.includes("&")) expect(card.text.title).not.toBe(o.card.text.title);
    }
  });
});

describe("revise", () => {
  const card = compose(FULL).card;
  it.each([
    ["make it navy and gold", "colours"], ["use piano music", "music"], ["falling snow please", "particles"], ["change the venue to ITC Kohenur", "venue"],
    ["remove events", "removed events"], ["beach scene please", "scene"], ["date is 5 May 2027", "date"], ["make it darker", "darker colours"],
  ])("%s", (say, change) => {
    const r = revise(card, say);
    expect(r.changed).toEqual([change]);
    if (change !== "venue") expect(r.card.text.venue).toBe("Taj Lawns");
  });
  it("admits when it did not understand", () => expect(revise(card, "gibberish please").changed).toEqual([]));
});

it("treats a shade and its family as one colour", () => {
  const { palette } = compose("wedding for Priya and Rohan, emerald green and gold").card;
  expect(palette.bloom[1]).toBe("#fbe6cf");
  expect(palette.foil).toBe("#e3b04b");
});
