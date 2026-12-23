import type { Card, DateBy, First, Journey, Note, Opener, Show, World } from "./card";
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
