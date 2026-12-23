import type { Card, World } from "./card";

/**
 * The photo library, and the rules that choose from it. Every picture is a real
 * photograph released to the public domain (CC0); `public/photos/credits.json`
 * links to each one's page. A card's own photos always come first, and the library
 * fills whatever is left so that no card is ever missing its pictures.
 *
 * fx, fy: the point to keep in view when cropping. sx: the same for the small copy.
 * water: where the waterline sits, so the engine can make it move.
 */
type Photo = { label: string; fx: number; fy: number; sx: number; water?: number };
const LIBRARY = {
  balloons: { label: "Balloons", fx: 0.45, fy: 0.62, sx: 0.45 },
  bell: { label: "Temple bell", fx: 0.55, fy: 0.4, sx: 0.55 },
  blossom: { label: "Cherry blossom", fx: 0.52, fy: 0.45, sx: 0.52 },
  blossom2: { label: "Blossom close-up", fx: 0.5, fy: 0.5, sx: 0.5 },
  bokeh: { label: "Golden lights", fx: 0.5, fy: 0.5, sx: 0.5 },
  bougain2: { label: "Bougainvillea", fx: 0.62, fy: 0.4, sx: 0.544 },
  bouquet: { label: "White bouquet", fx: 0.5, fy: 0.5, sx: 0.5 },
  bridehands: { label: "Bride's henna and bangles", fx: 0.5, fy: 0.62, sx: 0.5 },
  cake: { label: "Birthday candles", fx: 0.5, fy: 0.5, sx: 0.5 },
  canopy: { label: "Canopy of lights", fx: 0.47, fy: 0.5, sx: 0.5 },
  champagne: { label: "Champagne glasses", fx: 0.5, fy: 0.5, sx: 0.5 },
  chandelier: { label: "Chandelier", fx: 0.5, fy: 0.4, sx: 0.5 },
  church: { label: "Cathedral", fx: 0.5, fy: 0.42, sx: 0.5 },
  cityfireworks: { label: "Fireworks over the city", fx: 0.66, fy: 0.45, sx: 0.592 },
  citypalace: { label: "Lakeside palace", fx: 0.55, fy: 0.5, sx: 0.5, water: 0.6 },
  concert: { label: "Concert crowd", fx: 0.5, fy: 0.6, sx: 0.5 },
  cosmos: { label: "Wildflowers", fx: 0.5, fy: 0.6, sx: 0.5 },
  couplehands: { label: "Joined hands", fx: 0.62, fy: 0.5, sx: 0.544 },
  crescent: { label: "Crescent moon", fx: 0.4, fy: 0.45, sx: 0.427 },
  diya1: { label: "Painted diya", fx: 0.28, fy: 0.35, sx: 0.336 },
  diyaflame: { label: "Oil lamp at dusk", fx: 0.45, fy: 0.62, sx: 0.48 },
  diyarangoli: { label: "Lamp on rangoli", fx: 0.5, fy: 0.35, sx: 0.5 },
  diyarow: { label: "Row of diyas", fx: 0.82, fy: 0.5, sx: 0.784 },
  diyathali: { label: "Plate of diyas", fx: 0.5, fy: 0.45, sx: 0.5 },
  door3: { label: "Carved doors", fx: 0.523, fy: 0.45, sx: 0.523 },
  fireworks: { label: "Fireworks", fx: 0.5, fy: 0.55, sx: 0.5 },
  floating: { label: "Floating candles", fx: 0.5, fy: 0.5, sx: 0.5 },
  ganesh: { label: "Silver Ganesha", fx: 0.5, fy: 0.5, sx: 0.5 },
  gifts: { label: "Wrapped gifts", fx: 0.5, fy: 0.55, sx: 0.5 },
  glass: { label: "Stained glass", fx: 0.5, fy: 0.45, sx: 0.5 },
  henna: { label: "Henna on both hands", fx: 0.5, fy: 0.5, sx: 0.5 },
  lakepalace: { label: "Lake palace at dusk", fx: 0.55, fy: 0.5, sx: 0.5, water: 0.56 },
  lantern: { label: "Brass lantern", fx: 0.5, fy: 0.5, sx: 0.5 },
  leadhand: { label: "Hand in hand", fx: 0.45, fy: 0.6, sx: 0.45 },
  lotus: { label: "Lotus in bloom", fx: 0.5, fy: 0.48, sx: 0.5 },
  lotusbud: { label: "Lotus bud", fx: 0.5, fy: 0.55, sx: 0.501 },
  mandapsky: { label: "Open-air mandap", fx: 0.5, fy: 0.5, sx: 0.5 },
  mandaptent: { label: "Festive tent", fx: 0.5, fy: 0.55, sx: 0.5 },
  marblearch: { label: "Marble arches", fx: 0.5, fy: 0.5, sx: 0.5 },
  marigolds: { label: "Marigolds and petals", fx: 0.5, fy: 0.5, sx: 0.5 },
  mehndi: { label: "Mehendi", fx: 0.5, fy: 0.5, sx: 0.5 },
  minaret: { label: "Minaret at night", fx: 0.5, fy: 0.5, sx: 0.5 },
  mysore: { label: "Palace gate at night", fx: 0.5, fy: 0.55, sx: 0.5 },
  oldtree: { label: "Sunset through trees", fx: 0.5, fy: 0.45, sx: 0.5 },
  ornament: { label: "Christmas ornaments", fx: 0.5, fy: 0.5, sx: 0.5 },
  palacenight: { label: "Palace at night", fx: 0.5, fy: 0.5, sx: 0.5 },
  palmsunset: { label: "Palm at sunset", fx: 0.4, fy: 0.7, sx: 0.4, water: 0.9 },
  peacockrangoli: { label: "Peacock rangoli", fx: 0.5, fy: 0.5, sx: 0.5 },
  peaks: { label: "Mountains and stars", fx: 0.5, fy: 0.7, sx: 0.5 },
  pinkroses: { label: "Pink roses", fx: 0.4, fy: 0.5, sx: 0.4 },
  pinksea: { label: "Calm pastel sea", fx: 0.5, fy: 0.6, sx: 0.5, water: 0.8 },
  pookalam: { label: "Flower carpet", fx: 0.5, fy: 0.5, sx: 0.5 },
  redballoons: { label: "Red balloons", fx: 0.5, fy: 0.5, sx: 0.5 },
  redcarpet: { label: "Lit walkway", fx: 0.5, fy: 0.5, sx: 0.5 },
  redroses: { label: "Red roses", fx: 0.45, fy: 0.5, sx: 0.5 },
  ringhands: { label: "Ring ceremony", fx: 0.55, fy: 0.5, sx: 0.5 },
  rings: { label: "Exchanging rings", fx: 0.55, fy: 0.55, sx: 0.5 },
  seaofclouds: { label: "Sea of clouds", fx: 0.4, fy: 0.5, sx: 0.5 },
  skyline: { label: "City skyline", fx: 0.5, fy: 0.55, sx: 0.501, water: 0.72 },
  stage: { label: "Wedding stage", fx: 0.5, fy: 0.5, sx: 0.501 },
  stagelight: { label: "Stage lights", fx: 0.5, fy: 0.5, sx: 0.5 },
  stagewarm: { label: "Reception stage", fx: 0.45, fy: 0.5, sx: 0.48 },
  sultan: { label: "Heritage tower at night", fx: 0.5, fy: 0.5, sx: 0.5 },
  sunsetsea: { label: "Sunset over the sea", fx: 0.45, fy: 0.55, sx: 0.482, water: 0.52 },
  teddy: { label: "Teddy bear", fx: 0.5, fy: 0.45, sx: 0.5 },
  teddywhite: { label: "Little white bear", fx: 0.5, fy: 0.6, sx: 0.5 },
  treelights: { label: "Tree of lights", fx: 0.5, fy: 0.45, sx: 0.5 },
  turban: { label: "Groom's turban", fx: 0.5, fy: 0.45, sx: 0.5 },
  veil: { label: "Bridal jewels", fx: 0.5, fy: 0.5, sx: 0.5 },
  westernring: { label: "Wedding ring", fx: 0.5, fy: 0.5, sx: 0.501 },
  whitelotus: { label: "White lotus", fx: 0.5, fy: 0.5, sx: 0.5 },
  whiteroses: { label: "White roses", fx: 0.5, fy: 0.45, sx: 0.5 },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof LIBRARY;
export const PHOTOS: Record<PhotoId, Photo> = LIBRARY;
export const isPhoto = (v: unknown): v is PhotoId => typeof v === "string" && Object.prototype.hasOwnProperty.call(LIBRARY, v);

/** A picture ready to be drawn: from the library, or the maker's own. */
export type Shot = { key: string; src: string; small: string; fx: number; fy: number; sx: number; water?: number; label: string; own: boolean };
export function shotOf(ref: string): Shot {
  if (!isPhoto(ref)) return { key: ref, src: ref, small: ref, fx: 0.5, fy: 0.38, sx: 0.5, label: "Your photo", own: true };
  return { key: ref, src: `/photos/${ref}.webp`, small: `/photos/s/${ref}.webp`, own: false, ...PHOTOS[ref] };
}

/** Pictures for each scene, the opening view first. */
export const WORLD_PHOTOS: Record<World, readonly PhotoId[]> = {
  palace: ["lakepalace", "marblearch", "citypalace", "palacenight", "mysore", "redcarpet"],
  garden: ["pinkroses", "blossom2", "whiteroses", "blossom", "cosmos", "redroses", "bougain2", "mandapsky"],
  mehfil: ["minaret", "treelights", "crescent", "sultan", "lantern"],
  diya: ["diyarangoli", "diyarow", "floating", "diyathali", "peacockrangoli", "diya1"],
  mandap: ["mandaptent", "marigolds", "bell", "pookalam", "ganesh", "stage"],
  chapel: ["church", "whiteroses", "bouquet", "glass"],
  snow: ["peaks", "ornament", "bokeh", "treelights"],
  party: ["cake", "gifts", "redballoons", "balloons"],
  clouds: ["pinksea", "teddy", "seaofclouds", "teddywhite"],
  deco: ["chandelier", "champagne", "canopy", "bokeh", "stagelight"],
  skyline: ["cityfireworks", "skyline", "champagne", "fireworks"],
  holi: ["marigolds", "pookalam", "peacockrangoli", "bougain2"],
  coast: ["sunsetsea", "palmsunset", "seaofclouds", "oldtree", "pinksea"],
};

/** Stand-ins for the maker's photos. First match wins. */
const OCCASION_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/memorial|condolence|prayer meet|remembrance/i, ["whitelotus", "whiteroses"]],
  [/nikah|walima/i, ["ringhands", "bridehands", "veil"]],
  [/church|christian|destination/i, ["westernring", "bouquet", "leadhand"]],
  [/engage|ring|roka|sagai|proposal/i, ["rings", "leadhand", "redroses"]],
  [/wedding|kalyanam|marriage|shaadi|vivah|reception/i, ["couplehands", "veil", "ringhands", "bridehands"]],
  [/anniversary|love|valentine/i, ["leadhand", "redroses", "pinkroses"]],
  [/baby|naming|newborn|christening/i, ["teddywhite", "teddy", "pinkroses"]],
  [/diwali party|taash/i, ["diyathali", "champagne", "floating"]],
  [/birthday/i, ["gifts", "redballoons", "balloons"]],
  [/diwali|deepavali|navratri/i, ["floating", "diyathali", "peacockrangoli"]],
  [/christmas/i, ["gifts", "ornament", "bokeh"]],
  [/new year/i, ["champagne", "fireworks", "bokeh"]],
  [/eid|ramadan|iftar/i, ["lantern", "crescent", "treelights"]],
  [/house|griha/i, ["marigolds", "diya1", "pookalam"]],
  [/ganesh|puja|raksha|lohri|onam/i, ["diyathali", "marigolds", "floating"]],
  [/launch|corporate|event|opening/i, ["stagelight", "champagne", "canopy"]],
  [/graduat|congrat/i, ["concert", "balloons", "fireworks"]],
  [/holi/i, ["bougain2", "peacockrangoli", "marigolds"]],
  [/farewell/i, ["oldtree", "champagne", "palmsunset"]],
  [/party/i, ["champagne", "canopy", "bokeh"]],
  [/thank|get well|mother/i, ["bouquet", "pinkroses", "whiteroses"]],
];

