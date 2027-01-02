/** Birthdays, Christmas, New Year, parties, and the quiet ones. The old tunes here are in the public domain. */
import { POP, TABLA, type Tune } from "./tunes-north.ts";

export const WORLD: Record<string, Tune> = {
  // Happy Birthday To You (1893): played straight, then with the band
  birthday: { bpm: 126, beats: 3, bars: 24, intro: 2, sa: 65, space: "room", play(k) {
    const song = "D, - P, - S - | N, - - - P, - P, | D, - P, - R - | S - - - P, - P, | P - G - S - | N, - D, - m - m | G - S - R - | S - - - P, - P,";
    // the two upbeat notes sit at the end of the bar before
    k.arp("musicbox", "S:M P,:7", "0 . 1 . 2 .", { on: "in", gain: 0.5, rev: 0.3, oct: 1 });
    const line = song.replace(/- P, - P,/g, "- P, P,").replace(/- m - m/, "- m m");
    const p = "S:M P,:7 P,:7 S:M S:M m,:M S:M/S:M/P,:7 S:M";
    k.play("musicbox", line, { on: "0-7", gain: 0.72, oct: 1, rev: 0.34, ring: 0.6 });
    k.sing("whistle", line, { on: "8-15", gain: 0.5, oct: 1, rev: 0.25 });
    k.sing("brass", line, { on: "16-23", gain: 0.56, players: 4, spread: 10, rev: 0.22 });
    k.play("glock", line, { on: "16-23", gain: 0.4, oct: 1, rev: 0.3, pan: 0.3 });
    k.strum("ukulele", p, "D.DUDU", { on: "0-23", gain: 0.27, pan: -0.3, rev: 0.14 });
    k.beat({ ...POP, k: "kick:.9" }, "k.....", { on: "8-23", gain: 0.62, rev: 0.04 });
    k.beat({ c: "crowd", s: "snap" }, "..c.c.", { on: "8-23", gain: 0.34, rev: 0.16 });
    k.beat(POP, "x.xxx.", { on: "4-23", gain: 0.2, pan: 0.3 });
    k.bass("upright", p, "1-5-5-", { on: "4-23", gain: 0.56 });
    k.choir("brass", p, { on: "20-23", gain: 0.24, players: 2, rev: 0.25, oct: -1 });
  } },
  // Jingle Bells (1857)
  bells: { bpm: 108, beats: 4, bars: 16, intro: 2, sa: 65, space: "hall", play(k) {
    const song = "G G G - G G G - | G P S -R G - - - | m m m -m m G G GG | G R R G R - P - | G G G - G G G - | G P S -R G - - - | m m m -m m G G GG | P P m R S - - -", p = "S:M S:M m,:M/S:M R:7/P,:7 S:M S:M m,:M/S:M P,:7/S:M";
    k.beat({ s: "sleigh", S: "sleigh:1.3" }, "S.s.s.s.S.s.s.s.", { on: "in,all", gain: 0.24, rev: 0.28 });
    k.arp("glock", "S:M P,:7", "0 2 3 4 5 4 3 2", { on: "in", gain: 0.4, rev: 0.4, oct: 1 });
    k.play("glock", song, { on: "0-7", gain: 0.66, rev: 0.4, oct: 1 });
    k.play("tubular", "S _ _ _ | G _ _ _ | m _ _ _ | R _ P _", { on: "8-15", gain: 0.3, rev: 0.45 });
    k.sing("violin", song, { on: "8-15", gain: 0.62, players: 6, rev: 0.36 });
    k.sing("brass", "_ _ _ _ _ _ _ _ | _ _ _ _ G - P - | _ _ _ _ _ _ _ _ | _ _ _ _ R P R' -", { on: "8-15", gain: 0.42, players: 3, rev: 0.3, pan: -0.25 });
    k.strum("guitar", p, "D...U.D...D.U.DU", { gain: 0.34, pan: -0.35, rev: 0.16 });
    k.bass("upright", p, "1...5...1...5...", { gain: 0.6 });
    k.beat({ b: "brush", k: "kicksoft" }, "k...b...k...b.b.", { on: "0-15", gain: 0.5, rev: 0.14 });
    k.choir("aah", p, { on: "8-15", gain: 0.28, rev: 0.45, players: 4 });
  } },
  // Silent Night (1818)
  carol: { bpm: 96, beats: 6, bars: 12, intro: 1, sa: 60, space: "temple", play(k) {
    const song = "P - - D P - G - - - - - | P - - D P - G - - - - - | R' - - - R' - N - - - - - | S' - - - S' - P - - - - - | D - - - D - S' - - N D - | P - - D P - G - - - - - | D - - - D - S' - - N D - | P - - D P - G - - - - - | R' - - - R' - m' - - R' N - | S' - - - - - G' - - - - - | S' - P - G - P - - m R - | S - - - - - - - - - _ _", p = "S:M S:M P,:7 S:M m,:M S:M m,:M S:M P,:7 S:M S:M/P,:7 S:M";
    k.arp("harp", "S:M", "0 2 3 4 5 4", { on: "in", gain: 0.5, rev: 0.45, ring: 1 });
    k.play("softpiano", song, { on: "0-11", gain: 0.56, rev: 0.4, ring: 0.5 });
    k.arp("harp", p, "0 2 3 4 3 2", { gain: 0.36, rev: 0.42, ring: 1, pan: -0.25 });
    k.choir("aah", p, { gain: 0.5, rev: 0.6, players: 5 });
    k.sing("ooh", song, { along: true, on: "4-11", gain: 0.5, players: 5, spread: 9, rev: 0.6 });
    k.play("tubular", "S _ | _ _ | P, _ | S _ | m, _ | S _ | m, _ | S _ | P, _ | S _ | _ _ | S _", { on: "0-11", gain: 0.2, rev: 0.6 });
    k.choir("violin", p, { on: "4-11", gain: 0.3, rev: 0.5, players: 4 });
  } },
  // Auld Lang Syne (1788), with a midnight beat
  newyear: { bpm: 112, drums: 0.42, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    const song = "S - - S S - G - | R - - S R - G - | S - - S G - P - | D - - - - - D - | P - - G G - S - | R - - S R - G - | S - - D, D, - P, - | S - - - - - D - | P - - G G - S - | R - - S R - D - | P - - G G - P - | D - - - - - S' - | P - - G G - S - | R - - S R - G - | S - - D, D, - P, - | S - - - - - P, -", p = "S:M P,:M S:M m,:M S:M P,:M m,:M/P,:M S:M S:M P,:M S:M m,:M S:M P,:M m,:M/P,:M S:M";
    k.arp("piano", "S:M P,:M", "0 2 3 4 3 2 3 4", { on: "in", gain: 0.44, rev: 0.34, oct: 0 }); k.rise(0, 1, 0.24); k.rise(8, 2, 0.3);
    k.hit("crash", 0, 0, { gain: 0.24 }); k.hit("crash", 8, 0, { gain: 0.26 });
    k.play("piano", song, { on: "0-7", gain: 0.6, oct: 1, rev: 0.3, ring: 0.3 });
    k.sing("violin", song, { along: true, on: "4-15", gain: 0.5, players: 6, rev: 0.36, oct: 0 });
    k.play("super", song, { on: "8-15", gain: 0.34, rev: 0.26, echo: 0.1, duck: 0.4, oct: 1 });
    k.arp("piano", p, "0+1+2 . . 0+1+2 . . 1+2+3 . 0+1+2 . . 1+2+3 . . . .", { gain: 0.34, rev: 0.2 });
    k.beat(POP, "k...k...k...k...", { on: "4-15", gain: 0.8, rev: 0.02 });
    k.beat(POP, "....c.......c...", { on: "4-15", gain: 0.46, rev: 0.2 });
    k.beat({ h: "hat:.6", o: "open:.6" }, "..o...o...o...oh", { on: "8-15", gain: 0.22, pan: 0.15 });
    k.bass("bass", p, "..1...1...1...1.", { on: "8-15", gain: 0.62, duck: 0.4 });
    k.bass("ebass", p, "1------.1---5---", { on: "0-7", gain: 0.5 });
    k.choir("aah", p, { on: "8-15", gain: 0.34, rev: 0.45, duck: 0.3, players: 3 });
    k.play("glock", "P' _ _ G' _ _ S' _ | R' _ _ P' _ _ R' _", { on: "8-15", gain: 0.24, pan: 0.35, rev: 0.4 });
  } },
  // love, on a real piano
  piano: { bpm: 76, beats: 4, bars: 12, intro: 2, sa: 62, space: "hall", play(k) {
    const p = "S:M P,:M D,:m m,:M S:M P,:M m,:M P,:M D,:m m,:M S:M P,:M";
    k.arp("softpiano", "S:M m,:M", "0 2 3 4 5 4 3 2", { on: "in", gain: 0.6, rev: 0.32, ring: 0.6 });
    k.arp("softpiano", p, "0 2 3 4 5 4 3 4", { gain: 0.5, rev: 0.3, ring: 0.5 });
    k.play("softpiano", "G' - - P' - - G' - | R' - - G' ~R' - N - | D - - S' - - G' - | R' - S' - - - _ _ | G' - - P' - - S'' - | N' - P' - - - R' - | S' - D' - - P' - - | R' - - - - - _ _ | S'' - - D' - - P' - | m' - D' - - P' m' - | G' - - R' S' - D - | R' - - - - - _ _", { gain: 0.7, rev: 0.36, ring: 0.6 });
    k.sing("sarangi", "G' - - - - - R' - | R' - - - ~N - - - | D - - - S' - - - | N - - - P - - - | D - - - - - S' - | D - - - - - S' - | S' - - - - - P - | N - - - - - - -", { on: "4-11", gain: 0.44, rev: 0.48, pan: 0.2 });
    k.choir("violin", p, { on: "4-11", gain: 0.36, players: 5, rev: 0.45 });
    k.bass("upright", p, "1-------5-------", { on: "4-11", gain: 0.44 });
  } },
  // Pachelbel's ground (c. 1680), for walking up an aisle
  strings: { bpm: 72, beats: 4, bars: 12, intro: 1, sa: 62, space: "hall", play(k) {
    const p = "S:M/P,:M D,:m/G,:m m,:M/S:M m,:M/P,:M";
    k.arp("harp", "S:M/P,:M", "0 2 3 4 5 4 3 2", { on: "in", gain: 0.5, rev: 0.42, ring: 0.8 });
    k.arp("harp", p, "0 2 3 4 5 4 3 2 0 2 3 4 5 4 3 2", { gain: 0.44, rev: 0.4, ring: 0.8, pan: -0.3 });
    k.sing("violin", "G' - R' - | S' - N - | D - P - | D - N - | G' - R' - | S' - N - | D - P - | D - N -", { on: "0-7", gain: 0.62, players: 6, rev: 0.44 });
    k.sing("violin", "G' - S' R' G' - P' - | S' - G' - N - P - | D - S' N D - S' - | D - m' G' R' - N - ", { on: "8-11", gain: 0.66, players: 6, rev: 0.44 });
    k.sing("violin", "G - G - | G - P - | S' - G - | m - R - | S' - N - | D - G - | m - G - | m - P -", { on: "4-11", gain: 0.42, players: 4, rev: 0.44, pan: 0.3 });
    k.bass("upright", p, "1---1---1---1---", { gain: 0.46 });
    k.sing("horn", "S - P, - | D, - G, - | m, - S - | m, - P, -", { on: "8-11", gain: 0.34, players: 3, rev: 0.45 });
    k.play("glock", "P' _ _ _ | _ _ _ _ | S' _ _ _ | _ _ _ _", { on: "4-11", gain: 0.16, rev: 0.5 });
  } },
  // winding up over a cradle
  musicbox: { bpm: 92, beats: 3, bars: 24, intro: 2, sa: 65, space: "hall", play(k) {
    const p = "S:M D,:m m,:M P,:M S:M D,:m m,:M/P,:M S:M";
    k.arp("musicbox", "S:M P,:M", "0 2 3 4 3 2", { on: "in", gain: 0.6, rev: 0.4 });
    k.arp("musicbox", p, "0 . 2 . 3 .", { gain: 0.34, rev: 0.4, pan: -0.25 });
    k.play("musicbox", "G' - P' - G' - | S' - - - D - | m' - G' - R' - | P - - - - - | G' - P' - S'' - | D' - - - P' - | m' - R' - N - | S' - - - - -", { gain: 0.72, rev: 0.38 });
    k.sing("bansuri", "P - - - G - | D - - - S' - | D - - - P - | G - R - - - | S' - - - P - | D - - - G - | m - - - R - | S - - - - -", { on: "8-23", gain: 0.5, rev: 0.45, pan: 0.2 });
    k.arp("harp", p, "0 2 3 4 3 2", { on: "8-23", gain: 0.36, rev: 0.42, ring: 0.8 });
    k.choir("ooh", p, { on: "8-23", gain: 0.34, rev: 0.5, players: 3 });
    k.choir("violin", p, { on: "16-23", gain: 0.3, rev: 0.45, players: 4 });
    k.bass("upright", p, "1-----", { on: "8-23", gain: 0.4 });
  } },
  // the bar at eleven
  lounge: { bpm: 104, beats: 4, bars: 16, intro: 2, sa: 60, space: "room", swing: 0.28, play(k) {
    const p = "R:m9 P,:9 S:M9 D,:m9";
    k.arp("epiano", "R:m9 P,:9", "0+1+2+3 . . . . . 1+2+3 .", { on: "in", gain: 0.56, rev: 0.26 });
    k.arp("epiano", p, "0+1+2+3 . . 1+2+3 . . 0+1+2+3 . | . . 1+2+3 . . 1+2+3 . .".replace(" | ", " "), { gain: 0.42, rev: 0.22, pan: -0.2 });
    k.beat({ r: "ride:.8", h: "hat:.7" }, "r..rr.r.r..rr.r.".replace(/\./g, "."), { gain: 0.16, rev: 0.16, pan: 0.25 });
    k.beat({ b: "brush", k: "kicksoft:.8" }, "k...b..kk...b...", { gain: 0.46, rev: 0.14 });
    k.beat({ s: "snap" }, "....s.......s...", { on: "4-15", gain: 0.3, rev: 0.25 });
    k.bass("upright", p, "1-.5-.8-5-.3-.5-", { gain: 0.72 });
    k.play("piano", "_ D' P' D' S'' - D' - | P' - G' R' - - _ _ | _ G' P' G' N' - P' - | G' - R' S' - - _ _ | m' - D' - ~G' - R' - | S' R' m' D' P' - - - | G' P' N' P' G' - R' - | S' - - - _ _ _ _", { on: "0-15", gain: 0.5, rev: 0.26 });
    k.sing("clarinet", "D - - - m - R - | N - - - P - - - | G - P - N - - - | S' - - - - - _ _", { on: "8-15", gain: 0.5, rev: 0.34, pan: 0.2 });
  } },
  // clap along
  pop: { bpm: 116, drums: 0.44, beats: 4, bars: 16, intro: 2, sa: 62, space: "room", play(k) {
    const p = "S:M P,:M D,:m m,:M";
    k.strum("ukulele", "S:M P,:M", "D.DU.UDUD.DU.UDU", { on: "in", gain: 0.56, rev: 0.14 }); k.rise(8, 1, 0.2);
    k.strum("ukulele", p, "D.DU.UDUD.DU.UDU", { gain: 0.28, pan: -0.3, rev: 0.12 });
    k.sing("whistle", "G' - P' G' R' - S' - | R' - G' R' P - - - | S' - R' S' D - S' - | P - D S' D - - - | G' - P' G' D' - P' - | G' - R' G' R' - - - | S' - D S' R' - G' - | S' - - - _ _ _ _", { on: "0-7", gain: 0.5, rev: 0.26 });
    k.play("glock", "G' _ P' G' R' _ S' _ | R' _ G' R' P _ _ _ | S' _ R' S' D _ S' _ | P _ D S' D _ _ _", { on: "8-15", gain: 0.4, rev: 0.3, oct: 0, pan: 0.3 });
    k.play("piano", "G' - P' G' D' - P' - | G' - R' G' R' - - - | S' - D S' R' - G' - | D' - P' - G' - R' -", { on: "8-15", gain: 0.5, rev: 0.2 });
    k.beat(POP, "k..k..k.k..k....", { gain: 0.8, rev: 0.03 });
    k.beat({ c: "crowd", s: "snap:.7" }, "....c.......c...", { gain: 0.5, rev: 0.16 });
    k.beat(POP, "x.xxx.xxx.xxx.xx", { on: "0-15", gain: 0.2, pan: 0.3 });
    k.bass("ebass", p, "1--1--1-5--5--8-", { gain: 0.62 });
    k.choir("aah", p, { on: "8-15", gain: 0.26, rev: 0.35, players: 3, oct: 1 });
    k.arp("pluck", p, "0 2 3 2 4 2 3 2", { on: "8-15", gain: 0.26, rev: 0.2, echo: 0.14, oct: 1 });
  } },
  // the floor is open
  party: { bpm: 124, drums: 0.34, beats: 4, bars: 24, intro: 2, sa: 57, space: "room", play(k) {
    const p = "S:m9 d,:M9 g,:M9 n,:6";
    k.arp("pluck", "S:m9 g,:M9", "0 2 3 1 4 3 2 3 0 2 3 1 5 4 3 2", { on: "in", gain: 0.44, rev: 0.24, oct: 1, fade: "up" }); k.rise(0, 1, 0.26); k.rise(8, 2, 0.3); k.rise(16, 1, 0.26);
    k.beat(POP, "k...k...k...k...", { on: "0-6,8-23", gain: 0.9, rev: 0.02 });
    k.beat(POP, "....c.......c... | ....c.......c..c", { gain: 0.5, rev: 0.16 });
    k.beat({ h: "hat:.6", o: "open:.6" }, "h.oih.ohh.oih.oh".replace(/i/g, "h"), { on: "4-23", gain: 0.22, pan: 0.15 });
    k.beat({ r: "rim", x: "shaker:.7" }, "x.xrx.xxxrx.xrxx", { on: "8-23", gain: 0.24, pan: -0.25, rev: 0.12 });
    k.bass("bass", p, "..1.1.1-..1.1.18", { on: "0-6,8-23", gain: 0.7, duck: 0.55 });
    k.arp("super", p, "0+1+2 . . 1+2+3 . . 0+1+2 . . . 1+2+3 . . 0+1+2 . .", { gain: 0.34, duck: 0.6, rev: 0.2, oct: 1 });
    k.arp("pluck", p, "0 2 3 1 4 3 2 3 0 2 3 1 5 4 3 2", { on: "8-23", gain: 0.34, rev: 0.22, echo: 0.16, oct: 1, pan: 0.25 });
    k.play("lead", "P' _ _ g' _ _ S' _ n _ S' _ g' _ _ _ | P' _ _ g' _ _ S' _ d' _ P' _ g' _ _ _ | P' _ _ n' _ _ P' _ g' _ S' _ n _ _ _ | R' _ _ m' _ _ P' _ m' _ R' _ n _ _ _", { on: "12-23", gain: 0.4, rev: 0.22, echo: 0.2, duck: 0.3 });
    k.choir("aah", p, { on: "8-23", gain: 0.28, duck: 0.5, rev: 0.4 });
  } },
  // small people, big drum
  kids: { bpm: 120, beats: 4, bars: 16, intro: 2, sa: 65, space: "room", play(k) {
    const p = "S:M S:M m,:M P,:7 S:M D,:m R:m/P,:7 S:M";
    k.play("marimba", "S' _ P _ S' _ P _ | S' _ P _ R' _ P _", { on: "in", gain: 0.6, rev: 0.16 });
    k.play("marimba", "S' S' G' G' P' - G' - | P' D' P' G' S' - - - | m' m' D' D' P' - m' - | R' - m' - P - - - | G' G' P' P' S'' - P' - | D' P' G' R' S' - D - | R' m' G' R' N - P - | S' - S' - S' - _ _", { gain: 0.62, rev: 0.18 });
    k.play("glock", "S' S' G' G' P' - G' - | P' D' P' G' S' - - - | m' m' D' D' P' - m' - | R' - m' - P - - - | G' G' P' P' S'' - P' - | D' P' G' R' S' - D - | R' m' G' R' N - P - | S' - S' - S' - _ _", { on: "8-15", gain: 0.36, rev: 0.24, pan: 0.3 });
    k.sing("whistle", "_ _ _ _ _ _ _ _ | _ _ _ _ P - S' - | _ _ _ _ _ _ _ _ | _ _ _ _ R' m' P' -", { gain: 0.42, rev: 0.22, pan: -0.25 });
    k.strum("ukulele", p, "D...U.D.D...U.DU", { gain: 0.27, pan: -0.3, rev: 0.12 });
    k.beat({ k: "kick:.8", t: "tom:.7" }, "k.......k.k..... | k.......k.k.t.t.", { gain: 0.66, rev: 0.06 });
    k.beat({ c: "crowd", r: "rim" }, "....c..r....c...", { gain: 0.42, rev: 0.14 });
    k.beat(POP, "x.xxx.xxx.xxx.xx", { gain: 0.18, pan: 0.3 });
    k.sing("clarinet", "S - - _ P, - - _ | S - - _ P, - - _ | m, - - _ S - - _ | P, - - _ R - - _", { oct: 0, gain: 0.4, rev: 0.14, pan: 0.2 });
    k.bass("upright", p, "1...5...1...5...", { gain: 0.6 });
  } },
  // the flag going up: our own march, nobody's anthem
  patriot: { bpm: 96, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    const p = "S:M D,:m m,:M P,:M S:M G,:m m,:M/P,:M S:M";
    k.beat({ r: "snare:.4", R: "snare:.8" }, "R.rrR.rrR.rrRrrr | R.rrR.rrRrrrRRRR", { on: "in", gain: 0.34, rev: 0.26, fade: "up" });
    k.sing("horn", "P, - - - S - - - | R - - - P, - - -", { on: "in", gain: 0.5, players: 3, rev: 0.4 });
    k.sing("bansuri", "S - G - P - - D | P - G - ~D - - - | D - S' - ~R' - S' D | P - - - R - - - | G - P - ~S' - - R' | S' - N - G - - - | m - D - P - R - | S - - - - - _ _", { on: "0-7", gain: 0.72, oct: 0, rev: 0.42, echo: 0.1 });
    k.sing("violin", "S' - G' - P' - - G' | R' - S' - D - - - | m' - - G' R' - S' - | P' - - - R' - - - | G' - P' - ~S'' - - N' | D' - P' - G' - - - | m' - G' R' P' - R' - | S' - - - - - _ _", { on: "8-15", gain: 0.62, oct: -0, players: 7, rev: 0.4 });
    k.sing("brass", "S - - - S - G - | D, - - - D, - S - | m, - - - m, - D, - | P, - - - R - P - | S - - - S - P - | G - - - N, - G - | m, - D, - P, - N, - | S - - - S - - -", { on: "8-15", gain: 0.42, players: 4, rev: 0.34 });
    k.beat({ N: "nagada", n: "nagadahi:.6" }, "N.......N...n.n.", { on: "4-15", gain: 0.5, rev: 0.3 });
    k.beat({ r: "snare:.4", R: "snare:.8" }, "R.rrR.r.R.rrRrrr", { on: "4-15", gain: 0.24, rev: 0.26, pan: 0.15 });
    k.beat(TABLA, "D.nnt.nkD.nnt.ge", { on: "0-7", gain: 0.34, rev: 0.2 });
    k.choir("violin", p, { on: "0-15", gain: 0.36, players: 4, rev: 0.42 });
    k.choir("aah", p, { on: "8-15", gain: 0.34, players: 5, rev: 0.5 });
    k.bass("upright", p, "1-------5---1---", { gain: 0.5 }); k.hit("crash", 8, 0, { gain: 0.22 });
  } },
  // for goodbyes, and for remembering
  memorial: { bpm: 66, beats: 4, bars: 10, intro: 1, sa: 62, space: "temple", loud: -18, play(k) {
    const p = "S:M D,:m m,:M P,:s4 S:M G,:m m,:M P,:M D,:m/P,:M S:M";
    k.arp("softpiano", "S:M", "0 2 3 4 3 2 3 2", { on: "in", gain: 0.5, rev: 0.4, ring: 0.8 });
    k.arp("softpiano", p, "0 2 3 4 3 2 3 2", { gain: 0.46, rev: 0.4, ring: 0.8 });
    k.sing("bansuri", "G - - - ~P - - - | D - P - G - - - | R - - - ~m - G - | R - - - - - _ _ | P - - - ~D - S' - | N - P - G - - - | D - - - P - m - | R - - - - - _ _ | S - - G R - - - | S - - - - - _ _", { gain: 0.56, rev: 0.55, echo: 0.1 });
    k.choir("violin", p, { gain: 0.42, players: 5, rev: 0.55 });
    k.choir("ooh", p, { on: "4-9", gain: 0.3, players: 4, rev: 0.6 });
  } },
};
