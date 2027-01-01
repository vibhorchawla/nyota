import { describe, expect, it } from "vitest";
import { MOMENTS, restoreCard, sanitizeCard } from "@/lib/card";
import { revise } from "@/lib/composer";
import { timelineOf } from "@/lib/engine/film";
import { fill } from "@/lib/fill";
import { templateById, TEMPLATES } from "@/lib/templates";

const blank = { about: "", names: "Priya and Rohan", date: "", time: "", venue: "", address: "" };
describe("3D moments", () => {
  it("gives every template one that no other template has", () => {
    const used = TEMPLATES.map((t) => t.card.moment);
    expect(used).not.toContain("none");
    expect(new Set(used).size).toBe(TEMPLATES.length);
    expect(TEMPLATES.length).toBe(Object.keys(MOMENTS).length - 1);
  });
  it("leaves the venue flight to people who add venue photos", () => {
    for (const t of TEMPLATES) expect(t.card.place).toEqual([]);
    const t = templateById("rose-gate")!;
    const kinds = (c: typeof t.card) => timelineOf(c).scenes.map((s) => s.kind);
    expect(kinds(fill(t, blank, []))).toContain("moment");
    expect(kinds(fill(t, blank, []))).not.toContain("place");
    expect(kinds(fill(t, blank, [], [{ kind: "front", photo: "stepgate" }]))).toContain("place");
  });
  it("leaves older cards as they were, and takes the moment out when asked", () => {
    const { moment: _, ...old } = templateById("noor")!.card;
    void _;
    expect(restoreCard(old, templateById("noor")!.card).moment).toBe("none");
    expect(sanitizeCard({ ...old, moment: "constructor" as never }, templateById("noor")!.card).moment).toBe("jaali");
    expect(revise(templateById("noor")!.card, "remove the 3D moment").card.moment).toBe("none");
  });
  it("keeps the depth read from a photo, and nothing that isn't a picture", () => {
    const depth = "data:image/jpeg;base64,/9j/4AAQ";
    const base = templateById("noor")!.card;
    expect(sanitizeCard({ ...base, place: [{ kind: "front", photo: "stepgate", depth }] }, base).place[0].depth).toBe(depth);
    expect(sanitizeCard({ ...base, place: [{ kind: "front", photo: "stepgate", depth: "https://evil.test/x.jpg" }] }, base).place[0].depth).toBeUndefined();
  });
});