/** What each function looks like. First match wins. */
const EVENT_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/me?h[ea]?n?di|henna|mehendi/i, ["mehndi", "henna"]],
  [/haldi|ubtan|pithi/i, ["marigolds", "pookalam"]],
  [/sangeet|garba|dandiya|dance|music/i, ["canopy", "stagelight"]],
  [/baraat|sehra|groom/i, ["turban", "redcarpet"]],
  [/engage|ring|sagai|roka|nich?ay|nischit/i, ["rings", "ringhands"]],
  [/walima|reception|gala/i, ["stagewarm", "stage", "redcarpet"]],
  [/nikah/i, ["ringhands", "bridehands"]],
  [/phera|muhurth?am|wedding|vivah|shaadi|kanyadaan|varmala/i, ["couplehands", "mandapsky", "bridehands"]],
  [/after ?party|\bdj\b|concert|band/i, ["concert", "stagelight"]],
  [/cocktail|drinks|toast/i, ["champagne", "canopy"]],
  [/tea|brunch|breakfast|picnic/i, ["cosmos", "bouquet", "oldtree"]],
  [/welcome|dinner|lunch|bhoj|feast|mocktail/i, ["treelights", "redcarpet", "canopy"]],
  [/farewell|send.?off|sunset/i, ["palmsunset", "oldtree"]],
  [/cake|cutting|candles/i, ["cake"]],
  [/puja|pooja|aarti|havan|griha|darshan/i, ["diyathali", "bell", "floating"]],
  [/church|mass|vows|ceremony/i, ["glass", "westernring", "mandapsky"]],
  [/keynote|talk|unveil|launch|show/i, ["stagelight", "concert"]],
  [/firework|countdown|midnight/i, ["fireworks", "cityfireworks"]],
  [/gift/i, ["gifts"]],
];
const SEA: Partial<Record<PhotoId, PhotoId>> = { glass: "westernring", treelights: "palmsunset" };

