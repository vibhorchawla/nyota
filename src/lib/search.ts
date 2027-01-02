/**
 * Finds cards for whatever someone calls their day: "rakhi", "deepawali", "पोंगल",
 * "grihapravesh", "festival in kerala", or a word spelled nearly right.
 */
import { DESIGNS, MOMENTS } from "./card";
import { bestOf, FESTIVALS_INDEX, type Festival } from "./festivals";
import { TEMPLATES, type Template } from "./templates";
import { WAYS } from "./ways";

export type Hit = { day?: Festival; cards: Template[] };

/** Lower case, no accents or apostrophes. Indian scripts keep their vowel signs. */
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/['’‘`\u0300-\u036f]/g, "").normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
/** One spelling for the many ways an Indian word is typed in English: deepawali, dipavali; pooja, puja; shaadi, shadi. */
const SOUNDS = new Map<string, string>();
const sound = (s: string): string => {
  let out = SOUNDS.get(s);
  if (out === undefined) {
    out = heard(s);
    if (SOUNDS.size > 6000) SOUNDS.clear();
    SOUNDS.set(s, out);
  }
  return out;
};
const heard = (s: string) =>
  s.replace(/(.)\1+/g, (m, c: string) => ("aeo".includes(c) ? m : c)).replace(/[aeiouy]*h\b/g, (m) => (m.length > 1 ? "a" : "")).replace(/ee|ea|y/g, "i").replace(/oo|ou/g, "u").replace(/aa/g, "a").replace(/w/g, "v").replace(/ph/g, "f").replace(/q|ck|c(?=[aou])/g, "k").replace(/z/g, "j").replace(/([bcdgjkpst])h/g, "$1").replace(/(.)\1+/g, "$1").replace(/a\b/g, "");

/**
 * Devanagari, Bengali, Gurmukhi, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam lay their
 * letters out in the same order, 128 apart, so one table reads them all. Vowels that stand alone
 * sit at 05-14, consonants at 15-39, vowel signs at 3E-4C.
 */
const VOWELS = "a a i i u u ri li e e e ai o o o au".split(" ");
const LETTERS = "k kh g gh ng ch chh j jh ny t th d dh n t th d dh n n p ph b bh m y r r l l l v sh sh s h".split(" ");
const SIGNS = "a i i u u ri ri e e e ai o o o au".split(" ");
/** What a word in an Indian script sounds like in English letters: पोंगल and பொங்கல் are both "pongal", near enough. */
function roman(s: string): string {
  return s.replace(/[\u0900-\u0d7f]+/g, (word) => {
    let out = "";
    let north = true;
    const cs = [...word];
    cs.forEach((c, i) => {
      const code = c.charCodeAt(0) - 0x900;
      const at = code & 127;
      const next = i + 1 < cs.length ? cs[i + 1].charCodeAt(0) & 127 : -1;
      if (code > 0x1ff) north = false;
      if (at >= 0x05 && at <= 0x14) out += VOWELS[at - 5];
      else if (at >= 0x15 && at <= 0x39) {
        const after = next === 0x3c ? (i + 2 < cs.length ? cs[i + 2].charCodeAt(0) & 127 : -1) : next;
        // a dot below turns d into the r of Lohri; a consonant with nothing after it carries a short a
        out += (at === 0x21 && next === 0x3c ? "r" : LETTERS[at - 0x15]) + ((after >= 0x3e && after <= 0x4d) ? "" : "ə");
      } else if (at >= 0x3e && at <= 0x4c) out += SIGNS[at - 0x3e];
      else if (at === 0x01 || at === 0x02 || at === 0x70) out += next >= 0x2a && next <= 0x2e ? "m" : "n";
      else if (at >= 0x66 && at <= 0x6f) out += at - 0x66;
      else if (code >= 0x47a) out += "nnrllk"[at - 0x7a];
    });
    // Hindi and its neighbours leave out the short a at the end of a word, and between spoken vowels: karava is karva
    if (north) for (out = out.replace(/ə$/, ""); ; ) {
      const less = out.replace(/([aeiouə][^aeiouə]h?)ə([^aeiouə]h?[aeiou])/, "$1$2");
      if (less === out) break;
      out = less;
    }
    return out.replace(/ə/g, "a");
  });
}

/** Words people add that say nothing about the day. */
const FILLER = new Set("a an the of for to in on at my our your his her their with and or card cards ecard ecards e invitation invitations invite invites inviting template templates design designs video greeting greetings wish wishes happy festival festivals celebration function ceremony event special day make create send ka ki ke liye nimantran amantran patra shubh shubhkamna shubhkamnae shubhkamnaen badhai parv tyohar utsav free online best new please want need i indian india".split(" "));
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Typing slips between two words, counted up to `most`. A pair of swapped letters is one slip. */
function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let back: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], back[j - 2] + 1);
    }
    if (Math.min(...row) > most) return most + 1;
    back = last;
    last = row;
  }
  return last[b.length];
}

