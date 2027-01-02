import { describe, expect, it } from "vitest";
import { bestPart, loudness } from "@/lib/audio/hook";
import { playSound, type Sound } from "@/lib/audio/soundtrack";
import { restoreCard, sanitizeCard } from "@/lib/card";
import { timelineOf } from "@/lib/engine/film";
import { SONGS } from "@/lib/sounds";
import { TEMPLATES } from "@/lib/templates";

const RATE = 11025;
type Part = { s: number; chords: number[][]; v: number };
/** A plain song: chords changing every two seconds, with a pulse each half second. */
function song(parts: Part[]) {
  const out = new Float32Array(parts.reduce((n, p) => n + p.s, 0) * RATE);
  let at = 0;
  for (const p of parts) {
    for (let i = 0; i < p.s * RATE; i++) {
      const t = i / RATE, chord = p.chords[Math.floor(t / 2) % p.chords.length];
      let v = 0;
      for (const n of chord) v += Math.sin(2 * Math.PI * 440 * 2 ** ((n - 9) / 12) * t);
      out[at + i] = (v / chord.length) * p.v * (0.6 + 0.4 * Math.exp(-6 * (t % 0.5)));
    }
    at += p.s * RATE;
  }
  return out;
}
const C = [0, 4, 7], F = [5, 9, 12], G = [7, 11, 14], A = [-3, 0, 4], D = [2, 5, 9], E = [4, 8, 11];
const intro = { s: 12, chords: [A], v: 0.15 }, verse = { s: 24, chords: [A, D, A, E], v: 0.35 }, chorus = { s: 20, chords: [C, G, F, G], v: 0.8 }, bridge = { s: 16, chords: [D, E], v: 0.45 };

describe("finding the main line of an uploaded song", () => {
  it("lands on the first chorus", () => {
    expect(Math.abs(bestPart(song([intro, verse, chorus, verse, chorus, bridge, chorus]), RATE) - 36)).toBeLessThan(1);
  });
  it("isn't fooled by a loud stretch that never comes back", () => {
    expect(Math.abs(bestPart(song([{ s: 14, chords: [E, D], v: 0.7 }, verse, chorus, bridge, chorus]), RATE) - 38)).toBeLessThan(1);
  });
  it("starts a short clip, or silence, at the beginning or somewhere real", () => {
    expect(bestPart(song([{ s: 15, chords: [C], v: 0.5 }]), RATE)).toBe(0);
    const t = bestPart(new Float32Array(60 * RATE), RATE);
    expect(t).toBeGreaterThanOrEqual(0);
    expect(t).toBeLessThan(60);
  });
  it("draws loudness between 0 and 1", () => {
    const v = loudness(song([intro, chorus]), 32);
    expect(v).toHaveLength(32);
    expect(Math.max(...v)).toBe(1);
    expect(v[0]).toBeLessThan(0.4);
  });
});

describe("the main line and the names", () => {
  const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const play = (sound: Sound, t: number, tpl = TEMPLATES[0]) => {
    const calls: number[][] = [];
    const node = { connect: (n: unknown) => n, disconnect() {} };
    const ctx = { currentTime: 10, destination: {}, createGain: () => ({ ...node, gain: param() }), createBufferSource: () => ({ ...node, start: (...a: number[]) => calls.push(a), stop() {} }) };
    playSound(ctx as unknown as BaseAudioContext, sound, timelineOf(tpl.card), t, true);
    return calls[0];
  };
  it("meet, whether the card is opened by a guest or filmed from the start", () => {
    for (const tpl of TEMPLATES) {
      const tl = timelineOf(tpl.card), names = tl.scenes[1].start;
      for (const line of [0, 2, 7]) for (const t of [0, tl.hold, names + 3]) {
        const [when, at] = play({ bed: { duration: 60 } as AudioBuffer, line }, t, tpl);
        // the clip's `line` second sounds when the film reaches the names
        expect(when - 10 + (line - at)).toBeCloseTo(names - t, 5);
      }
    }
  });
  it("leave room for a film song to lead in on every template", () => {
    for (const tpl of TEMPLATES) { const tl = timelineOf(tpl.card); expect(tl.scenes[1].start - tl.hold).toBeLessThan(7); }
  });
  it("film songs say where the line begins only in sensible places", () => {
    for (const s of Object.values(SONGS)) if (s.at !== undefined) { expect(s.at).toBeGreaterThan(4); expect(s.at).toBeLessThan(180); }
  });
  it("survive saving, and nothing else gets through", () => {
    const base = TEMPLATES[0].card, id = "abcdefghijk", song = "data:audio/mp4;base64,AAAA";
    const back = restoreCard(JSON.parse(JSON.stringify({ ...base, song, songAt: 6.5, songName: "Ours", tube: { id, title: "T", from: "F", at: 49.4, opens: true } })), base);
    expect([back.songAt, back.songName, back.tube]).toEqual([6.5, "Ours", { id, title: "T", from: "F", at: 49.4, opens: true }]);
    const bad = sanitizeCard({ ...base, song: undefined, songAt: 5, songName: "x", tube: { id, title: "T", from: "F", at: "9", opens: "yes" } }, base);
    expect([bad.songAt, bad.songName, bad.tube]).toEqual([undefined, undefined, { id, title: "T", from: "F" }]);
  });
});
