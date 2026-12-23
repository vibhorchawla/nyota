import type { Card, DateBy, Design, First, Journey, Note, Opener, Show, World } from "./card";
import { isSolemn } from "./photos";
import { rngFrom, shuffled } from "./rng";

/** Openings that belong in each scene. */
const OPENS: Record<World, readonly Opener[]> = {
  palace: ["doors", "scroll", "curtain", "envelope", "ribbon", "sparkler"],
  garden: ["ribbon", "envelope", "mist", "shutter", "scroll"],
  mehfil: ["clouds", "scroll", "envelope", "doors", "ribbon"],
  diya: ["flame", "sparkler", "ripple", "curtain", "doors"],
  mandap: ["bloom", "doors", "scroll", "curtain", "flame"],
  chapel: ["doors", "envelope", "mist", "ribbon", "clouds"],
  snow: ["mist", "ribbon", "sparkler", "envelope"],
  party: ["balloons", "ribbon", "sparkler", "shutter", "spotlight"],
  clouds: ["clouds", "balloons", "ribbon", "envelope"],
  deco: ["curtain", "spotlight", "shutter", "ribbon", "doors"],
  skyline: ["sparkler", "spotlight", "shutter", "mist", "curtain"],
  holi: ["powder", "balloons", "ribbon"],
  coast: ["ripple", "shutter", "envelope", "clouds", "mist"],
};
/** What the names can be written on in each scene, the likeliest first. */
const SETS: Record<World, readonly Design[]> = {
  palace: ["marble", "window", "gilt", "press", "magazine"],
  garden: ["print", "press", "magazine", "letter", "stitch", "gilt"],
  mehfil: ["window", "still", "gilt", "marble", "flames"],
  diya: ["flames", "petals", "window", "gilt"],
  mandap: ["petals", "marble", "brass", "gilt"],
  chapel: ["press", "window", "marble", "magazine", "gilt"],
  snow: ["frost", "letter", "still", "stitch", "gilt"],
  party: ["balloons", "marquee", "magazine", "print", "news", "mask"],
  clouds: ["blocks", "stitch", "print", "still", "letter"],
  deco: ["gilt", "marquee", "mask", "magazine", "neon"],
  skyline: ["marquee", "neon", "mask", "still", "magazine"],
  holi: ["powder", "petals", "mask", "print"],
  coast: ["sand", "print", "still", "press", "magazine"],
};
/** Occasions with things of their own. First match wins. */
const OWN: [RegExp, readonly Design[]][] = [
  [/memorial|condolence|prayer meet|remembrance|funeral/i, ["still", "press", "window"]],
  [/house|griha/i, ["brass", "print", "petals", "letter"]],
  [/diwali party|taash|poker/i, ["court", "marquee", "neon", "flames"]],
  [/diwali|deepavali/i, ["flames", "petals", "window", "gilt"]],
  [/navratri|durga|puja|ganesh|raksha|onam|pongal|sankranti|lohri/i, ["petals", "flames", "marble", "gilt"]],
  [/holi/i, ["powder", "mask", "petals"]],
  [/christmas/i, ["frost", "letter", "marquee", "stitch"]],
  [/new year/i, ["marquee", "neon", "mask", "gilt"]],
  [/baby|naming|newborn|christening/i, ["stitch", "blocks", "print", "letter"]],
  [/graduat|congrat/i, ["news", "marquee", "magazine", "print", "mask"]],
  [/launch|corporate/i, ["mask", "marquee", "neon", "magazine", "news"]],
  [/farewell|retire/i, ["news", "print", "letter", "magazine", "still"]],
  [/love|valentine/i, ["letter", "print", "magazine", "neon", "stitch"]],
  [/thank|get well|mother|father/i, ["letter", "stitch", "press", "print"]],
  [/anniversary/i, ["magazine", "press", "print", "letter", "gilt"]],
  [/engage/i, ["print", "press", "magazine", "letter", "gilt"]],
  [/match|sport|music|independence|republic|travel|voyage/i, ["mask", "marquee", "news", "print", "magazine"]],
  [/pet|picnic|camp|halloween/i, ["print", "letter", "marquee", "magazine"]],
  [/party|celebration/i, ["neon", "marquee", "magazine", "mask", "balloons"]],
];
const CHILDISH: readonly Design[] = ["balloons", "blocks"];

