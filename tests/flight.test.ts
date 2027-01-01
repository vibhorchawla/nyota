import { describe, expect, it } from "vitest";
import { lightCard, restoreCard, sanitizeCard, type PlaceKind } from "@/lib/card";
import { inOrder, legsOf, viewOf, wordsAt } from "@/lib/engine/flight";
import { timelineOf } from "@/lib/engine/film";
import { depthAt, edges, skyOf, spread, vanishing, type Far } from "@/lib/engine/space";
import { fill } from "@/lib/fill";
import { templateById, TEMPLATES } from "@/lib/templates";
import { swapMedia } from "@/lib/upload";

const KINDS: PlaceKind[] = ["above", "front", "inside", "detail"];
const PIC = "data:image/jpeg;base64,/9j/AAAA";
const paint = (w: number, h: number, at: (x: number, y: number) => number[]) => {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) data.set([...at(x, y), 255], (y * w + x) * 4);
  return { data, width: w, height: h };
};

describe("depth from a flat photo", () => {
  it("is nearest at the edges of a hall and furthest where it leads", () => {
    const far: Far = [0.6, 0.45];
    expect(depthAt("inside", far, 0.6, 0.45)).toBeCloseTo(6);
    for (const [u, v] of [[0, 0.45], [1, 0.45], [0.6, 0], [0.6, 1]]) expect(depthAt("inside", far, u, v)).toBeCloseTo(1, 1);
  });
  it("lays the ground out towards the viewer in front of a building", () => {
    expect(depthAt("front", [0.5, 0.5], 0.5, 1)).toBeCloseTo(1);
    expect(depthAt("front", [0.5, 0.5], 0.5, 0.2)).toBeGreaterThan(4);
  });
  it("stays finite and in front of the camera everywhere", () => {
    for (const k of KINDS) for (const far of [[0.05, 0.05], [0.5, 0.5], [0.95, 0.95]] as Far[]) for (let u = 0; u <= 1; u += 0.1) for (let v = 0; v <= 1; v += 0.1) {
      const z = depthAt(k, far, u, v);
      expect(z).toBeGreaterThan(0.9);
      expect(z).toBeLessThan(7);
    }
  });
  it("finds where the lines of a corridor meet", () => {
    const [cx, cy] = [0.62 * 180, 0.42 * 120];
    const [u, v] = vanishing(paint(180, 120, (x, y) => Array(3).fill(Math.floor((Math.atan2(y - cy, x - cx) * 12) / Math.PI) % 2 ? 210 : 50)), [0.5, 0.5]);
    expect(Math.abs(u - 0.62)).toBeLessThan(0.07);
    expect(Math.abs(v - 0.42)).toBeLessThan(0.07);
  });
  it("finds the nearest and furthest around every point", () => {
    const [w, h] = [17, 11];
    const d = Float32Array.from({ length: w * h }, (_, i) => ((i * 7919) % 101) / 101);
    for (const r of [1, 2, 3, 6, 12]) for (const most of [true, false]) {
      const got = spread({ d, w, h }, r, most);
      for (let i = 0; i < d.length; i++) {
        const near: number[] = [];
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const [a, b] = [(i % w) + x, Math.floor(i / w) + y]; if (a >= 0 && b >= 0 && a < w && b < h) near.push(d[b * w + a]); }
        expect(got[i]).toBe(most ? Math.max(...near) : Math.min(...near));
      }
    }
  });
  it("tells ground running towards the camera from the edge of something", () => {
    const [w, h] = [40, 40];
    const at = (f: (x: number, y: number) => number) => Float32Array.from({ length: w * h }, (_, i) => f(i % w, Math.floor(i / w)));
    for (const r of [3, 6]) {
      const mid = 20 * w + 20;
      expect(edges({ d: at((_, y) => y * 0.024), w, h }, r)[mid]).toBe(0);
      expect(edges({ d: at((x) => (x < 20 ? 0.2 : 0.5)), w, h }, r)[mid]).toBeGreaterThan(0.9);
      expect(edges({ d: at((x) => (x < 20 ? 0.2 : 0.5)), w, h }, r)[mid + 12]).toBe(0);
    }
  });
  it("separates sky from building, and reports none indoors", () => {
    const sky = skyOf(paint(60, 60, (x, y) => (y < 20 || (x < 15 && y < 40) ? [120, 170, 235] : [150, 90, 50])))!;
    expect(sky[5 * 60 + 30]).toBe(1);
    expect(sky[30 * 60 + 5]).toBe(1);
    expect(sky[40 * 60 + 30]).toBe(0);
    expect(skyOf(paint(60, 60, () => [130, 80, 40]))).toBeNull();
    // a cream marble ceiling is not a bright sky
    expect(skyOf(paint(60, 60, (_, y) => (y < 30 ? [228, 218, 205] : [90, 60, 50])))).toBeNull();
  });
});

