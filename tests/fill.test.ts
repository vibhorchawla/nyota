import { describe, expect, it } from "vitest";
import { fill } from "@/lib/fill";
import { TEMPLATES } from "@/lib/templates";

describe("a template with someone's own names", () => {
  it("carries nothing over from the sample people", () => {
    const facts = { about: "", names: "Leela and Omar", date: "", time: "", venue: "", address: "" };
    for (const t of TEMPLATES) {
      const c = fill(t, facts, []);
      const all = JSON.stringify([c.text, c.events]).replace("Esho he Boishakh", "");
      expect(all, t.id).toContain("Leela & Omar");
      if (!["nari", "easter-light"].includes(t.id)) expect(all, t.id).not.toMatch(/\b(Ananya|Riya|Vihaan|Shreya|Myra|Arjun|Harish|Mehta|Souza|Iyer|Sunita|Aanya|Zoya|Meera|Clara|Isha|Tara|Naina|Forma|1948|Turns 30|him|his|he|her|she|twenty-five)\b/i);
      for (const k of ["date", "time", "venue", "address"] as const) expect(c.text[k]).toBe("");
      expect(c.events.every((e) => !e.when && !e.where)).toBe(true);
    }
  });
});