/** Designs that belong to an occasion in its scene: nothing in wet sand without a sea, no neon at a wedding. */
export function designsFor(card: Pick<Card, "occasion" | "world">): readonly Design[] {
  const o = card.occasion;
  const own = OWN.find(([re]) => re.test(o))?.[1];
  const grown = /birthday/i.test(o) && ["skyline", "deco"].includes(card.world);
  if (grown) return ["neon", "marquee", "magazine", "mask", "print"];
  if (/birthday/i.test(o)) return card.world === "clouds" ? ["balloons", "blocks", "print"] : ["balloons", "marquee", "print", "magazine", "blocks"];
  const list = own ?? SETS[card.world].filter((d) => !CHILDISH.includes(d) && !["neon", "marquee", "news", "mask", "powder", "brass"].includes(d));
  return card.world === "coast" && !isSolemn(card) && /wedding|engage|love|anniversary|farewell|party|celebration/i.test(o) ? ["sand", ...list.filter((d) => d !== "sand")] : list;
}
export const newDesign = (card: Pick<Card, "occasion" | "world">, seed: number, not?: Design): Design => {
  const list = designsFor(card).filter((d) => d !== not);
  return shuffled(list.length ? list : designsFor(card), rngFrom(`look${seed}`))[0];
};

const FUN = /birthday|party|graduat|congrat|launch|event|new year|holi|reunion|farewell/i;
const LOUD = /birthday|new year|diwali|graduat|congrat|launch|party/i;
const CHILD = /birthday|baby|naming|holi/i;

/** The openings and reveals that suit an occasion: nothing noisy at a memorial, no balloons at a puja. */
export function choices(card: Pick<Card, "occasion" | "world">): { opener: readonly Opener[]; note: readonly Note[]; date: readonly DateBy[]; shows: readonly Show[]; first: readonly First[] } {
  const shows: Show[] = ["full", "reel", "deck", "string", "windows"];
  if (isSolemn(card)) return { opener: ["ripple", "flame", "clouds", "mist"], note: ["words", "lamps", "hold", "mist"], date: ["lamps", "petals", "tear"], shows: ["full", "windows"], first: ["note"] };
  const o = card.occasion;
  const date: DateBy[] = ["scratch", "petals", "tear", "flaps"];
  if (/diwali|puja|ganesh|wedding|kalyanam|house|naming|navratri/i.test(o)) date.push("lamps");
  if (FUN.test(o)) date.push("ticket", "cards");
  if (LOUD.test(o)) date.push("rocket");
  if (CHILD.test(o)) date.push("balloons");
  const opener = CHILD.test(o) && !OPENS[card.world].includes("balloons") && /birthday/i.test(o) ? [...OPENS[card.world], "balloons" as const] : OPENS[card.world];
  return { opener, note: ["lens", "lamps", "mist", "develop", "hold", "unfold", "words"], date, shows, first: ["note", "date", "shows"] };
}

/** A new way through a card. The same trick is never used twice in one card, and `not` is an opening to avoid. */
export function newJourney(card: Pick<Card, "occasion" | "world">, seed: number, keep: { opener?: Opener } & Partial<Journey> = {}, not?: Opener): { opener: Opener; journey: Journey } {
  const r = rngFrom(`journey${seed}`);
  const from = choices(card);
  const opener = keep.opener ?? shuffled(from.opener.filter((o) => o !== not), r)[0];
  const lit = opener === "flame";
  const date = keep.date ?? shuffled(from.date.filter((d) => d !== opener && !(lit && d === "lamps") && !(opener === "sparkler" && d === "rocket")), r)[0];
  const note = keep.note ?? shuffled(from.note.filter((n) => n !== opener && !((lit || date === "lamps") && n === "lamps") && !(opener === "envelope" && n === "unfold") && !(opener === "shutter" && n === "lens")), r)[0];
  return { opener, journey: { note, date, shows: keep.shows ?? shuffled(from.shows, r)[0], first: keep.first ?? shuffled(from.first, r)[0] } };
}
