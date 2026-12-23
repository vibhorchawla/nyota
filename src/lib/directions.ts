/** Different ideas for one brief: each written on something else, in a scene and with pictures that suit the day. */
import type { Card, Design, World } from "./card";
import { compose, wishes, worldPalette } from "./composer";
import { designsFor, newJourney } from "./journey";
import { album, isPhoto, isSolemn } from "./photos";
import { rngFrom, shuffled } from "./rng";
import { TEMPLATES } from "./templates";

export const DESIGN_NAMES: Record<Design, { name: string; line: string }> = {
  marble: { name: "Carved marble", line: "Names cut into a stone ledge, with the view behind" },
  window: { name: "Carved window", line: "A dark stone screen, and one arch on to the view" },
  petals: { name: "Marigold petals", line: "Every letter laid in petals on temple stone" },
  press: { name: "Letterpress", line: "Names pressed into cotton card on linen" },
  print: { name: "Instant photo", line: "A print on a wooden table, captioned by hand" },
  sand: { name: "Wet sand", line: "Names drawn on the beach as the tide comes in" },
  gilt: { name: "Gold on film", line: "Gold lettering across the whole picture" },
  flames: { name: "Small flames", line: "Names lit one flame at a time in the dark" },
  court: { name: "Playing card", line: "A court card dealt on to green baize" },
  powder: { name: "Colour powder", line: "Giant letters packed with thrown colour" },
  still: { name: "Quiet picture", line: "The photograph, and very few words" },
  frost: { name: "Frosted glass", line: "A finger writing on a cold window" },
  marquee: { name: "Marquee", line: "A letter board ringed with warm bulbs" },
  brass: { name: "Brass nameplate", line: "Engraved on a garlanded front door" },
  blocks: { name: "Toy blocks", line: "Wooden letters lined up on a shelf" },
  stitch: { name: "Embroidery", line: "Stitched on cloth in a wooden hoop" },
  magazine: { name: "Magazine cover", line: "Your day as this month's cover story" },
  balloons: { name: "Foil balloons", line: "Shiny balloon letters bobbing on strings" },
  neon: { name: "Neon sign", line: "It flickers on against a brick wall" },
  letter: { name: "Handwritten letter", line: "Ink on paper with a photo taped on" },
  mask: { name: "Picture letters", line: "Huge letters that are windows on the scene" },
  news: { name: "Front page", line: "Your news as the morning headline" },
};

/** Scenes an occasion can happen in, besides the one already chosen. First match wins. */
const SCENES: [RegExp, readonly World[]][] = [
  [/nikah|walima/i, ["mehfil", "palace"]],
  [/church|christian/i, ["chapel", "garden"]],
  [/south indian|kalyanam/i, ["mandap", "palace"]],
  [/destination/i, ["coast"]],
  [/wedding|marriage|reception/i, ["palace", "garden", "deco", "mandap"]],
  [/engage/i, ["garden", "deco", "palace"]],
  [/anniversary|love|valentine/i, ["garden", "deco", "coast"]],
  [/baby|naming|christening/i, ["clouds", "garden"]],
  [/house/i, ["mandap", "garden"]],
  [/diwali|deepavali|navratri|puja|raksha/i, ["diya", "mandap"]],
  [/new year/i, ["skyline", "deco"]],
  [/mother|father|thank|get well|picnic|pet/i, ["garden", "clouds", "coast"]],
  [/graduat|congrat/i, ["party", "skyline"]],
  [/launch|music/i, ["deco", "skyline"]],
  [/farewell/i, ["coast", "garden", "skyline"]],
  [/party|celebration/i, ["deco", "skyline", "garden"]],
];
const ADULT: readonly World[] = ["skyline", "deco"];
const CHILD: readonly World[] = ["party", "clouds"];

/**
 * `n` cards for one brief that share its words and nothing else. Whatever the brief asked for
 * by name (a colour, a scene, a material) is kept. `seen` holds designs already shown.
 */
export function directions(card: Card, brief: string, seed: number, n = 4, seen: readonly Design[] = []): Card[] {
  const r = rngFrom(`directions${seed}`);
  const want = wishes(brief);
  const others = /birthday/i.test(card.occasion) ? (ADULT.includes(card.world) ? ADULT : CHILD) : SCENES.find(([re]) => re.test(card.occasion))?.[1] ?? [];
  const worlds = want.world || isSolemn(card) ? [card.world] : [...new Set([card.world, ...others])];
  let pairs = shuffled(worlds.flatMap((world) => designsFor({ occasion: card.occasion, world }).map((design) => ({ world, design }))), r);
  const fresh = pairs.filter((p) => !seen.includes(p.design));
  // once everything suitable has been shown, start again rather than show something unsuitable
  if (new Set(fresh.map((p) => p.design)).size >= n) pairs = fresh;
  const picked: { world: World; design: Design }[] = [];
  if (!seen.length) picked.push({ world: card.world, design: want.design ?? (designsFor(card).includes(card.design) ? card.design : designsFor(card)[0]) });
  while (picked.length < n) {
    const left = pairs.filter((p) => !picked.some((q) => q.design === p.design));
    if (!left.length) break;
    const times = (w: World) => picked.filter((q) => q.world === w).length;
    picked.push(left.reduce((a, b) => (times(b.world) < times(a.world) ? b : a)));
  }
  const heroes = new Set<string>();
  return picked.map(({ world, design }, i) => {
    const made: Card = {
      ...card, world, design, template: undefined,
      font: want.font ?? TEMPLATES.find((t) => t.card.design === design)!.card.font,
      palette: want.colour || world === card.world ? card.palette : worldPalette(world),
      backdrop: card.backdrop && !isPhoto(card.backdrop) ? card.backdrop : undefined,
    };
    // the same picture never fronts two of them while there is another to use
    for (let k = 0; k < 40; k++) {
      made.seed = 1 + ((seed + i * 7919 + k * 104729) % 2147483000);
      if (!heroes.has(album(made).hero.key)) break;
    }
    heroes.add(album(made).hero.key);
    return Object.assign(made, newJourney(made, made.seed!, { opener: want.opener }));
  });
}

export type Facts = { occasion: string; about: string; names: string; date: string; time: string; venue: string; address: string };
const JOIN = /\s(?:&|and|weds|\+)\s/i;

/** The brief as one piece of text, for whichever designer reads it. */
export function briefOf(f: Facts): string {
  const names = f.names.trim();
  return [
    f.occasion && `${f.occasion}.`,
    f.about.trim(),
    names && (JOIN.test(names) ? `Names: ${names.replace(JOIN, " and ")}.` : `It is for someone named ${names}.`),
    f.date.trim() && `Date: ${f.date.trim()}.`,
    f.time.trim() && `Time: ${f.time.trim()}.`,
    f.venue.trim() && `Venue: ${[f.venue, f.address].map((x) => x.trim()).filter(Boolean).join(", ")}.`,
  ].filter(Boolean).join(" ");
}
/** What was typed into its own box is used word for word, whoever designed the card. */
export function withFacts(card: Card, f: Facts): Card {
  const text = { ...card.text };
  for (const k of ["date", "time", "venue", "address"] as const) if (f[k].trim()) text[k] = f[k].trim();
  return { ...card, text };
}
export const draftFor = (brief: string, seed?: number) => compose(brief, seed).card;
export const couple = (names: string) => names.trim().replace(JOIN, " & ");
