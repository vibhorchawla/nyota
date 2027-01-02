import type { Card, DateBy, Design, First, Journey, Note, Opener, Show, World } from "./card";
import { isSolemn } from "./photos";
import { rngFrom, shuffled } from "./rng";
import { templateById } from "./templates";

/** Openings that belong in each scene. */
const OPENS: Record<World, readonly Opener[]> = {
  palace: ["doors", "scroll", "curtain", "envelope", "ribbon", "sparkler", "garland", "bangles", "palmleaf"],
  garden: ["ribbon", "envelope", "mist", "shutter", "scroll", "garland", "bangles", "bloom"],
  mehfil: ["clouds", "scroll", "envelope", "doors", "ribbon", "tiles", "panes"],
  diya: ["flame", "sparkler", "ripple", "curtain", "doors", "embers", "coins", "aarti", "bell"],
  mandap: ["bloom", "doors", "scroll", "curtain", "flame", "garland", "bananaleaf", "sunrise", "pookalam", "bell"],
  chapel: ["doors", "envelope", "mist", "ribbon", "clouds", "panes"],
  snow: ["mist", "ribbon", "sparkler", "envelope", "panes"],
  party: ["balloons", "ribbon", "sparkler", "shutter", "spotlight", "kite", "coins"],
  clouds: ["clouds", "balloons", "ribbon", "envelope", "kite"],
  deco: ["curtain", "spotlight", "shutter", "ribbon", "doors", "coins", "eyes"],
  skyline: ["sparkler", "spotlight", "shutter", "mist", "curtain", "embers", "eyes"],
  holi: ["powder", "balloons", "ribbon", "garland", "drum"],
  coast: ["ripple", "shutter", "envelope", "clouds", "mist", "sunrise"],
};
/** Openings that are part of Hindu worship, kept for those days. */
const SACRED: readonly Opener[] = ["aarti", "bell", "pookalam"];
const HINDU = /puja|diwali|deepavali|navratri|durga|ganesh|onam|vishu|pongal|ugadi|kalyanam|hindu|wedding|katha|jagran|lakshmi|dhanteras|navami|hanuman|shivratri|temple|house|griha|naming/i;
/** What the names can be written on in each scene, the likeliest first. */
const SETS: Record<World, readonly Design[]> = {
  palace: ["marble", "window", "gilt", "press", "magazine", "zari", "blockprint"],
  garden: ["print", "press", "magazine", "letter", "stitch", "gilt", "blockprint"],
  mehfil: ["window", "still", "gilt", "marble", "tiles"],
  diya: ["flames", "petals", "window", "gilt", "rangoli"],
  mandap: ["petals", "marble", "brass", "gilt", "zari", "leaf", "rangoli"],
  chapel: ["press", "window", "marble", "magazine", "gilt"],
  snow: ["frost", "letter", "still", "stitch", "gilt"],
  party: ["balloons", "marquee", "magazine", "print", "news", "mask", "papercut"],
  clouds: ["blocks", "stitch", "print", "still", "letter", "papercut"],
  deco: ["gilt", "marquee", "mask", "magazine", "neon"],
  skyline: ["marquee", "neon", "mask", "still", "magazine"],
  holi: ["powder", "petals", "mask", "print", "rangoli"],
  coast: ["sand", "print", "still", "press", "magazine"],
};
/** Occasions with things of their own. First match wins. */
const OWN: [RegExp, readonly Design[]][] = [
  [/memorial|condolence|prayer meet|remembrance|funeral|good friday|muharram|ashura/i, ["still", "press", "window"]],
  [/\beid\b|milad|iftar|ramadan|barat|nikah|walima|quran|aqeeqah/i, ["tiles", "window", "gilt", "still", "press"]],
  [/gurpurab|gurbani|sukhmani|guru (nanak|gobind)|anand karaj/i, ["gilt", "marble", "stitch", "press"]],
  [/mahavir|samvatsari|buddha|guru purnima|ravidas|kabir|ghasidas|basava/i, ["leaf", "marble", "press", "still"]],
  [/onam|vishu|pooram|temple|ayyappa|thaipusam/i, ["zari", "brass", "leaf", "petals", "rangoli"]],
  [/pongal|ugadi|gudi|varalakshmi|golu|bathukamma|bonalu|puthandu/i, ["rangoli", "zari", "petals", "blockprint", "leaf"]],
  [/teej|karwa|gangaur|haldi|mehendi|godh|saree/i, ["blockprint", "zari", "print", "stitch", "petals"]],
  [/bihu|baisakhi|lohri|sankranti|bhogi/i, ["truck", "papercut", "stitch", "petals", "mask"]],
  [/navroz|parsi/i, ["tiles", "petals", "gilt", "stitch"]],
  [/teacher|school|annual day/i, ["chalk", "news", "letter", "print"]],
  [/sangeet|cocktail/i, ["truck", "gilt", "neon", "marquee"]],
  [/janmashtami|dahi|rath yatra|navratri|garba|dussehra/i, ["papercut", "petals", "mask", "gilt", "rangoli"]],
  [/dhanteras|lakshmi/i, ["rangoli", "petals", "flames", "gilt"]],
  [/upanayanam|katha|jagran|arangetram|navami|hanuman|shivratri/i, ["leaf", "petals", "marble", "gilt", "zari"]],
  [/house|griha/i, ["brass", "print", "petals", "letter"]],
  [/diwali party|taash|poker/i, ["court", "marquee", "neon", "flames"]],
  [/diwali|deepavali/i, ["flames", "petals", "window", "gilt"]],
  [/durga|puja|ganesh|raksha|dooj|chhath/i, ["petals", "flames", "marble", "gilt", "rangoli"]],
  [/holi/i, ["powder", "mask", "petals"]],
  [/christmas/i, ["frost", "letter", "marquee", "stitch"]],
  [/new year/i, ["marquee", "neon", "mask", "gilt"]],
  [/baby|naming|newborn|christening/i, ["stitch", "blocks", "print", "letter"]],
  [/graduat|congrat/i, ["news", "marquee", "magazine", "print", "mask"]],
  [/launch|corporate/i, ["mask", "marquee", "neon", "magazine", "news"]],
  [/farewell|retire|reunion/i, ["news", "print", "letter", "magazine", "chalk"]],
  [/love|valentine/i, ["letter", "print", "magazine", "neon", "stitch"]],
  [/thank|get well|mother|father/i, ["letter", "stitch", "press", "print"]],
  [/anniversary/i, ["magazine", "press", "print", "letter", "gilt"]],
  [/engage/i, ["print", "press", "magazine", "letter", "gilt"]],
  [/match|sport|music|independence|republic|travel|voyage/i, ["mask", "marquee", "news", "print", "magazine", "chalk"]],
  [/pet|picnic|camp|halloween/i, ["print", "letter", "marquee", "magazine"]],
  [/party|celebration/i, ["neon", "marquee", "magazine", "mask", "balloons"]],
];
const CHILDISH: readonly Design[] = ["balloons", "blocks"];

