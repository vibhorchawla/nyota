import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOMENTS, sanitizeCard, TEXT_LIMITS, type TextKey } from "@/lib/card";
import { album } from "@/lib/photos";
import { GROUPS, templateById, TEMPLATES } from "@/lib/templates";

const big = ["opener", "moment", "design"] as const;
const cards = TEMPLATES.map((t) => ({ id: t.id, ...t.card }));

describe("a hundred templates", () => {
  it("have their own id, name and cover photo", () => {
    expect(TEMPLATES.length).toBe(100);
    for (const of of [TEMPLATES.map((t) => t.id), TEMPLATES.map((t) => t.name), cards.map((c) => c.backdrop), cards.map((c) => album(c).hero.key)]) expect(new Set(of).size).toBe(100);
    for (const g of GROUPS) expect(TEMPLATES.filter((t) => t.group === g).length, g).toBeGreaterThan(2);
  });
  it("never share two of their opening, 3D moment and design", () => {
    const clash: string[] = [];
    cards.forEach((a, i) => cards.slice(i + 1).forEach((b) => {
      const same = big.filter((k) => a[k] === b[k]);
      if (same.length > 1) clash.push(`${a.id} + ${b.id}: ${same}`);
    }));
    expect(clash).toEqual([]);
  });
  it("spread every opening, moment and design around", () => {
    const over: string[] = [];
    for (const [k, most] of [["opener", 3], ["moment", 3], ["design", 6]] as const) for (const v of new Set(cards.map((c) => c[k]))) {
      const n = cards.filter((c) => c[k] === v).length;
      if (n > most) over.push(`${k} ${v}: ${n}`);
    }
    expect(over).toEqual([]);
    expect(new Set(cards.map((c) => c.moment)).size).toBe(Object.keys(MOMENTS).length - 1);
  });
  it("fit their words on the card, as written", () => {
    for (const t of TEMPLATES) {
      for (const k of Object.keys(TEXT_LIMITS) as TextKey[]) expect([...t.card.text[k]].length, `${t.id} ${k}`).toBeLessThanOrEqual(TEXT_LIMITS[k]);
      expect(sanitizeCard(t.card, t.card).text, t.id).toEqual(t.card.text);
    }
  });
  it("have finished pictures for the gallery", () => {
    for (const t of TEMPLATES) expect(existsSync(`public/stills/${t.id}.webp`), t.id).toBe(true);
    // the ways in on the home page rest on the closed card, and each must show the opening it names
    for (const [, opener, from] of readFileSync("src/components/Openings.tsx", "utf8").matchAll(/opener: "(\w+)".*from: "([\w-]+)"/g)) {
      expect(templateById(from)?.card.opener, from).toBe(opener);
      expect(existsSync(`public/stills/${from}-closed.webp`), from).toBe(true);
    }
  });
});
