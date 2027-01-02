/** Weddings, and the festivals of the north and west. */
import type { Desk, Meta } from "./desk.ts";
export type Tune = Meta & { play: (k: Desk) => void };

export const TABLA = { D: "dha", h: "dhin", n: "na", t: "tin", u: "tun", e: "te", g: "ge", G: "ghe", k: "ke" } as const;
export const DHOLAK = { O: "dhoom", o: "dhee", n: "taa", k: "tak", ",": "tak:.4" } as const;
export const DHOL = { B: "boom", b: "boom:.55", t: "tilli", i: "ghost:.6", T: "tilli:1.2" } as const;
export const POP = { k: "kick", s: "snare", c: "clap", h: "hat", o: "open", x: "shaker", r: "rim", e: "eight" } as const;

export const NORTH: Record<string, Tune> = {
  // Bhoopali, early light
  raag: { bpm: 84, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    k.drone(0.5);
    k.sing("bansuri", "_ _ _ _ P, D, S R | G - - ~R (GR)S - - -", { on: "in", oct: 1, gain: 0.7, rev: 0.45 });
    k.sing("bansuri", "G - - R G P ~D P | G - R - (RG)S - D, - | S R G - ~P - G R | (GR)S - - - - - _ _ | G P D - ~S' - D P | G P ~D P G - R - | S R G P D P G R | (GR)S - - - - - _ _ | S' - - D ~R' - S' - | D S' ~R' - S' D P - | G P D S' D P G R | G - - ~P G - - - | D - P G P - G R | S R G P ~D - P - | G R S R (GP)G - R - | (RG)S - - - - - _ _", { oct: 1, gain: 0.85, rev: 0.4, echo: 0.12 });
    k.beat(TABLA, "D.gnt.nkh.nkD.ge | D.gnt.nkh.uunneg", { on: "0-15", gain: 0.42, rev: 0.2 });
    k.play("santoor", "_ _ _ _ _ _ _ _ S P D S' D P G R | _ _ _ _ _ _ _ _ G P D S' R' S' D P", { on: "4-15", gain: 0.3, pan: 0.35, rev: 0.4, ring: 0.8 });
    k.choir("violin", "S:5 D:m m:s2 P:s4 S:5 G:m P:s4 S:5", { on: "4-15", gain: 0.3, rev: 0.5, players: 3 });
    k.beat({ m: "manjira:.5" }, "m...m...", { on: "4-15", gain: 0.1, pan: 0.3, rev: 0.4 });
  } },
  // Pahadi on a hundred strings
  santoor: { bpm: 96, beats: 4, bars: 16, intro: 2, sa: 60, space: "hall", play(k) {
    k.drone(0.4);
    k.arp("santoor", "S:M D:m", "0 2 3 5 6 5 3 2 0 2 3 5 6 8 6 5", { on: "in", gain: 0.6, ring: 1, rev: 0.45, fade: "up" });
    k.play("santoor", "S' - D P G P D P G - R S R G P - | D - P G R G P G S - - - S R G P | D S' D P G P D P G R G P D P G R | S - - S D, S R G P - G R S - - - | S' - - R' S' D P - G P D - S' - D P | G - P D P G R - G R S - D, - S R | G P D - S' R' S' D P D P G R G R S | S - S S P - P P S' - - - - - _ _", { gain: 0.72, oct: 0, ring: 1, rev: 0.38, echo: 0.1 });
    k.sing("bansuri", "P - - - ~D - S' - | R' - S' D P - - - | G - P - ~D - P G | R - - G S - - -", { on: "8-15", oct: 1, gain: 0.55, rev: 0.45, pan: -0.15 });
    k.beat(TABLA, "D.gn.nh.D.gnt.ne", { on: "2-15", gain: 0.4, rev: 0.18 });
    k.choir("violin", "S:M D:m D:m/m:M S:M S:M D:m P:M S:M", { on: "0-15", gain: 0.3, rev: 0.45, players: 3 });
    k.bass("upright", "S:M D:m D:m/m:M S:M S:M D:m P:M S:M", "1---..1-5---....", { on: "4-15", gain: 0.5 });
    k.beat({ g: "ghungroo" }, "..g...g...g...gg", { on: "4-15", gain: 0.13, pan: 0.4 });
  } },
  // Bihag at the mandap door
  shehnai: { bpm: 88, beats: 4, bars: 16, intro: 2, sa: 61, space: "hall", play(k) {
    k.drone(0.45);
    k.beat({ N: "nagada:.8", h: "nagadahi:.6" }, "N.....hhN...h.hh | N...h.hhNhhhhhhh", { on: "in", gain: 0.5, rev: 0.35 });
    k.sing("shehnai", "_ _ _ _ _ _ P, N, | S - - - ~G - - -", { on: "in", oct: 1, gain: 0.55, rev: 0.45 });
    const song = "S - G m P - - - | N - D P (PD)P m G - | G m P N S' - N - | S' - - - - - _ _ | S' - N D P - m G | ~P - m G (Gm)R - S - | N, S G m P m G R | (RG)S - - - - - _ _ | P - N - S' - - - | G' - ~R' S' N - S' - | N D P - m P ~N D | P - - - m - G - | G m P N S' N D P | m - P m G - R S | N, - S G ~m - G R | S - - - - - _ _";
    k.sing("shehnai", song, { oct: 1, gain: 0.72, rev: 0.38, echo: 0.1 });
    k.sing("shehnai", "S - - - - - - - | S - - - - - - - | P, - - - - - - - | S - - - - - - -", { on: "8-15", oct: 1, gain: 0.25, rev: 0.4, pan: 0.4 });
    k.beat({ ...TABLA, N: "nagada:.6" }, "N.gnt.nkh.nkD.ge | N.gnt.nkhnnkgnge", { gain: 0.46, rev: 0.22 });
    k.beat({ h: "nagadahi:.5", m: "nagadahi:.3" }, "..m.h.m...m.h.mm", { on: "4-15", gain: 0.3, rev: 0.3, pan: -0.3 });
    k.beat({ m: "manjira:.6", s: "manjirashut:.6" }, "m.s.s.s.", { gain: 0.12, pan: 0.35, rev: 0.3 });
    k.choir("violin", "S:M P:M S:M S:M S:M S:M S:M/P:M S:M S:M S:M P:M S:M S:M m:M P:M S:M", { on: "4-15", gain: 0.32, rev: 0.45, players: 3 });
    k.bass("upright", "S:M P:M S:M S:M S:M S:M S:M/P:M S:M S:M S:M P:M S:M S:M m:M P:M S:M", "1-------5---1---", { on: "4-15", gain: 0.42 });
  } },
  // an acoustic love theme
  romance: { bpm: 84, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    const a = "S:M P:M D:m m:M S:M P:M m:M P:s4/P:M", b = "D:m m:M S:M P:M D:m m:M P:s4 P:M", all = `${a} ${b}`;
    k.arp("guitar", "S:M m:M", "0 2 3 4 5 4 3 2", { on: "in", gain: 0.6, ring: 0.9, rev: 0.25 });
    k.arp("guitar", all, "0 2 3 4 5 4 3 4", { gain: 0.55, ring: 0.9, rev: 0.22, pan: -0.25 });
    k.strum("guitar", all, "D..D.UD...DU.UD.", { on: "8-15", gain: 0.42, pan: 0.35, rev: 0.2 });
    k.sing("bansuri", "G - P - ~D P G - | R - - G R - S - | D, - S R G - ~P G | R - - - _ _ _ _ | G - P - ~D - S' - | N - D P ~D - P - | G - R S R - G - | (RG)S - - - _ _ S' N", { on: "0-7", oct: 1, gain: 0.72, rev: 0.42, echo: 0.14 });
    k.sing("violin", "S' - - N D - P - | D - - P m - G - | P - - D S' - ~R' - | N - - - _ _ S' R' | G' - - R' S' - N D | ~S' - D - P - m - | G - m - P - D - | P - - - - - _ _", { on: "8-15", oct: 0, gain: 0.72, rev: 0.42, players: 4, echo: 0.08 });
    k.play("softpiano", "G' _ _ _ P' _ _ _ | R' _ _ _ P' _ _ _ | S' _ _ _ G' _ _ _ | S' _ _ _ D _ _ _", { gain: 0.32, rev: 0.45, pan: 0.2, ring: 1 });
    k.beat({ ...TABLA, k: "kicksoft:.7" }, "k.nn.nt.k.ntk.ne", { on: "4-15", gain: 0.34, rev: 0.16 });
    k.beat({ r: "rim:.6", x: "shaker:.6" }, "x.x.r.x.x.x.r.xx", { on: "8-15", gain: 0.22, rev: 0.15, pan: 0.2 });
    k.bass("ebass", all, "1-----1-5-----8-", { on: "4-15", gain: 0.55 });
    k.choir("violin", all, { on: "8-15", gain: 0.3, rev: 0.45, players: 3 });
  } },
  // turmeric, buckets and cousins
  haldi: { bpm: 112, beats: 4, bars: 20, intro: 2, sa: 62, space: "room", swing: 0.12, play(k) {
    const p = "S:M S:M m:M S:M P:M m:M S:M/P:M S:M";
    k.strum("ukulele", "S:M P:M", "D.DU.UDUD.DU.UDU", { on: "in", gain: 0.55, rev: 0.15 });
    k.strum("ukulele", p, "D.DU.UDUD.DU.UDU", { gain: 0.28, pan: -0.3, rev: 0.14 });
    k.sing("whistle", "P - P D S' - D P | G - P G R - S - | m - m P D - P m | G - - R S - - - | P - D - R' - S' D | m P D P m - G R | G P G R S - R - | S - - - _ _ S R", { on: "0-7", oct: 1, gain: 0.45, rev: 0.28 });
    k.sing("bansuri", "G G G - P - G R | S R S - D, - S - | m m m - D - P m | G - R - G - P - | R' - R' S' D - P - | D S' D P m - G - | P D P G R - G R | S - S - S - - - | S' - S' D P - D - | S' - R' S' D - P - | D - D P m - D - | P - G R S - - -", { on: "8-19", oct: 1, gain: 0.66, rev: 0.28 });
    k.play("marimba", "S' _ G' _ P' _ G' _ | S' _ G' _ P' D' P' G' | m _ D _ S' _ D _ | S' _ G' _ P' _ G' _", { on: "8-19", gain: 0.34, pan: 0.35, rev: 0.2 });
    k.beat(DHOLAK, "O.nkO.nkO.nkOnnk | O.nkO.nkOnnkOnOn", { gain: 0.55, rev: 0.12 });
    k.beat({ c: "crowd" }, "....c.......c...", { on: "4-19", gain: 0.42, rev: 0.18 });
    k.beat({ m: "manjira:.5", s: "manjirashut" }, "s.m.s.m.s.m.s.mm", { on: "4-19", gain: 0.12, pan: 0.3, rev: 0.2 });
    k.beat({ k: "kick:.8" }, "k.......k.k.....", { on: "8-19", gain: 0.5, rev: 0.04 });
    k.bass("ebass", p, "1--.5--.1--.5-8-", { gain: 0.55 });
  } },
  // women round a dholak, hands drying
  mehendi: { bpm: 104, drums: 0.46, beats: 4, bars: 16, intro: 2, sa: 59, space: "room", play(k) {
    k.beat(DHOLAK, "o..n.nk.o..nknk. | o..n.nk.Onnkonnn", { on: "in", gain: 0.6, rev: 0.14 });
    k.sing("harmonium", "S - R g R S n, S | R - R g m g R - | m - P m g - R S | R - g R S - - - | P - P D n D P - | m P m g R - g - | m P m g R g R S | n, - S R S - - -", { gain: 0.6, rev: 0.25, pan: -0.15 });
    k.sing("sarangi", "S' - - - n D P - | m - P D ~n - D P | S' - R' g' R' S' n - | D n D P m - P - | g' - R' S' n - D P | m P D n ~S' - - - | n D P m g R g m | P - m g R - S -", { on: "8-15", gain: 0.72, rev: 0.34, echo: 0.1 });
    k.play("mandolin", "_ _ S' _ n _ S' _ _ _ P _ D _ P _ | _ _ m _ P _ m _ g _ R _ S _ _ _", { on: "4-15", gain: 0.34, pan: 0.4, rev: 0.22 });
    k.beat(DHOLAK, "O.nkonkkO.nkon,n | O.nkonkkOnnkonOn", { gain: 0.6, rev: 0.14 });
    k.beat({ c: "crowd:.8" }, "..c...c...c...c.", { on: "4-15", gain: 0.4, rev: 0.18 });
    k.beat({ s: "stick:.5" }, "s.s.s.ssss.s.s.s", { on: "0-15", gain: 0.12, pan: 0.5 });
    k.beat({ g: "ghungroo" }, "g...g...g...g.g.", { on: "8-15", gain: 0.16, pan: -0.4 });
    k.bass("upright", "S:m R:m m:M S:m", "1--.1-5-1--.5---", { on: "4-15", gain: 0.45 });
  } },
  // the stage, the cousins, the drop
  sangeet: { bpm: 124, drums: 0.34, beats: 4, bars: 24, intro: 2, sa: 57, space: "room", play(k) {
    const p = "S:m d:M g:M n:M";
    k.sing("shehnai", "S' S' n S' g' - R' S' | n - S' R' S' - - -", { on: "in", oct: 0, gain: 0.5, rev: 0.35, echo: 0.3 });
    k.rise(0, 1, 0.3); k.rise(8, 2, 0.35); k.rise(16, 1, 0.3);
    k.beat(DHOL, "B.ttB.ttB.ttBtBt", { on: "in", gain: 0.45, rev: 0.16, fade: "up" });
    k.beat({ k: "kick" }, "k...k...k...k...", { on: "0-5,8-23", gain: 0.95, rev: 0.02 });
    k.beat({ c: "clap", s: "snare:.6" }, "....c.......c... | ....c.......c..s", { on: "0-23", gain: 0.5, rev: 0.16 });
    k.beat({ h: "hat:.6", o: "open:.55" }, "h.oih.oih.oih.oh", { on: "4-23", gain: 0.24, pan: 0.15, rev: 0.05 });
    k.beat(DHOL, "B.itttBitBi.ttBt", { on: "8-15,16-23", gain: 0.46, rev: 0.14 });
    k.bass("bass", p, "..1-..1-..1-..18", { on: "0-5,8-23", gain: 0.72, duck: 0.5 });
    k.arp("super", p, "0+1+2 . . 0+1+2 . . 0+1+2 . . . 0+1+2 . 0+1+2 . . .", { on: "8-23", gain: 0.36, duck: 0.6, rev: 0.22, oct: 1 });
    k.play("tumbi", "S' S' _ S' n S' _ g' _ S' n _ S' _ n _ | S' S' _ S' n S' _ P' _ m' g' _ R' _ S' _", { on: "0-7,16-23", gain: 0.5, pan: 0.3, rev: 0.16, echo: 0.1 });
    k.sing("shehnai", "S' - S' n S' - g' - | g' - S' n d - n - | g' - g' R' g' - P' - | m' g' R' S' n - R' -", { on: "8-15", gain: 0.55, rev: 0.28, echo: 0.2 });
    k.play("lead", "S' _ S' g' _ S' n _ S' _ g' _ m' g' R' _ | S' _ S' d' _ P' m' _ g' _ m' _ g' R' S' _ | P' _ P' m' _ g' R' _ g' _ m' _ P' m' g' _ | R' _ R' g' _ R' S' _ n _ S' _ R' _ n _", { on: "16-23", gain: 0.42, rev: 0.2, echo: 0.16 });
    k.choir("aah", p, { on: "4-7,16-23", gain: 0.3, rev: 0.4, duck: 0.4, oct: 1 });
  } },
  // the brass band that walks him there
  baraat: { bpm: 132, drums: 0.4, beats: 4, bars: 24, intro: 2, sa: 58, space: "room", play(k) {
    k.beat({ ...DHOL, r: "snare:.5" }, "rrrrrrrrrrrrrrrr | B.rrB.rrBrrrBrBr", { on: "in", gain: 0.5, rev: 0.2, fade: "up" });
    const a = "S - S R G - G - | G m G R S - - - | R - R G m - m - | m P m G R - - - | P - P D P - m G | m - m P m - G R | G - P - m G R - | S - S - S - _ _", b = "S' - S' N D - D - | N - N D P - - - | D - D P m - P D | P - m - G - - - | S' - R' S' N D N - | D - N D P m P - | m P D P m G R - | S - S - S - _ _";
    k.sing("brass", a, { on: "0-7,16-23", oct: 1, gain: 0.72, players: 4, spread: 13, rev: 0.22 });
    k.sing("clarinet", a, { along: true, on: "4-7", oct: 1, gain: 0.5, players: 2, spread: 11, rev: 0.22, pan: -0.3 });
    k.sing("clarinet", b, { on: "8-15", oct: 1, gain: 0.72, players: 3, spread: 13, rev: 0.24 });
    k.sing("brass", a, { on: "16-23", oct: 0, gain: 0.42, players: 3, spread: 12, rev: 0.22, pan: 0.3 });
    k.sing("horn", "S - - - P, - - - | S - - - P, - - - | m, - - - P, - - - | P, - - - S - - -", { gain: 0.5, players: 2, rev: 0.15 });
    k.beat(DHOL, "B.ttB.BtB.ttB.Bt", { gain: 0.66, rev: 0.16 });
    k.beat({ r: "snare:.45", R: "snare:.8" }, "R.rrR.rrR.rrRrrr", { gain: 0.34, rev: 0.16, pan: 0.2 });
    k.beat({ j: "jhanjh:.6" }, "j...j...j...j...", { gain: 0.16, rev: 0.2, pan: -0.35 });
  } },
  // kirtan before dawn
  shabad: { bpm: 72, beats: 4, bars: 16, intro: 2, sa: 61, space: "temple", play(k) {
    k.drone(0.5);
    const a = "S - - R G - - m | G - R - S - - - | G - - m P - - D | P - m G P - - - | S' - - N D - P - | m - P D P - m G | R - G m G - R - | S - - - - - _ _";
    k.sing("harmonium", "_ _ _ _ P, - D, N, | S - - - - - - -", { on: "in", gain: 0.45, rev: 0.4 });
    k.sing("harmonium", a, { gain: 0.55, rev: 0.38 });
    k.sing("harmonium", "S - - - - - - - | S - - - P, - - - | S - - - - - - - | P, - - - - - - - | S - - - - - - - | S - - - - - - - | P, - - - - - - - | S - - - - - - -", { gain: 0.32, rev: 0.38, pan: 0.25 });
    k.play("rabab", "_ S _ P _ S' _ P | _ S _ P _ G _ R | _ S _ P _ S' _ P | _ m _ P _ D _ P", { on: "2-15", gain: 0.36, pan: -0.35, rev: 0.35 });
    k.sing("aah", a, { on: "8-15", gain: 0.5, players: 6, spread: 14, rev: 0.5, oct: 0 });
    k.beat(TABLA, "D...n.t.n...D.ge | D...n.t.n.u.D.ge", { on: "2-15", gain: 0.44, rev: 0.26 });
    k.choir("violin", "S:M S:M S:M S:M S:M/m:M m:M P:M S:M", { on: "4-15", gain: 0.3, rev: 0.5, players: 3 });
  } },
  // Maharashtra: sanai and choughada at the gate
  choughada: { bpm: 108, drums: 0.42, beats: 4, bars: 20, intro: 2, sa: 62, space: "hall", play(k) {
    k.beat({ N: "nagada", h: "nagadahi", l: "nagadahi:.5" }, "N..lh.llN..lh.ll | N.hhN.hhNhhhNhNh", { on: "in", gain: 0.62, rev: 0.3 });
    k.sing("shehnai", "S - S R m - P - | D - P m P - - - | S' - n D P - m - | G - R - S - - - | P - P D S' - S' - | R' - S' n D - P - | m - P D P m G R | S - S - S - - - | S' - S' R' G' - R' S' | n - D P D - S' - | P - D n D P m - | P - m G R - G m | R - m P D - n D | P - m G R - S - | R m P D ~S' - n D | P - - - - - _ _ | S' - D - P - m - | P - m - G - R - | m P D P m G R G | S - S - S - - -", { oct: 1, gain: 0.74, rev: 0.36 });
    k.sing("shehnai", "S - - - - - - - | S - - - - - - -", { on: "8-19", oct: 1, gain: 0.22, rev: 0.4, pan: 0.45 });
    k.beat({ N: "nagada", h: "nagadahi", l: "nagadahi:.5" }, "N..lh.llN.Nlh.ll | N..lh.llN.Nhh.hh", { gain: 0.62, rev: 0.26 });
    k.beat(DHOLAK, "..nk..nn..nkO.nn", { on: "4-19", gain: 0.44, rev: 0.16, pan: 0.2 });
    k.beat({ j: "jhanjh:.7", m: "manjirashut" }, "j.m.m.m.j.m.m.m.", { on: "4-19", gain: 0.15, pan: -0.35, rev: 0.25 });
    k.beat({ t: "tambourine:.5" }, "..t...t...t...t.", { on: "8-19", gain: 0.16, pan: 0.35 });
    k.choir("horn", "S:5 S:5 m:M S:5", { on: "8-19", gain: 0.34, rev: 0.35 });
  } },
  // Lohri: dhol, tumbi and a fire
  dhol: { bpm: 102, drums: 0.3, beats: 4, bars: 16, intro: 2, sa: 62, space: "room", swing: 0.16, play(k) {
    k.play("tumbi", "S' S' P S' S' P S' n | S' S' P S' G' R' S' n", { on: "in", gain: 0.62, rev: 0.16 });
    k.beat(DHOL, "........ttttTTTT", { on: "last", gain: 0.55, rev: 0.18 });
    k.beat(DHOL, "TtttTtttTtttTttt", { on: "0-15", gain: 0.34, rev: 0.16, pan: 0.18 });
    k.beat(DHOL, "B.........B.B... | B.........B.B.bb", { on: "0-15", gain: 0.95, rev: 0.13 });
    k.beat(DHOL, "......B.........", { on: "0-15", gain: 0.5, rev: 0.13 });
    k.play("tumbi", "S' S' P S' S' P S' n | S' S' P S' G' R' S' n | R' R' P R' R' P m' G' | R' R' P R' S' n S' _", { on: "0-7,12-15", gain: 0.6, rev: 0.16, pan: 0.3 });
    k.sing("shehnai", "S' - S' R' G' - G' - | R' G' R' S' n - P - | n - n S' R' - R' - | S' - - - _ _ P n | S' - S' G' m' - G' R' | G' - R' S' n - S' - | P - n S' R' G' R' n | S' - S' - S' - _ _", { on: "4-11", gain: 0.62, rev: 0.26 });
    k.play("mandolin", "S' _ S' n S' _ G' _ R' _ S' n P _ n _ | S' _ S' n S' _ G' _ m' G' R' S' n _ S' _", { on: "8-15", gain: 0.44, pan: -0.35, rev: 0.2 });
    k.beat({ e: "eight" }, "e.....e...e.....", { on: "4-15", gain: 0.75, rev: 0.02 });
    k.beat({ c: "crowd" }, "....c.......c...", { on: "0-15", gain: 0.46, rev: 0.18 });
    k.bass("sub", "S:M S:M n:M S:M", "1---..1---1-....", { on: "4-15", gain: 0.5 });
    k.sing("aah", "_ _ _ _ _ _ _ _ | _ _ _ _ S' - - _ | _ _ _ _ _ _ _ _ | _ _ _ _ S' - ~n _", { on: "0-15", gain: 0.5, players: 6, spread: 22, rev: 0.25 });
  } },
  // Baisakhi: the harvest with an 808 under it
  bhangra: { bpm: 94, drums: 0.27, beats: 4, bars: 16, intro: 2, sa: 60, space: "room", swing: 0.14, play(k) {
    k.play("tumbi", "S' _ S' g' _ S' n S' _ n S' _ P _ n _ | S' _ S' g' _ m' g' S' _ n S' _ n _ P _", { on: "in", gain: 0.62, rev: 0.18, echo: 0.16 });
    k.rise(0, 1, 0.25);
    k.beat({ e: "eight", k: "kick:.7" }, "e..k..e...e..k.. | e..k..e...e.e...", { gain: 1, rev: 0.02 });
    k.beat({ c: "clap", s: "snare:.5" }, "....c.......c..s", { gain: 0.56, rev: 0.16 });
    k.beat({ h: "hat:.55" }, "h.hhh.h.hhh.h.hh", { on: "0-15", gain: 0.24, pan: 0.2, rev: 0.04 });
    k.beat(DHOL, "B.ttt.ttt.BtB.tt", { on: "4-15", gain: 0.55, rev: 0.16 });
    k.play("tumbi", "S' _ S' g' _ S' n S' _ n S' _ P _ n _ | S' _ S' g' _ m' g' S' _ n S' _ n _ P _", { gain: 0.56, rev: 0.16, pan: 0.28 });
    k.sing("bansuri", "S' - - g' ~R' - S' - | n - S' - P - - - | m - P - n - ~S' - | P - - - _ _ n S' | g' - - m' ~g' - S' - | n - g' R' S' - - - | m' - g' R' S' - n - | S' - - - _ _ _ _", { on: "4-11", oct: 0, gain: 0.66, rev: 0.34, echo: 0.2 });
    k.sing("aah", "S' - _ _ S' - _ _ | _ _ _ _ S' - ~g' _", { on: "8-15", gain: 0.45, players: 6, spread: 20, rev: 0.25 });
    k.choir("violin", "S:m n:M d:M S:m", { on: "8-15", gain: 0.32, players: 3, rev: 0.35 });
    k.bass("sub", "S:m n:M d:M S:m", "1-----1-..1-....", { gain: 0.55 });
  } },
  // Kafi, with colour in the air
  holi: { bpm: 118, drums: 0.42, beats: 4, bars: 20, intro: 2, sa: 62, space: "room", play(k) {
    k.beat({ ...DHOLAK, d: "daf" }, "d.nkd.nkd.nkdnnn | O.nkO.nkOnnkOnOn", { on: "in", gain: 0.6, rev: 0.16 });
    k.sing("shehnai", "_ _ _ _ P - P - | n D P m g - R -", { on: "in", oct: 0, gain: 0.5, rev: 0.3 });
    const a = "S R g R S - S - | R g m g R - R - | g m P - P D P m | g - R g R S - - | P - P n D - P - | m P m g R - g - | m P D P m g R g | R - S - S - _ _", b = "S' - S' n S' - R' - | n - S' n D - P - | m P D n D P m P | g - m - P - - - | S' - g' R' S' - n - | D n D P m g R - | R g m P m g R S | n, - S - S - _ _";
    k.sing("harmonium", a, { on: "0-7,16-19", gain: 0.55, rev: 0.22, pan: -0.2 });
    k.sing("aah", a, { along: true, on: "4-7,16-19", gain: 0.46, players: 8, spread: 20, rev: 0.26 });
    k.sing("shehnai", b, { on: "8-15", gain: 0.66, rev: 0.26 });
    k.sing("bansuri", "_ _ _ _ _ _ _ _ | _ _ _ _ P' m' g' R' | _ _ _ _ _ _ _ _ | _ _ _ _ g' R' S' n", { on: "0-19", gain: 0.5, rev: 0.34, echo: 0.2, pan: 0.3 });
    k.beat(DHOLAK, "O.nkO.nkO.nkO.nn | O.nkO.nkOnnkOnOn", { gain: 0.6, rev: 0.13 });
    k.beat({ d: "daf", t: "daftek:.6" }, "d..td.t.d..td.tt", { gain: 0.46, rev: 0.16, pan: 0.25 });
    k.beat({ k: "kick" }, "k...k...k...k...", { on: "8-19", gain: 0.7, rev: 0.02 });
    k.beat({ m: "manjira:.5", s: "manjirashut" }, "s.m.s.m.s.m.s.m.", { gain: 0.16, pan: 0.4, rev: 0.2 });
    k.beat({ c: "crowd" }, "..c...c...c...c.", { on: "8-19", gain: 0.34, rev: 0.16 });
    k.bass("ebass", "S:m R:m m:M S:m", "1-1.5-1.1-1.5-8.", { on: "4-19", gain: 0.55 });
  } },
  // a thousand lamps and a beat
  diwali: { bpm: 100, drums: 0.46, beats: 4, bars: 16, intro: 2, sa: 61, space: "hall", play(k) {
    const p = "S:M D:m m:M P:M S:M D:m m:M/P:M S:M";
    k.arp("santoor", "S:M P:M", "0 1 2 3 4 5 6 7 8 7 6 5 4 3 2 1", { on: "in", gain: 0.5, ring: 1.2, rev: 0.5, fade: "up", oct: 0 });
    k.hit("ghanta", -2, 0, { gain: 0.3, rev: 0.6 }).hit("jhanjh", 0, 0, { gain: 0.2 });
    k.play("sitar", "S' - R' S' N - P - | D - - S' ~N D P - | m - P D ~S' - D P | R' - - ~G' R' - - - | G' - R' S' ~R' - S' D | S' - ~N D P - G - | m P D S' ~N - D P | S' - - - _ _ G P", { on: "0-15", gain: 0.72, rev: 0.3, echo: 0.16, ring: 0.3 });
    k.arp("santoor", p, "0 2 3 2 4 3 2 3 5 3 2 3 4 3 2 1", { gain: 0.32, ring: 0.8, rev: 0.4, pan: -0.35 });
    k.sing("bansuri", "P - - - ~D - - - | S' - - - D - - - | m - - - ~P - D - | P - - - - - _ _", { on: "8-15", oct: 1, gain: 0.5, rev: 0.48, pan: 0.2 });
    k.beat(TABLA, "D.gnt.nkh.nkD.ge", { gain: 0.42, rev: 0.2 });
    k.beat({ k: "kick:.9", c: "clap:.7" }, "k..k..k.k..k.... ", { on: "4-15", gain: 0.72, rev: 0.03 });
    k.beat({ c: "clap" }, "....c.......c...", { on: "4-15", gain: 0.36, rev: 0.22 });
    k.beat({ m: "manjira:.5", s: "manjirashut:.8", g: "ghungroo" }, "m.s.g.s.m.s.g.ss", { gain: 0.16, pan: 0.35, rev: 0.3 });
    k.choir("violin", p, { gain: 0.34, players: 4, rev: 0.42 });
    k.bass("ebass", p, "1--1--1-5--5--8-", { on: "4-15", gain: 0.55 });
  } },
  // Navratri: round and round
  garba: { bpm: 384, drums: 0.42, beats: 12, bars: 24, intro: 2, sa: 62, space: "room", play(k) {
    k.beat({ ...DHOLAK, c: "crowd" }, "O.nO.nO.nOnn | OnnOnnOnnOnO", { on: "in", gain: 0.6, rev: 0.16 });
    k.sing("shehnai", "_ _ _ _ _ _ P - D S' - R' | G' - R' S' - D P - - - - -", { on: "in", gain: 0.5, rev: 0.3 });
    const a = "G - G G - R S - R G - - | G - P P - G R - - - - - | R - R R - S D, - S R - - | R - G R - S S - - - - -", b = "P - P P - D S' - D P - - | G - P D - P G - - R - - | G - P P - G R - G R - S | D, - S R - G S - - - - -", c = "S' - S' S' - D P - D S' - - | R' - S' D - P G - P D - - | P - D S' - D P - G R - G | P - G R - S S - - - - -";
    k.sing("harmonium", a, { on: "0-7", gain: 0.56, rev: 0.22, pan: -0.15 });
    k.sing("aah", `${a} | ${b}`, { on: "4-7,16-23", gain: 0.46, players: 8, spread: 18, rev: 0.28 });
    k.sing("shehnai", `${b} | ${c}`, { on: "8-15", gain: 0.62, rev: 0.26 });
    k.play("mandolin", `${a} | ${b}`, { on: "16-23", gain: 0.5, rev: 0.2, pan: 0.3 });
    k.beat(DHOLAK, "O.nknnO.nknn | O.nknnOnnOnn", { gain: 0.6, rev: 0.13 });
    k.beat({ c: "crowd" }, "c..c..c..c..", { on: "0-15", gain: 0.3, rev: 0.16 });
    k.beat({ s: "stick" }, "s..s..s..s..", { on: "8-23", gain: 0.3, rev: 0.2, pan: -0.35 });
    k.beat({ k: "kick" }, "k.....k..... | k.....k..k..", { on: "8-23", gain: 0.8, rev: 0.02 });
    k.beat({ m: "manjira:.5", s: "manjirashut" }, "m.sm.sm.sm.s", { gain: 0.13, pan: 0.4, rev: 0.2 });
    k.bass("ebass", "S:M S:M P:M S:M", "1--.5-1--.5-", { on: "4-23", gain: 0.55 });
    k.arp("pluck", "S:M S:M P:M S:M", "0 . 2 3 . 2 4 . 3 2 . 1", { on: "16-23", gain: 0.3, rev: 0.2, oct: 1 });
  } },
  // Mand, with khartal and a desert wind
  rajasthani: { bpm: 108, beats: 4, bars: 16, intro: 2, sa: 59, space: "hall", play(k) {
    k.drone(0.35);
    k.sing("sarangi", "S - - R m - P D | S' - - - ~n D P -", { on: "in", gain: 0.6, rev: 0.45 });
    k.sing("sarangi", "S' - - N D - P - | m P D - P m G - | S - R m P - D P | m G R G S - - - | S' - R' S' N D N S' | D - P m P - D - | m P D S' ~n D P m | G - R - S - - -", { on: "0-15", gain: 0.72, rev: 0.34, echo: 0.1 });
    k.sing("harmonium", "S - - - P, - - - | m - - - S - - - | S - - - P, - - - | G - R - S - - -", { gain: 0.34, rev: 0.25, pan: -0.25 });
    k.play("dotara", "S _ S P _ P S' _ S _ S P _ m G _ | m _ m D _ D S' _ S _ S P _ m G R", { on: "4-15", gain: 0.4, pan: 0.35, rev: 0.22 });
    k.beat(DHOLAK, "O.nkonk.O.nkonkn | O.nkonk.OnnkOnOn", { gain: 0.6, rev: 0.15 });
    k.beat({ k: "khartal", q: "khartal:.5" }, "k.qqk.qqk.qqkqkq | kqqqkqqqkqkqkqkq", { on: "2-15", gain: 0.24, pan: 0.45, rev: 0.16 });
    k.beat({ c: "crowd:.8" }, "....c.......c...", { on: "8-15", gain: 0.32, rev: 0.2 });
    k.beat({ g: "ghungroo" }, "g...g...g.g.g...", { on: "4-15", gain: 0.18, pan: -0.45 });
    k.bass("upright", "S:M m:M S:M P:M", "1--.5-1-..1-5---", { on: "4-15", gain: 0.45 });
  } },
  // drums of war and triumph
  nagada: { bpm: 96, drums: 0.36, beats: 4, bars: 16, intro: 2, sa: 62, space: "temple", play(k) {
    k.shankh(-2, 0, 3.4, 0.5);
    k.beat({ N: "nagada", h: "nagadahi" }, "N.......N....... | N...N...N.N.NhNh", { on: "in", gain: 0.75, rev: 0.35 });
    k.beat({ N: "nagada", h: "nagadahi", l: "nagadahi:.5", b: "boom:.8" }, "N..hN..hN.h.Nhhh | N..hN..hNhNhNhNh", { gain: 0.8, rev: 0.28 });
    k.beat({ t: "tasha:.5", T: "tasha" }, "T.ttT.ttTtttTttt", { on: "4-15", gain: 0.34, rev: 0.22, pan: 0.25 });
    k.beat({ j: "jhanjh" }, "j.......j.......", { gain: 0.24, rev: 0.35, pan: -0.3 });
    k.sing("horn", "S - - S - - R - | g - - - R - S - | S - - S - - R - | P - - - m - g - | P - - P - - d - | P - - - m g R - | g - m - R - g - | S - - - - - - -", { oct: 0, gain: 0.72, players: 4, spread: 10, rev: 0.4 });
    k.sing("brass", "P - - - - - - - | g' - - - - - - - | S' - - - - - - - | R' - - - - - - - | P - - - - - - - | g' - - - - - - - | R' - - - - - - - | S' - - - - - - -", { on: "8-15", gain: 0.42, players: 3, rev: 0.4 });
    k.sing("aah", "S - - - S - - - | S - - - S - - - | S - - - S - - - | P, - - - P, - - - | S - - - S - - - | g - - - g - - - | n, - - - n, - - - | S - - - S - - -", { along: true, on: "4-15", gain: 0.5, players: 8, spread: 15, rev: 0.5 });
    k.choir("violin", "S:m S:m d:M P:5 S:m g:M n:M S:m", { on: "4-15", gain: 0.4, players: 4, rev: 0.42 });
    k.bass("sub", "S:m S:m d:M P:5 S:m g:M n:M S:m", "1-------1---1---", { gain: 0.5 });
  } },
  // kites over the terraces
  afro: { bpm: 118, drums: 0.4, beats: 4, bars: 20, intro: 2, sa: 60, space: "room", play(k) {
    const p = "S:m9 d:M7 g:M7 n:6";
    k.arp("kalimba", "S:m g:M", "0 2 3 . 4 3 . 2 0 2 4 . 3 2 . 3", { on: "in", gain: 0.5, rev: 0.3, oct: 1 });
    k.rise(0, 1, 0.2); k.rise(8, 1, 0.25);
    k.beat({ k: "kick" }, "k...k...k...k...", { gain: 0.85, rev: 0.02 });
    k.beat({ x: "shaker:.7", X: "shaker" }, "x.Xxx.Xxx.Xxx.Xx", { gain: 0.3, pan: 0.3, rev: 0.08 });
    k.beat({ c: "clap:.8", r: "rim" }, "....c..r..r.c... | ....c..r..r.c.r.", { on: "2-19", gain: 0.4, rev: 0.16 });
    k.beat(DHOLAK, "..n..nk..n.o.nk.", { on: "4-19", gain: 0.44, rev: 0.16, pan: -0.25 });
    k.bass("bass", p, "1--..1-..1-.1-8-", { on: "2-19", gain: 0.62, duck: 0.5 });
    k.arp("kalimba", p, "0 2 3 . 4 3 . 2 0 2 4 . 3 2 . 3", { gain: 0.42, rev: 0.28, pan: 0.35, oct: 1 });
    k.sing("bansuri", "S' - - n S' - g' - | ~R' - S' n P - - - | n - - P n - S' - | g' - R' - n - - - | g' - - R' g' - P' - | ~m' - g' R' S' - - - | n - S' R' ~g' - R' S' | n - - - P - n -", { on: "4-19", gain: 0.74, rev: 0.36, echo: 0.22 });
    k.choir("aah", p, { on: "12-19", gain: 0.3, rev: 0.45, duck: 0.4 });
    k.arp("epiano", p, "0+1+2 . . 1+2+3 . . 0+1+2 . . . 1+2+3 . . . . .", { gain: 0.34, rev: 0.25, duck: 0.35 });
  } },
  // late evening, sitar on a slow beat
  lofi: { bpm: 80, drums: 0.42, beats: 4, bars: 12, intro: 2, sa: 60, space: "room", swing: 0.14, play(k) {
    const p = "D:m7 R:m7 P:7 S:M7";
    k.arp("epiano", "D:m7 P:7", "0+1+2+3 . . . . . 1+2+3 . . . . . . . . .", { on: "in", gain: 0.6, rev: 0.3 });
    k.arp("epiano", p, "0+1+2+3 . . . . . 1+2+3 . . . 0+2+3 . . . . .", { gain: 0.5, rev: 0.28 });
    k.beat({ k: "kicksoft", s: "snare:.5", r: "rim:.7" }, "k......kk.k..... | k......kk.k...k.", { gain: 0.8, rev: 0.05 });
    k.beat({ s: "snare:.55", r: "rim" }, "....s.......s...", { gain: 0.46, rev: 0.18 });
    k.beat({ h: "hat:.5" }, "h.h.h.hhh.h.h.h.", { gain: 0.16, pan: 0.2 });
    k.play("sitar", "G' - ~R' S' D - S' - | R' - S' D P - - - | N - ~S' N D P D - | G - P - D - - - | S' - ~R' G' R' S' D - | P - D ~S' D P G - | m - P D ~S' - N - | S' - - - _ _ _ _", { on: "0-11", gain: 0.62, rev: 0.28, echo: 0.24, ring: 0.3 });
    k.sing("bansuri", "D - - - P - G - | ~R - - - - - _ _ | P - - - ~N - D - | P - - - - - _ _", { on: "4-11", oct: 1, gain: 0.42, rev: 0.45, pan: -0.2 });
    k.beat(TABLA, "..n...t...n.u...", { on: "4-11", gain: 0.3, rev: 0.25, pan: 0.3 });
    k.bass("upright", p, "1----.1-5---..8-", { gain: 0.66 });
  } },
};