/** How well one typed word fits one known word, 0 to 1. Names share most of their words, so each pair is worked out once. */
let typedLast = new Map<string, Map<string, number>>();
function fit(typed: string, known: string): number {
  let row = typedLast.get(typed);
  if (!row) {
    if (typedLast.size > 24) typedLast = new Map();
    typedLast.set(typed, (row = new Map()));
  }
  let n = row.get(known);
  if (n === undefined) row.set(known, (n = weigh(typed, known)));
  return n;
}
function weigh(typed: string, known: string): number {
  if (typed === known) return 1;
  // a few letters are enough while someone is still typing, but "eid" shouldn't wait for "eidgah"
  if (typed.length > 1 && known.startsWith(typed)) return 0.82 + (0.12 * typed.length) / known.length;
  const [a, b] = [sound(typed), sound(known)];
  if (a.length > 2 && a === b) return 0.9;
  if (a.length > 3 && b.startsWith(a)) return 0.76;
  const room = typed.length >= 8 ? 2 : typed.length >= 4 ? 1 : 0;
  if (room && slips(typed, known, room) <= room) return typed[0] === known[0] ? 0.72 : 0.6;
  if (room && a.length > 3 && slips(a, b, 1) <= 1) return 0.62;
  return 0;
}

/** How well a whole search fits a name: in full, then word by word. */
function match(words: string[], name: string): number {
  const typed = words.join(" ");
  if (typed === name) return 100;
  const known = name.split(" ");
  const joined = known.join("");
  if (words.join("") === joined) return 97;
  const each = words.map((w) => Math.max(0, ...known.map((k) => fit(w, k)), known.length > 1 ? fit(w, joined) * 0.98 : 0));
  if (each.some((n) => !n)) return 0;
  const mean = each.reduce((a, n) => a + n, 0) / each.length;
  // "raksha bandhan" for "raksha" beats a long name that merely mentions it
  return 40 + 50 * mean + (fit(words[0], known[0]) > 0.8 ? 4 : 0) - Math.min(8, (known.length - words.length) * 2);
}

type Entry = { day: Festival; names: string[]; where: string; month: string };
const DAYS: Entry[] = FESTIVALS_INDEX.map((day) => ({ day, names: [day.name, ...day.also].map(plain), where: plain(day.where ?? ""), month: day.on ? MONTHS[+day.on.slice(0, 2) - 1] : "" }));
const KIND_WORDS: [RegExp, Festival["kind"]][] = [[/^(shaadi|wedding|marriage)s?$/, "wedding"], [/^(puja|pooja)s?$/, "puja"]];
/** The everyday name of a colour, or nothing for greys. */
function colour(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (hi - lo < 34) return "";
  const at = hi === r ? ((g - b) / (hi - lo) + 6) % 6 : hi === g ? (b - r) / (hi - lo) + 2 : (r - g) / (hi - lo) + 4;
  return [[15, "red"], [40, "orange"], [66, "yellow gold"], [165, "green"], [195, "teal"], [255, "blue"], [300, "purple"], [342, "pink"], [360, "red"]].find(([to]) => at * 60 <= (to as number))![1] as string;
}
/** What each design is and how it looks: "neon", "marigold", "kite", "blue". */
const BODY = TEMPLATES.map((t) => {
  const { card } = t;
  return { t, words: [...new Set(plain(`${t.name} ${t.tags} ${card.occasion} ${t.group} ${WAYS[card.opener]} ${MOMENTS[card.moment].name} ${DESIGNS[card.design].replace(/\(.*\)/, "")} ${colour(card.palette.deep)} ${colour(card.palette.bloom[0])}`).split(" "))] };
});

