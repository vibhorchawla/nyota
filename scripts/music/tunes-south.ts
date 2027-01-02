/** Temples, the south, the east, the hills, and evenings of qawwali. */
import { DHOLAK, TABLA, type Tune } from "./tunes-north.ts";

export const SOUTH: Record<string, Tune> = {
  // Ganpati: fifty dhols and fifty tashas down one road
  ganpati: { bpm: 112, drums: 0.34, beats: 4, bars: 20, intro: 2, sa: 62, space: "room", play(k) {
    k.shankh(-2, 0, 2.6, 0.45);
    k.beat({ t: "tasha:.5", T: "tasha", B: "boom" }, "ttttTtttttttTttt | BtttBtttBtBtBBBB", { on: "in", gain: 0.6, rev: 0.22, fade: "up" });
    k.beat({ B: "boom", b: "boom:.6" }, "B..b..B.B..b.B.. | B..b..B.B.BbB.B.", { gain: 0.95, rev: 0.16 });
    k.beat({ B: "boom:.8", N: "nagada:.7" }, "N.......B....... | N.......B...B...", { gain: 0.5, rev: 0.22, pan: -0.2 });
    k.beat({ t: "tasha:.45", T: "tasha" }, "TtttTttTttTtTttt | TtttTttTTtTtTTTT", { gain: 0.46, rev: 0.2, pan: 0.25 });
    k.beat({ j: "jhanjh:.8", m: "manjirashut" }, "j.m.j.m.j.m.j.mm", { gain: 0.18, rev: 0.25, pan: -0.35 });
    k.sing("shehnai", "S' - S' R' S' - D - | P - D S' D - P - | G - P D P - G R | S - R - G - - - | S' - S' R' G' - R' - | S' - D P D - S' - | P D S' D P G R G | S - S - S - - -", { on: "4-11", gain: 0.66, rev: 0.3 });
    k.sing("brass", "S - S - G - P - | D - D P G - - - | P - P - D - S' - | D - P - G - - - | S' - S' - D - P - | G - P D P - - - | G - R - S - R G | S - S - S - - -", { on: "12-19", gain: 0.6, oct: 0, players: 3, spread: 12, rev: 0.24 });
    k.sing("aah", "S' - _ _ S' - _ _ | _ _ _ _ _ _ _ _", { on: "4-19", gain: 0.42, players: 8, spread: 22, rev: 0.3 });
    k.beat({ h: "ghanti:.7" }, "h.......h.......", { on: "12-19", gain: 0.16, rev: 0.4, pan: 0.4 });
  } },
  // lamps circling, bells in time
  aarti: { bpm: 92, beats: 4, bars: 16, intro: 2, sa: 62, space: "temple", play(k) {
    k.drone(0.45);
    k.shankh(-2, 0, 3, 0.5); k.hit("ghanta", -1, 0, { gain: 0.4 }); k.hit("ghanta", -1, 2, { gain: 0.3 });
    const a = "S - S R G - G - | G m G R G - - - | R - R G m - m - | m P m G R - - - | G - P - P - D P | m - P m G - R - | S - R G R - N, - | S - - - - - _ _", b = "S' - S' N D - P - | D - N D P - - - | P - D P m - G - | m - P m G - - - | G - m P D - P - | m - G R G - m - | P - m G R - N, - | S - - - - - _ _";
    k.sing("harmonium", `${a} | ${b}`, { gain: 0.52, rev: 0.3 });
    k.sing("bansuri", b, { on: "8-15", oct: 0, gain: 0.5, rev: 0.45, pan: 0.2 });
    k.sing("aah", a, { on: "0-7", gain: 0.42, players: 8, spread: 16, rev: 0.5 });
    k.beat(DHOLAK, "O.nkonk.O.nkonnk", { gain: 0.46, rev: 0.2 });
    k.beat({ g: "ghanti" }, "g.g.g.g.g.g.g.g.", { gain: 0.11, pan: 0.4, rev: 0.4 });
    k.beat({ m: "manjira:.6", s: "manjirashut" }, "m.s.m.s.m.s.m.ss", { gain: 0.16, pan: -0.35, rev: 0.3 });
    k.beat({ c: "crowd:.8" }, "....c.......c...", { on: "4-15", gain: 0.3, rev: 0.3 });
    k.beat({ G: "ghanta:.8" }, "G............... | ................", { gain: 0.18, rev: 0.5 });
    k.choir("violin", "S:M S:M m:M P:M S:M m:M P:M S:M", { on: "8-15", gain: 0.26, rev: 0.5, players: 3 });
  } },
  // a flute by the river at Vrindavan
  krishna: { bpm: 90, beats: 4, bars: 16, intro: 2, sa: 64, space: "temple", play(k) {
    k.drone(0.45);
    k.sing("bansuri", "P - - - ~D - S' - | ~R' - S' D P - - -", { on: "in", gain: 0.7, rev: 0.55, echo: 0.2 });
    k.sing("bansuri", "G' - - R' S' - D - | ~S' - - - D - P - | G - P D ~S' - D P | G - - - R - S - | G - P - D - S' - | (S'R')S' - - D P - - - | D S' R' S' D P G R | S - - - - - _ _ | S' - R' - ~G' - - R' | S' - D - S' - - - | P - D S' ~R' - S' D | P - - - G - P - | G' R' S' D R' S' D P | S' D P G D P G R | G - P D S' - D P | S' - - - _ _ _ _", { gain: 0.82, rev: 0.48, echo: 0.16 });
    const p = "S:M S:M D,:m S:M S:M S:M D,:m/P,:M S:M S:M D,:m P,:M S:M S:M D,:m S:M S:M";
    k.arp("santoor", p, "0 2 3 4 5 4 3 2", { on: "4-15", gain: 0.34, ring: 1, rev: 0.45, pan: -0.3 });
    k.beat({ ...TABLA, O: "dhoom", n: "taa:.7" }, "O.n.n.O.O.n.n.nn", { on: "2-15", gain: 0.4, rev: 0.24 });
    k.beat({ m: "manjira", s: "manjirashut" }, "m.s.m.s.m.s.m.s.", { on: "4-15", gain: 0.15, pan: 0.4, rev: 0.4 });
    k.beat({ g: "ghungroo" }, "..g...g...g...g.", { on: "8-15", gain: 0.16, pan: -0.4, rev: 0.3 });
    k.choir("ooh", p, { gain: 0.34, rev: 0.6, players: 3 });
    k.choir("violin", p, { on: "8-15", gain: 0.24, rev: 0.5, players: 3 });
  } },
  // Darbari, damru and a long breath
  shiva: { bpm: 76, beats: 4, bars: 12, intro: 2, sa: 57, space: "temple", play(k) {
    k.drone(0.55); k.shankh(-2, 0, 4, 0.5); k.hit("gong", -2, 0, { gain: 0.5 }); k.hit("gong", 0, 0, { gain: 0.45 }); k.hit("gong", 8, 0, { gain: 0.4 });
    k.beat({ d: "damru", D: "damru:.6" }, "d.D.dDdDd.D.dDdD", { on: "last", gain: 0.3, rev: 0.4, pan: 0.3 });
    k.sing("aah", "S - - - - - - - | P, - - - d, - n, - | S - - - - - - - | g - - - R - S - | S - - - - - - - | P - - - m - - - | g - - - m - R - | S - - - - - - -", { gain: 0.66, players: 8, spread: 14, rev: 0.6 });
    k.sing("horn", "S, - - - - - - - | S, - - - - - - - | P,, - - - - - - - | S, - - - - - - -", { gain: 0.55, players: 3, rev: 0.5 });
    k.sing("bansuri", "S' - - - ~n - d - | ~n - P - - - - - | m - P - ~g - m - | R - - - S - - - | P - - - ~S' - - - | R' - S' - d - n - | P - m - g - m R | S - - - - - _ _", { on: "4-11", gain: 0.62, rev: 0.55, echo: 0.22 });
    k.beat({ N: "nagada", n: "nagadahi:.7" }, "N.......N..n.... | N.......N..n.nnn", { gain: 0.66, rev: 0.35 });
    k.beat({ d: "damru", D: "damru:.5" }, "d...D.d.d...DdDd", { on: "4-11", gain: 0.22, rev: 0.4, pan: 0.35 });
    k.beat(TABLA, "D...e.k.n...Dgek", { on: "4-11", gain: 0.36, rev: 0.25, pan: -0.15 });
    k.beat({ G: "ghanta" }, "G............... | ................", { gain: 0.2, rev: 0.6 });
    k.choir("violin", "S:5", { on: "4-11", gain: 0.34, players: 4, rev: 0.5 });
  } },
  // the muhurtham, when everyone throws the rice
  nadaswaram: { bpm: 100, beats: 4, bars: 16, intro: 2, sa: 61, space: "hall", play(k) {
    k.drone(0.4);
    k.beat({ T: "thavil", t: "thavil:.6", l: "thavillow" }, "l.tTl.tTltTtlTtT | lttTlttTlTlTlTTT", { on: "in", gain: 0.56, rev: 0.22 });
    k.sing("nadaswaram", "_ _ _ _ S' - R' - | (S'R')S' - N P G R S -", { on: "in", gain: 0.5, rev: 0.34 });
    k.sing("nadaswaram", "S - R G P - - - | (PN)P - G R G - - - | P - N - S' - N P | N - P G R - S - | G - P N S' - R' - | (S'R')S' - N P N - - - | S' N P G P G R S | R - - G S - - - | S' - R' - G' - R' S' | N - R' S' N P - - | G - P - N - S' - | R' - - S' N - P - | G' R' S' N R' S' N P | S' N P G N P G R | G P N S' N P G R | S - - - - - _ _", { gain: 0.72, rev: 0.3, echo: 0.06 });
    k.sing("nadaswaram", "S - - - - - - - | S - - - - - - -", { oct: -1, gain: 0.3, rev: 0.34, pan: 0.35 });
    k.beat({ T: "thavil", t: "thavil:.6", l: "thavillow" }, "l.tTt.Ttl.tTltTt | l.tTt.TtlTtTlTTT", { gain: 0.58, rev: 0.2 });
    k.beat({ m: "manjira:.8", s: "manjirashut" }, "m...s...m.s.s...", { gain: 0.16, pan: 0.4, rev: 0.3 });
    k.choir("violin", "S:5", { on: "8-15", gain: 0.24, rev: 0.45, players: 3 });
  } },
  // Ugadi morning: veena and mridangam in Mohanam
  veena: { bpm: 84, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    k.drone(0.45);
    k.play("veena", "S - ~R G - - P - | ~D - P G R - S -", { on: "in", gain: 0.8, rev: 0.34, ring: 0.5 });
    k.play("veena", "G - G R S R G P | D - ~P G P - - - | G P D S' ~D - P G | R - ~G R S - - - | S R G P ~G - R S | D, - S R ~G - - - | P D S' R' ~S' - D P | G R S R S - - - | S' - ~R' S' D - S' - | R' - ~G' R' S' - D P | D S' ~R' S' D P G P | D - ~P - G - R - | G P D P S' D R' S' | G' R' S' D R' S' D P | S' D P G D P G R | S - - - - - _ _", { gain: 0.85, rev: 0.3, ring: 0.4, echo: 0.08 });
    k.sing("violin", "G - - - R - S - | P - - - - - - - | D - - - P - G - | R - - - S - - -", { on: "8-15", gain: 0.46, rev: 0.4, pan: 0.3 });
    k.beat({ T: "tham", d: "dhim", n: "nam", k: "ki" }, "T.nkd.n.T.nknkdn | T.nkd.n.TkndTknn", { on: "0-15", gain: 0.5, rev: 0.2 });
    k.beat({ g: "ghatam:.8" }, "..gg..g.g.gg.g.g", { on: "4-15", gain: 0.24, pan: -0.35, rev: 0.15 });
    k.beat({ m: "manjira:.7", s: "manjirashut" }, "m...s...m...s...", { on: "4-15", gain: 0.12, pan: 0.4, rev: 0.3 });
  } },
  // Pooram and Onam: chendas building under the boats
  kerala: { bpm: 348, drums: 0.5, beats: 12, bars: 24, intro: 2, sa: 62, space: "room", play(k) {
    k.beat({ C: "chenda", c: "chenda:.55", L: "chendalow" }, "L..C..L..C.. | LccCccLccCCC", { on: "in", gain: 0.62, rev: 0.22 });
    k.beat({ C: "chenda", c: "chenda:.5" }, "C.cC.cC.cCcc | C.cCccC.cCCC", { on: "0-7", gain: 0.44, rev: 0.2, pan: 0.15 });
    k.beat({ C: "chenda", c: "chenda:.5" }, "CccCccCccCcc | CccCccCcCCcC", { on: "8-23", gain: 0.48, rev: 0.2, pan: 0.15 });
    k.beat({ L: "chendalow", l: "chendalow:.6" }, "L.....L..l..", { gain: 0.72, rev: 0.18 });
    k.beat({ j: "jhanjh:.8", m: "manjirashut" }, "j..m..j..m..", { gain: 0.2, rev: 0.25, pan: -0.35 });
    const a = "S - S R - G P - - G - - | P - D P - G R - - - - - | G - P D - S' D - P G - P | D - P G - R S - - - - -", b = "S' - S' D - S' R' - - S' - - | D - S' D - P G - - - - - | P - D S' - R' S' - D P - D | P - G R - G S - - - - -";
    k.sing("nadaswaram", `${a} | ${b}`, { on: "0-7,16-23", gain: 0.56, rev: 0.26 });
    k.sing("aah", "S' - - S' - - _ _ _ _ _ _ | _ _ _ _ _ _ S' - - D - -", { on: "4-7,16-23", gain: 0.46, players: 8, spread: 20, rev: 0.3 });
    k.sing("bansuri", `${b} | ${a}`, { on: "8-15", gain: 0.68, rev: 0.34, echo: 0.1 });
    k.beat({ e: "edakka" }, "e..e.ee..e.e", { on: "8-15", gain: 0.34, pan: 0.35, rev: 0.25 });
    k.sing("horn", "S - - - - - P, - - - - - | S - - - - - - - - - - -", { on: "8-23", gain: 0.42, players: 3, rev: 0.3 });
    k.bass("ebass", "S:M D,:m P,:M S:M", "1--..1--.5..", { on: "4-23", gain: 0.5 });
  } },
  // Pongal on the street
  kuthu: { bpm: 432, drums: 0.34, beats: 12, bars: 28, intro: 2, sa: 60, space: "room", play(k) {
    k.beat({ P: "parai", p: "parai:.6", T: "thavil" }, "P.pP.pP.pP.p | PppPppPPPPPP", { on: "in", gain: 0.66, rev: 0.2 });
    k.rise(0, 1, 0.2);
    k.beat({ P: "parai", p: "parai:.55", T: "thavil" }, "P.pPp.P.pPpp | P.pPp.PpPPpP", { gain: 0.52, rev: 0.16, pan: 0.15 });
    k.beat({ T: "thavil", t: "thavil:.55", l: "thavillow" }, "l.tT.tl.tTtt", { on: "4-27", gain: 0.44, rev: 0.16, pan: -0.25 });
    k.beat({ e: "kick", s: "crowd" }, "e..s..e.es..", { gain: 0.85, rev: 0.05 });
    k.sing("nadaswaram", "S' - S' S' - n S' - g' S' - - | n - S' n - P m - - P - - | m - P n - S' n - P m - g | S - g m - P S' - - - - - | g' - g' g' - R' S' - R' n - - | S' - n P - n S' - - - - - | P - n S' - n P - m g - m | P - m g - S S - - - - -", { on: "4-11,20-27", gain: 0.6, rev: 0.22 });
    k.sing("brass", "S' - - _ _ _ S' - - n - - | P - - _ _ _ _ _ _ _ _ _ | m - - _ _ _ P - - n - - | S' - - _ _ _ _ _ _ _ _ _", { on: "12-27", gain: 0.5, players: 4, spread: 12, rev: 0.2 });
    k.play("lead", "S' _ S' g' _ S' n _ S' P _ n | S' _ S' g' _ m' g' _ S' n _ _", { on: "12-19", gain: 0.44, rev: 0.16, echo: 0.1 });
    k.sing("aah", "_ _ _ _ _ _ S' - _ S' - _", { on: "4-27", gain: 0.4, players: 8, spread: 24, rev: 0.22 });
    k.beat({ m: "manjirashut" }, "m.mm.mm.mm.m", { gain: 0.15, pan: 0.4, rev: 0.12 });
    k.bass("bass", "S:m S:m n,:M S:m", "1..1..1.11..", { gain: 0.66, duck: 0.35 });
  } },
  // five days of Durga Puja
  dhak: { bpm: 360, beats: 12, bars: 24, intro: 2, sa: 62, space: "hall", play(k) {
    k.shankh(-2, 0, 3, 0.55);
    k.beat({ D: "dhak", d: "dhakhi" }, "D.....D..... | D.dD.dDddDdd", { on: "in", gain: 0.6, rev: 0.26 });
    k.beat({ D: "dhak", d: "dhakhi:.8", t: "dhakhi:.45" }, "D.tdttD.tdtt | D.tdttDtddtd", { gain: 0.66, rev: 0.22 });
    k.beat({ D: "dhak", d: "dhakhi:.6" }, "D..d..D.Dd.d", { on: "8-23", gain: 0.46, rev: 0.26, pan: -0.3 });
    k.beat({ k: "kansor", q: "kansor:.5" }, "k..q.qk..q.q", { gain: 0.24, pan: 0.35, rev: 0.25 });
    k.sing("shehnai", "S - R G - P D - - P - - | G - P G - R S - - - - - | G - P D - S' R' - - S' - - | D - P G - P D - - - - - | S' - R' G' - R' S' - D P - - | D - S' D - P G - - R - - | S - R G - P G - R S - D, | S - - - - - - - - - - -", { on: "4-11,16-23", gain: 0.62, rev: 0.34 });
    k.sing("bansuri", "P - D S' - - D - P G - - | D - - - - - - - - - - - | D - S' R' - - S' - D P - - | G - - - - - - - - - - -", { on: "12-15", oct: 0, gain: 0.62, rev: 0.42, echo: 0.14 });
    k.sing("aah", "S' - - - - - - - - - - - | D - - - - - - - - - - - | G - - - - - P - - - - - | D - - - - - - - - - - - | S' - - - - - - - - - - - | D - - - - - - - - - - - | P - - - - - - - - - - - | S' - - - - - - - - - - -", { on: "8-23", gain: 0.36, players: 8, spread: 15, rev: 0.45 });
    k.beat({ j: "jhanjh:.7" }, "j.....j.....", { on: "8-23", gain: 0.14, rev: 0.3, pan: -0.4 });
    k.hit("ghanta", 0, 0, { gain: 0.26 }); k.hit("ghanta", 12, 0, { gain: 0.26 });
    k.choir("violin", "S:M D,:m S:M D,:m S:M D,:m P,:M S:M", { on: "8-23", gain: 0.28, players: 3, rev: 0.45 });
  } },
  // a baul on the village path, the first of Boishakh
  baul: { bpm: 336, beats: 12, bars: 24, intro: 2, sa: 62, space: "room", play(k) {
    k.play("dotara", "S _ S P _ S' D _ P G _ R | S _ S P _ S' D _ P G _ P", { on: "in", gain: 0.66, rev: 0.22 });
    k.play("dotara", "S _ S P _ S' D _ P G _ R | S _ S P _ S' D _ P G _ P | m _ m D _ S' D _ P m _ G | P _ P R' _ S' D _ P G _ R", { gain: 0.5, rev: 0.2, pan: -0.25 });
    k.sing("bansuri", "S' - - S' - R' G' - - - - - | R' - - S' - D P - - - - - | m - - P - D ~S' - - D - - | P - - G - R S - - - - - | G - - G - P D - - - - - | S' - - D - P G - - - - - | m - P D - P m - G R - G | S - - - - - - - - _ _ _", { on: "0-7,16-23", gain: 0.72, rev: 0.34, echo: 0.1 });
    k.sing("sarangi", "S' - - D - P G - - P - - | D - - S' - D P - - - - - | G - - P - D ~S' - - R' - - | S' - - D - P G - - - - - | m - - D - S' R' - - S' - - | D - - P - G P - - - - - | G - - R - S D, - - S - - | S - - - - - - - - _ _ _", { on: "8-15", gain: 0.72, rev: 0.34 });
    k.beat({ K: "khol", k: "khol:.55", L: "khollow" }, "L.kK.kL.kKkk", { gain: 0.56, rev: 0.16 });
    k.beat({ m: "manjira:.7", s: "manjirashut" }, "m..s..m..s.s", { gain: 0.16, pan: 0.4, rev: 0.25 });
    k.beat({ g: "ghungroo" }, "g.....g..g..", { on: "4-23", gain: 0.18, pan: -0.4 });
    k.bass("upright", "S:M S:M m,:M P,:M", "1--..51--...", { on: "4-23", gain: 0.5 });
  } },
  // Assam in April
  bihu: { bpm: 414, beats: 12, bars: 28, intro: 2, sa: 62, space: "room", play(k) {
    k.sing("pepa", "S - - - - - - - - - - - | S - g S - g m - g S - -", { on: "in", gain: 0.56, rev: 0.26 });
    k.beat({ D: "dhak", d: "dhakhi", t: "dhakhi:.5" }, "D.td.tD.tdtd", { on: "last", gain: 0.5, rev: 0.16 });
    k.beat({ D: "dhak", d: "dhakhi", t: "dhakhi:.5" }, "D.td.tDttd.t | D.td.tDtdtdd", { gain: 0.58, rev: 0.15 });
    k.beat({ c: "crowd" }, "c..c..c..c.c", { gain: 0.32, rev: 0.15 });
    k.beat({ t: "stick", T: "stick:.5" }, "t.Tt.Tt.Tt.T", { gain: 0.14, pan: 0.45 });
    k.sing("pepa", "S - g S - n, S - - - - - | g - m g - S g - - - - - | m - P m - g m - g S - - | n, - S g - S S - - - - -", { on: "4-11,20-27", gain: 0.58, rev: 0.2 });
    k.sing("bansuri", "P - n P - m P - - - - - | S' - n P - m g - - - - - | m - P n - P m - g S - g | m - g S - n, S - - - - - | S' - - n - S' g' - - S' - - | n - S' n - P m - - - - - | P - m g - m P - m g - S | n, - S g - S S - - - - -", { on: "12-19", gain: 0.72, rev: 0.28, echo: 0.1 });
    k.sing("bansuri", "S - g S - n, S - - - - - | g - m g - S g - - - - - | m - P m - g m - g S - - | n, - S g - S S - - - - -", { on: "20-27", oct: 1, gain: 0.5, rev: 0.28 });
    k.sing("aah", "S' - - _ _ _ S' - - n - -", { on: "12-27", gain: 0.36, players: 6, spread: 22, rev: 0.25 });
    k.beat({ m: "manjirashut" }, "m..m..m..m..", { gain: 0.16, pan: -0.4, rev: 0.2 });
    k.bass("ebass", "S:m S:m n,:M S:m", "1.....1..5..", { on: "4-27", gain: 0.5 });
  } },
  // Losar, prayer flags and a long horn
  himal: { bpm: 80, beats: 4, bars: 12, intro: 2, sa: 60, space: "temple", play(k) {
    k.hit("gong", -2, 0, { gain: 0.55 }); k.hit("gong", 4, 0, { gain: 0.4 }); k.hit("gong", 8, 0, { gain: 0.4 });
    const p = "S:M S:M D,:m P,:M S:M S:M D,:m S:M S:M P,:M D,:m S:M";
    k.play("bowl", "S _ _ _ | S _ _ _ | D _ _ _ | P _ _ _ | S _ _ _ | P _ _ _ | D _ _ _ | S _ _ _ | S _ _ _ | P _ _ _ | D _ _ _ | S _ _ _", { along: true, on: "in,all", gain: 0.5, rev: 0.5 });
    k.sing("horn", "S,, - - - | S,, - - - | D,,, - - - | P,,, - - - | S,, - - - | S,, - - - | D,,, - - - | S,, - - - | S,, - - - | P,,, - - - | D,,, - - - | S,, - - -", { along: true, on: "in,all", oct: 1, gain: 0.5, players: 3, rev: 0.5 });
    k.sing("bansuri", "G - P - ~D - - - | P - G R ~G - - - | D - S' - ~R' - S' - | D - - - P - - - | G' - R' S' ~D - S' - | P - - - G - P - | D - P G R - G - | S - - - - - _ _ | S' - R' - ~G' - - - | R' - S' D P - - - | G - P D ~S' - D P | S' - - - - - _ _", { gain: 0.76, rev: 0.55, echo: 0.2 });
    k.arp("dotara", p, "0 . 2 . 3 2 . 3", { on: "0-11", gain: 0.4, rev: 0.3, pan: -0.3, ring: 0.4 });
    k.beat({ D: "daf", t: "daftek:.5" }, "D...t.t.D.D.t...", { on: "2-11", gain: 0.5, rev: 0.25 });
    k.beat({ g: "ghanti:.7", m: "manjira:.5" }, "g.......m.......", { gain: 0.14, pan: 0.4, rev: 0.5 });
    k.choir("ooh", p, { gain: 0.36, rev: 0.6, players: 3 });
  } },
  // Hornbill: log drums and a hundred voices
  tribal: { bpm: 104, drums: 0.38, beats: 4, bars: 16, intro: 2, sa: 57, space: "hall", play(k) {
    k.beat({ L: "log", h: "loghi" }, "L...L...L...L... | L.hLL.hLL.hLLhLh", { on: "in", gain: 0.75, rev: 0.25 });
    k.beat({ L: "log", h: "loghi", q: "loghi:.5" }, "L.qhL.hqLqhLL.hq | L.qhL.hqLhLhLhhh", { gain: 0.75, rev: 0.22 });
    k.beat({ N: "nagada", n: "nagada:.6" }, "N.......N.n..... | N.......N.n.N...", { gain: 0.56, rev: 0.28 });
    k.beat({ c: "crowd" }, "....c.......c...", { on: "4-15", gain: 0.42, rev: 0.25 });
    k.beat({ x: "shaker:.8", s: "stick:.4" }, "x.xsx.xsx.xsx.xx", { on: "2-15", gain: 0.2, pan: 0.35 });
    k.sing("aah", "S' - - _ S' - R' - | g' - R' S' n - - - | P - n - S' - - - | n - P - S' - - - | g' - g' R' S' - n - | S' - R' - g' - - - | R' S' n P n - S' - | S' - - - - - _ _", { on: "4-15", gain: 0.66, players: 10, spread: 20, rev: 0.34 });
    k.sing("aah", "S - - _ S - - - | P, - - - n, - - -", { on: "4-15", gain: 0.5, players: 6, spread: 16, rev: 0.34 });
    k.sing("bansuri", "_ _ _ _ _ _ _ _ | _ _ _ _ P' - g' R' | _ _ _ _ _ _ _ _ | _ _ _ _ S' R' g' -", { gain: 0.56, rev: 0.45, echo: 0.24, pan: -0.2 });
    k.bass("sub", "S:m S:m n,:M S:m", "1...1...1-......", { on: "4-15", gain: 0.5 });
  } },
  // qawwali, when the clapping starts
  qawwali: { bpm: 108, drums: 0.46, beats: 4, bars: 20, intro: 2, sa: 61, space: "hall", play(k) {
    k.sing("harmonium", "S - R G - m P - | n D P m G - R -", { on: "in", gain: 0.6, rev: 0.26 });
    k.beat(DHOLAK, "........Onnkonnn", { on: "last", gain: 0.55, rev: 0.16 });
    const p = "S:M S:M S:M S:M n,:M m,:M S:M S:M S:M S:M S:M n,:M n,:M n,:M m,:M n,:M/S:M S:M S:M S:M S:M";
    const a = "S - S R G - G - | m G R G S - - - | G - m P P - D P | m - G m P - - - | n - n D P - m - | P D P m G - R - | G - m G R - S - | S - - - - - _ _", b = "S' - S' n S' - R' - | G' - R' S' n - D - | P - n - S' - - - | n - D P m - G - | m P n S' ~R' - S' - | n - D P m P D P | m - G R G - m - | R - S - S - - -";
    const song = `${a} | ${b} | S' - n D P - m - | P - m G R - G - | S R G m P m G R | S - S - S - _ _`;
    k.sing("harmonium", song, { gain: 0.56, rev: 0.25, pan: -0.15 });
    k.sing("sarangi", b, { on: "8-15", gain: 0.66, rev: 0.34, echo: 0.1 });
    k.sing("aah", song, { along: true, on: "4-7,12-19", gain: 0.5, players: 8, spread: 18, rev: 0.32 });
    k.beat(DHOLAK, "O.nkonk.O.nkonnk | O.nkonk.OnnkonOn", { gain: 0.6, rev: 0.15 });
    k.beat(TABLA, "D.n.t.ngD.nkt.ge", { on: "0-19", gain: 0.34, rev: 0.16, pan: 0.2 });
    k.beat({ c: "crowd" }, "..c...c...c...c. | ..c...c...c.c.c.", { on: "0-19", gain: 0.5, rev: 0.2 });
    k.beat({ m: "manjirashut" }, "m.m.m.m.m.m.m.mm", { on: "8-19", gain: 0.13, pan: 0.4, rev: 0.2 });
    k.bass("ebass", p, "1-.1..5-1-.1.-8-", { on: "4-19", gain: 0.52 });
    k.choir("violin", p, { on: "12-19", gain: 0.3, players: 4, rev: 0.4 });
  } },
  // Nikah: an oud, a daf and a little rosewater
  oud: { bpm: 92, beats: 4, bars: 16, intro: 2, sa: 62, space: "hall", play(k) {
    k.play("oud", "S - r G - m P - | d P m G ~m G r S", { on: "in", gain: 0.85, rev: 0.34, ring: 0.3 });
    k.play("oud", "G - G m P - ~d P | m G r G ~m - G - | r - G m G - r S | r - - ~G S - - - | P - P d n - ~S' n | d - P m ~P - - - | m P d P m G r G | r - - ~G S - - -", { on: "0-7", gain: 0.85, rev: 0.28, ring: 0.3, echo: 0.08 });
    k.play("oud", "S _ P _ S' P _ S | S _ P _ S' P m G | S _ P _ S' P _ S | r _ G _ S _ _ _", { on: "8-15", gain: 0.5, rev: 0.26, ring: 0.3 });
    k.sing("violin", "S' - - - n - d - | P - - - ~d - P m | G - m P ~d - P - | m - - - G - - - | S' - r' - ~S' - n - | d - P - ~m - G - | r - G m ~P m G r | S - - - - - _ _", { on: "8-15", gain: 0.56, players: 5, rev: 0.42 });
    k.sing("clarinet", "_ _ _ _ S' n d P | _ _ _ _ _ _ _ _ | _ _ _ _ d P m G | _ _ _ _ _ _ _ _", { on: "8-15", gain: 0.46, rev: 0.4, pan: 0.3 });
    k.beat({ D: "daf", t: "daftek", q: "daftek:.5" }, "D.qt..t.D...t.qq | D.qt..t.D.D.t.qt", { gain: 0.58, rev: 0.22 });
    k.beat({ r: "tambourine:.6" }, "....r.......r.r.", { on: "4-15", gain: 0.16, pan: 0.35, rev: 0.2 });
    k.beat({ b: "kicksoft" }, "b.......b.b.....", { on: "4-15", gain: 0.5, rev: 0.08 });
    k.bass("upright", "S:5", "1--.5---1--5----", { on: "4-15", gain: 0.5 });
    k.arp("santoor", "S:5", "0 1 2 1 3 2 1 2", { on: "8-15", gain: 0.26, rev: 0.45, pan: -0.35, ring: 0.6 });
  } },
  // moonlight and one long prayer: Eid, Milad, iftar
  sufi: { bpm: 78, drums: 0.5, beats: 4, bars: 12, intro: 2, sa: 62, space: "temple", play(k) {
    k.drone(0.5, "P,");
    k.sing("sarangi", "S - - - ~R - g - | R - S - - - _ _", { on: "in", gain: 0.6, rev: 0.5 });
    k.sing("sarangi", "P - - - ~n - P - | m - g - ~m - - - | g - m P ~m - g R | S - - - - - _ _ | S' - - - ~n - S' - | ~R' - - S' n - P - | m - P n ~P - m g | g - R - S - _ _ | n - S' - ~g' - R' S' | R' - n - ~S' - - - | P - n P m - g R | S - - - - - _ _", { gain: 0.74, rev: 0.48, echo: 0.14 });
    k.play("rabab", "S _ P _ S' _ P _ | n, _ m _ n _ m _ | g _ P _ S' _ P _ | S _ P _ S' _ P _", { gain: 0.44, rev: 0.34, pan: -0.3, ring: 0.3 });
    k.beat({ D: "daf", t: "daftek:.6" }, "D.....t.D.D...t.", { on: "2-11", gain: 0.5, rev: 0.28 });
    k.beat(TABLA, "....n...t.n.n...", { on: "4-11", gain: 0.3, rev: 0.25, pan: 0.2 });
    k.sing("aah", "S - - - - - - - | n, - - - - - - - | g - - - - - - - | S - - - - - - -", { on: "4-11", gain: 0.42, players: 8, spread: 14, rev: 0.6 });
    k.choir("violin", "S:m n,:M g,:M S:m", { on: "0-11", gain: 0.34, players: 4, rev: 0.5 });
    k.bass("sub", "S:m n,:M g,:M S:m", "1-------5---1---", { on: "4-11", gain: 0.42 });
  } },
  // seven things on the table, and spring
  nowruz: { bpm: 372, beats: 12, bars: 24, intro: 2, sa: 62, space: "hall", play(k) {
    k.arp("santoor", "S:m n,:M", "0 2 3 4 3 2 0 2 3 4 3 2", { on: "in", gain: 0.56, ring: 0.8, rev: 0.4, fade: "up" });
    k.play("santoor", "S - R g - m P - - m - - | g - m g - R S - - - - - | R - g m - P D - - P - - | m - g R - g R - - - - - | P - D n - D P - m g - m | P - - m - g R - - - - - | g - m P - m g - R S - n, | S - - - - - - - - _ _ _", { gain: 0.7, rev: 0.3, ring: 0.5 });
    k.play("santoor", "S _ S S _ S S _ S S _ S", { gain: 0.16, rev: 0.3, pan: -0.3 });
    k.sing("violin", "S' - - - - - n - - D - - | P - - - - - - - - - - - | D - - - - - n - - S' - - | P - - - - - m - - g - - ", { on: "8-23", gain: 0.5, players: 5, rev: 0.42 });
    k.sing("clarinet", "P - m g - R g - - - - - | m - g R - S R - - - - - | n - D P - m P - - D - - | P - m g - R S - - - - -", { on: "16-23", gain: 0.5, rev: 0.34, pan: 0.25 });
    k.beat({ D: "daf", t: "daftek", q: "daftek:.5" }, "D.qt.qD.qt.q | D.qt.qDqqt.t", { gain: 0.62, rev: 0.22 });
    k.beat({ r: "tambourine:.5" }, "...r.....r.r", { on: "4-23", gain: 0.18, pan: 0.35 });
    k.bass("upright", "S:m S:m n,:M S:m", "1-----5-----", { on: "4-23", gain: 0.5 });
  } },
};
