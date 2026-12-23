import { expect, it } from "vitest";
import { contrast, mix, parseDate, restoreCard, sanitizeCard } from "@/lib/card";
import { TEMPLATES } from "@/lib/templates";

const base = TEMPLATES[0].card;
it("survives junk from a model or a client", () => {
  for (const junk of [null, 7, "x", [], { palette: 3, text: [], events: {}, photos: "no" }]) expect(sanitizeCard(junk, base).text.title).toBe(base.text.title);
  const c = sanitizeCard({ world: "constructor", opener: "<script>", photos: ["https://evil.test/a.png", "data:image/svg+xml;base64,AAAA"], backdrop: "javascript:1", text: { title: "x".repeat(900) }, palette: { sky: ["red", "url(x)", "#12"] } }, base);
  expect([c.world, c.opener, c.photos.length, c.backdrop]).toEqual([base.world, base.opener, 0, undefined]);
  expect(c.text.title.length).toBe(60);
  expect(c.palette.sky).toEqual(base.palette.sky);
});
it("forces lettering to stay readable", () => {
  const c = sanitizeCard({ palette: { sky: ["#ffffff", "#ffffff", "#ffffff"], ink: "#fffffe", paper: "#ffffff", paperInk: "#fefefe" } }, base);
  expect(contrast(c.palette.ink, mix(c.palette.sky[0], c.palette.sky[1], 0.7))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(c.palette.paperInk, c.palette.paper)).toBeGreaterThanOrEqual(6);
});
it("reads dates", () => {
  for (const d of ["26 August 2027", "Aug 26th, 2027", "2027-08-26"]) expect(parseDate(d)?.toDateString()).toBe("Thu Aug 26 2027");
  expect(parseDate("someday")).toBeNull();
});
it("ships valid templates with unique ids", () => {
  expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
  for (const t of TEMPLATES) expect(sanitizeCard(t.card, base).text, t.id).toEqual(t.card.text);
});

it("does not give a saved card the base card's cover when it has none of its own", () => {
  const base = TEMPLATES[0].card;
  const saved = JSON.parse(JSON.stringify({ ...base, backdrop: undefined, seed: 42 }));
  expect(restoreCard(saved, base).backdrop).toBeUndefined();
  expect(restoreCard(saved, base).seed).toBe(42);
  expect(restoreCard("nonsense", base).text.title).toBe(base.text.title);
});