function daysFor(words: string[]): { day: Festival; score: number }[] {
  return DAYS.flatMap(({ day, names, where, month }) => {
    let score = Math.max(...names.map((n, i) => match(words, n) - (i ? 1 : 0)));
    if (score < 95) {
      // "kerala", "october", "festival in punjab": the days that are most its own come first
      const place = words.every((w) => (w.length > 3 && where.split(" ").some((k) => k.startsWith(w))) || (month && (w === month || (w.length > 3 && month.startsWith(w)))));
      if (place) score = Math.max(score, 91 - where.split(" ").length * 0.5 + (day.say ? 0 : 2));
      if (KIND_WORDS.some(([re, kind]) => kind === day.kind && words.length === 1 && re.test(words[0]))) score = Math.max(score, 60);
    }
    return score > 0 ? [{ day, score }] : [];
  }).sort((a, b) => b.score - a.score);
}

/**
 * Cards for a search, the best first. `lead` means the first is plainly the day they meant.
 * `close` is set when nothing matched as typed and these are the nearest.
 */
export function search(q: string): Found {
  const typed = look(q);
  if (!typed.close) return typed;
  const heard = roman(q.normalize("NFC"));
  return heard === q ? typed : look(heard);
}
type Found = { hits: Hit[]; close: boolean; lead: boolean };
function look(q: string): Found {
  const all = plain(q).split(" ").filter(Boolean);
  if (!all.length) return { hits: [], close: false, lead: false };
  const kept = all.filter((w) => !FILLER.has(w));
  const words = kept.length ? kept : all;
  // try it as typed, filler and all: "women's day" and "new year" are names
  let days = daysFor(all);
  if (!days.length || days[0].score < 90) {
    const more = daysFor(words);
    days = [...days, ...more.filter((m) => !days.some((d) => d.day === m.day))].sort((a, b) => b.score - a.score);
  }
  let close = false;
  let guessed = false;
  if (!days.length && words.length > 1) {
    // "myra naming ceremony at home": let the words that mean something speak for the rest
    const votes = new Map<Festival, number>();
    for (const w of words) for (const { day, score } of daysFor([w])) if (score >= 78) votes.set(day, (votes.get(day) ?? 0) + score);
    guessed = true;
    days = [...votes].map(([day, score]) => ({ day, score: Math.min(95, score) })).sort((a, b) => b.score - a.score);
  }
  const best = days[0]?.score ?? 0;
  const near = days.filter((d) => d.score >= Math.max(58, best - (best > 90 ? 12 : 22)));
  const hits: Hit[] = near.slice(0, 24).map(({ day }) => ({ day, cards: bestOf(day) }));
  // then single designs whose own description fits: "neon", "red floral", "peacock"
  const shown = new Set(hits.flatMap((h) => h.cards.map((c) => c.id)));
  const rest = BODY.filter(({ t, words: known }) => !shown.has(t.id) && words.every((w) => known.some((k) => fit(w, k) >= 0.82))).map(({ t }) => t);
  // "blue wedding": the blue weddings come before every wedding
  if (rest.length) hits[guessed ? "unshift" : "push"]({ cards: rest.slice(0, 24) });
  if (!hits.length) {
    close = true;
    const loose = DAYS.map(({ day, names }) => ({ day, n: Math.min(...names.flatMap((name) => name.split(" ").filter((k) => k.length > 3).flatMap((k) => words.filter((w) => sound(w).length > 3).map((w) => { const off = slips(sound(w), sound(k), 3); return off > 3 ? 1 : off / Math.min(sound(w).length, sound(k).length); })))) }))
      .filter((x) => x.n <= 0.4).sort((a, b) => a.n - b.n).slice(0, 4);
    hits.push(...loose.map(({ day }) => ({ day, cards: bestOf(day).slice(0, 1) })));
  }
  return { hits, close, lead: !close && !(guessed && rest.length) && (best >= 95 || (best >= 85 && best - (days[1]?.score ?? 0) >= 3)) };
}
