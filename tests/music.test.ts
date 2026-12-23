import { expect, it } from "vitest";
import { renderMusic } from "@/lib/audio/music";
import { MUSIC, type Music } from "@/lib/card";

it.each(Object.keys(MUSIC) as Music[])("%s is audible, balanced and never clips", (track) => {
  const { L, R } = renderMusic(track, 12, { opening: 1.2, cuts: [5] });
  let peak = 0, sum = 0, dc = 0, side = 0;
  for (let i = 0; i < L.length; i++) {
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    sum += L[i] * L[i];
    side += R[i] * R[i];
    dc += L[i];
  }
  const rms = Math.sqrt(sum / L.length);
  expect(Number.isFinite(sum + side)).toBe(true);
  expect(peak).toBeLessThan(0.95);
  expect(rms).toBeGreaterThan(0.02);
  expect(Math.abs(dc / L.length)).toBeLessThan(0.01);
  expect(sum / side).toBeGreaterThan(0.4);
  expect(sum / side).toBeLessThan(2.5);
});