export type Album = { hero: Shot; message: Shot; date: Shot; close: Shot; venue: Shot; events: Shot[]; moments: Shot[] };

/** Decide every picture in a card. The same card always gives the same album. */
export function album(card: Card): Album {
  const used = new Set<string>();
  const spare: readonly PhotoId[] = ["blossom2", "whiteroses", "bokeh", "cosmos", "treelights"];
  const scenery = WORLD_PHOTOS[card.world];
  const take = (wish: readonly string[], or: readonly string[] = scenery): Shot => {
    const ref = wish.find((r) => !used.has(r)) ?? or.find((r) => !used.has(r)) ?? spare.find((r) => !used.has(r)) ?? wish[0] ?? or[0];
    used.add(ref);
    return shotOf(ref);
  };
  const hero = take([card.backdrop ?? scenery[0]]);
  // pictures people chose are claimed first, so nothing picked for them repeats one
  for (const e of card.events) if (e.photo) used.add(e.photo);
  const events = card.events.map((e) => {
    if (e.photo) return shotOf(e.photo);
    const wish = EVENT_PHOTOS.find(([re]) => re.test(e.name))?.[1] ?? [];
    return take(card.world === "coast" ? wish.map((w) => SEA[w] ?? w) : wish);
  });
  const stand = OCCASION_PHOTOS.find(([re]) => re.test(`${card.occasion} ${card.template ?? ""}`))?.[1] ?? [];
  const moments = card.photos.length ? card.photos.map(shotOf) : (card.events.length > 2 ? [0] : [0, 1]).map(() => take(stand));
  return { hero, events, moments, message: take([]), date: take([]), close: take([]), venue: take([]) };
}