/** Designs that belong to an occasion in its scene: nothing in wet sand without a sea, no neon at a wedding. */
export function designsFor(card: Pick<Card, "occasion" | "world"> & { template?: string }): readonly Design[] {
  const own = card.template && templateById(card.template)?.card.design;
  const list = suited(card);
  return own && !list.includes(own) ? [own, ...list] : list;
}
function suited(card: Pick<Card, "occasion" | "world">): readonly Design[] {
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

const FUN = /birthday|party|graduat|congrat|launch|event|new year|holi\b|reunion|farewell|match|sangeet|music|children|friendship|baisakhi/i;
const LOUD = /birthday|new year|diwali|graduat|congrat|launch|party/i;
const CHILD = /birthday|baby|naming|holi\b|children|pet|haldi|janmashtami/i;

/** The openings and reveals that suit an occasion: nothing noisy at a memorial, no balloons at a puja. */
export function choices(card: Pick<Card, "occasion" | "world">): { opener: readonly Opener[]; note: readonly Note[]; date: readonly DateBy[]; shows: readonly Show[]; first: readonly First[] } {
  const shows: Show[] = ["full", "reel", "deck", "string", "windows"];
  if (isSolemn(card)) return { opener: ["ripple", "flame", "clouds", "mist"], note: ["words", "lamps", "hold", "mist"], date: ["lamps", "petals", "tear"], shows: ["full", "windows"], first: ["note"] };
  const o = card.occasion;
  const date: DateBy[] = ["scratch", "petals", "tear", "flaps"];
  if (/diwali|puja|ganesh|wedding|kalyanam|house|naming|navratri|dhanteras|lakshmi|katha|gurpurab|vishu|onam|lohri/i.test(o)) date.push("lamps");
  if (FUN.test(o)) date.push("ticket", "cards");
  if (LOUD.test(o)) date.push("rocket");
  if (CHILD.test(o)) date.push("balloons");
  const fit = OPENS[card.world].filter((x) => HINDU.test(o) || !SACRED.includes(x));
  const opener = CHILD.test(o) && !OPENS[card.world].includes("balloons") && /birthday/i.test(o) ? [...fit, "balloons" as const] : fit;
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