describe("the flight", () => {
  it("has no gaps, whichever photos are given", () => {
    for (let m = 1; m < 16; m++) {
      const kinds = KINDS.filter((_, i) => m & (1 << i));
      const legs = legsOf(kinds);
      expect(legs[0].from).toBe(0);
      expect(legs.at(-1)!.to).toBeCloseTo(1);
      for (let i = 1; i < legs.length; i++) expect(legs[i].from).toBeLessThan(legs[i - 1].to);
      expect(wordsAt(kinds)).toBeGreaterThan(legs.at(-1)!.from);
      expect(wordsAt(kinds)).toBeLessThan(0.9);
    }
  });
  it("never backs away, and ends level with the picture", () => {
    for (const nth of [0, 1, 2]) for (const last of [true, false]) for (const kind of KINDS) for (const wide of [0.46, 1, 1.9]) for (const sky of [false, true]) {
      let z = -1;
      for (let p = 0; p <= 1.001; p += 0.05) {
        const v = viewOf({ kind, far: [0.5, 0.5], ratio: 1.5, sky, reach: 5, clear: 2, calm: 1 }, Math.min(1, p), wide, 0, true, { nth, last, bold: 1 });
        expect(v.z).toBeGreaterThanOrEqual(z);
        expect(v.z).toBeLessThan(5);
        z = v.z;
      }
      expect(Math.abs(viewOf({ kind, far: [0.5, 0.5], ratio: 1.5, sky, reach: 5, clear: 2, calm: 1 }, 1, wide, 0, true, { nth, last, bold: 1 }).oy)).toBeLessThan(0.01);
    }
  });
});

describe("venue photos on a card", () => {
  const base = templateById("rang-mahal")!.card;
  it("keeps one good picture of each kind and drops the rest", () => {
    const got = sanitizeCard({ ...base, place: [{ kind: "inside", photo: PIC, far: [0.4, 2] }, { kind: "inside", photo: PIC }, { kind: "roof", photo: PIC }, { kind: "toString", photo: PIC }, { kind: "front", photo: "javascript:x" }, { kind: "above", photo: PIC, far: [0.4, 0.3] }] }, base).place;
    expect(got).toEqual([{ kind: "inside", photo: PIC }, { kind: "above", photo: PIC, far: [0.4, 0.3] }]);
    expect(inOrder(got).map((s) => s.kind)).toEqual(["above", "inside"]);
  });
  it("never lends one card's sample venue to another", () => {
    const { place: _, ...old } = base;
    void _;
    expect(restoreCard(old, base).place).toEqual([]);
    for (const t of TEMPLATES) expect(fill(t, { about: "", names: "Priya", date: "", time: "", venue: "", address: "" }, []).place).toEqual([]);
    expect(lightCard(base).place).toEqual([]);
  });
  it("uploads each venue photo and adds one scene to the film", async () => {
    const card = { ...base, place: [{ kind: "front" as const, photo: PIC, far: [0.5, 0.4] as Far }] };
    expect((await swapMedia(card, async () => "/api/x")).place).toEqual([{ kind: "front", photo: "/api/x", far: [0.5, 0.4] }]);
    expect(timelineOf(card).scenes.filter((s) => s.kind === "place")).toHaveLength(1);
    expect(timelineOf({ ...card, place: [] }).scenes.some((s) => s.kind === "place")).toBe(false);
  });
});
