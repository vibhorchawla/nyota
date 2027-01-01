import { describe, expect, it } from "vitest";
import { courseOf, throughAt, wordsAfter } from "@/lib/engine/portals";

describe("the flight through the arches", () => {
  for (const n of [1, 2, 3, 4]) for (const tall of [true, false]) it(`goes through the middle of all ${n}, ${tall ? "upright" : "wide"}`, () => {
    for (let g = 0; g < n; g++) {
      const { from } = courseOf(n, throughAt(n, g), tall, 1.75);
      expect(from[2]).toBeCloseTo(-9 * g, 3);
      expect(Math.abs(from[0])).toBeLessThan(0.05);
      expect(from[1]).toBeCloseTo(1.75, 1);
    }
  });
  it("never turns back or jumps", () => {
    let last = courseOf(3, 0, false, 1.75).from;
    for (let k = 0.002; k <= 1; k += 0.002) {
      const { from } = courseOf(3, k, false, 1.75);
      expect(from[2]).toBeLessThanOrEqual(last[2] + 1e-9);
      expect(Math.hypot(from[0] - last[0], from[1] - last[1], from[2] - last[2])).toBeLessThan(0.15);
      last = from;
    }
  });
  it("brings the words up after the last arch, with time to read them", () => {
    for (const n of [1, 2, 3, 4]) { expect(wordsAfter(n)).toBeGreaterThan(throughAt(n, n - 1)); expect(wordsAfter(n)).toBeLessThan(0.9); }
  });
});
