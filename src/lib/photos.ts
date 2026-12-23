import type { Card, World } from "./card";
import { rngFrom, shuffled } from "./rng";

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
  roseheart: { label: "Heart of roses", fx: 0.5, fy: 0.42, sx: 0.5 },
  rosebunch: { label: "White rose bunch", fx: 0.5, fy: 0.5, sx: 0.5 },
  roseedge: { label: "Rose in the shade", fx: 0.5, fy: 0.6, sx: 0.5 },
  darkroses: { label: "Deep red roses", fx: 0.47, fy: 0.45, sx: 0.47 },
  petalbowl: { label: "Bowl of petals", fx: 0.52, fy: 0.5, sx: 0.501 },
  marigoldsky: { label: "Marigolds and sky", fx: 0.5, fy: 0.6, sx: 0.5 },
  marigoldone: { label: "Marigold", fx: 0.52, fy: 0.45, sx: 0.52 },
  vaulted: { label: "Vaulted hall", fx: 0.5, fy: 0.5, sx: 0.5 },
  sunface: { label: "Golden sun", fx: 0.52, fy: 0.4, sx: 0.52 },
  goldpalace: { label: "Golden palace", fx: 0.5, fy: 0.55, sx: 0.5 },
  watermahal: { label: "Water palace", fx: 0.45, fy: 0.5, sx: 0.48, water: 0.53 },
  stonejaali: { label: "Carved stone arches", fx: 0.5, fy: 0.55, sx: 0.5 },
  stepgate: { label: "Fort steps", fx: 0.5, fy: 0.45, sx: 0.5 },
  whitefort: { label: "White palace walls", fx: 0.5, fy: 0.65, sx: 0.5 },
  templespire: { label: "Temple spire", fx: 0.5, fy: 0.5, sx: 0.5 },
  mosquehall: { label: "Marble prayer hall", fx: 0.45, fy: 0.45, sx: 0.501 },
  mosquedome: { label: "Painted dome", fx: 0.5, fy: 0.5, sx: 0.5 },
  mosquelamp: { label: "Dome and chandelier", fx: 0.47, fy: 0.6, sx: 0.47 },
  bluevault: { label: "Starry vault", fx: 0.5, fy: 0.4, sx: 0.5 },
  candlejars: { label: "Candles in jars", fx: 0.45, fy: 0.55, sx: 0.45 },
  flowerbowl: { label: "Floating flowers", fx: 0.5, fy: 0.5, sx: 0.5 },
  walllamp: { label: "Wall lantern", fx: 0.45, fy: 0.5, sx: 0.45 },
  redcorridor: { label: "Red corridor", fx: 0.52, fy: 0.5, sx: 0.501 },
  autumnlake: { label: "Autumn lake", fx: 0.35, fy: 0.45, sx: 0.373 },
  lightstreet: { label: "Street of lights", fx: 0.5, fy: 0.5, sx: 0.5 },
  goldbauble: { label: "Gold bauble", fx: 0.5, fy: 0.5, sx: 0.5 },
  candybauble: { label: "Striped bauble", fx: 0.52, fy: 0.5, sx: 0.52 },
  bigtree: { label: "Dressed tree", fx: 0.5, fy: 0.5, sx: 0.5 },
  frostlake: { label: "Frosted lake", fx: 0.5, fy: 0.5, sx: 0.5 },
  hotair: { label: "Hot-air balloons", fx: 0.55, fy: 0.45, sx: 0.55 },
  hotairsunset: { label: "Balloon at sunset", fx: 0.5, fy: 0.45, sx: 0.5 },
  heartcake: { label: "Heart cake", fx: 0.5, fy: 0.5, sx: 0.5 },
  cupcakerow: { label: "Little cupcakes", fx: 0.5, fy: 0.5, sx: 0.5 },
  silverbow: { label: "Silver bow", fx: 0.55, fy: 0.5, sx: 0.5 },
  plushdogs: { label: "Plush puppies", fx: 0.5, fy: 0.45, sx: 0.5 },
  penguin: { label: "Plush penguin", fx: 0.45, fy: 0.5, sx: 0.45 },
  rosesbreath: { label: "Roses and baby's breath", fx: 0.45, fy: 0.5, sx: 0.45 },
  palmsdusk: { label: "Palms at dusk", fx: 0.55, fy: 0.5, sx: 0.52 },
  wetsand: { label: "Heart in the sand", fx: 0.5, fy: 0.5, sx: 0.5 },
  starfish: { label: "Starfish", fx: 0.47, fy: 0.5, sx: 0.47 },
  himalaya: { label: "Himalayan peaks", fx: 0.45, fy: 0.4, sx: 0.5 },
  sparkler: { label: "Sparkler", fx: 0.5, fy: 0.4, sx: 0.5 },
  candlesparks: { label: "Lighting a sparkler", fx: 0.5, fy: 0.5, sx: 0.5 },
  hillcity: { label: "Hill city at night", fx: 0.5, fy: 0.6, sx: 0.5 },
  lavendercocktail: { label: "Cocktail with flowers", fx: 0.45, fy: 0.5, sx: 0.5 },
  orangecocktail: { label: "Orange cocktail", fx: 0.5, fy: 0.45, sx: 0.5 },
  redcocktail: { label: "Red cocktail", fx: 0.5, fy: 0.35, sx: 0.5 },
  diningroom: { label: "Sunlit dining room", fx: 0.6, fy: 0.5, sx: 0.519 },
  marigoldrangoli: { label: "Marigold rangoli", fx: 0.5, fy: 0.4, sx: 0.501 },
  starrangoli: { label: "Star of flowers", fx: 0.5, fy: 0.5, sx: 0.501 },
  squarerangoli: { label: "Floral rangoli", fx: 0.5, fy: 0.5, sx: 0.5 },
  diyacircle: { label: "Ring of diyas", fx: 0.52, fy: 0.45, sx: 0.5 },
  diyamarigold: { label: "Diya and marigolds", fx: 0.5, fy: 0.5, sx: 0.5 },
  sunflowers: { label: "Sunflowers", fx: 0.55, fy: 0.45, sx: 0.55 },
  pinkbouquet: { label: "Pink bouquet", fx: 0.45, fy: 0.5, sx: 0.45 },
  redwhitebouquet: { label: "Red and white bouquet", fx: 0.5, fy: 0.45, sx: 0.5 },
  frangipani: { label: "Frangipani", fx: 0.5, fy: 0.45, sx: 0.5 },
  umbrellas: { label: "Umbrella street", fx: 0.55, fy: 0.45, sx: 0.55 },
  umbrellasgreen: { label: "Umbrellas and lamps", fx: 0.5, fy: 0.45, sx: 0.5 },
  ferris: { label: "Ferris wheel", fx: 0.5, fy: 0.5, sx: 0.5 },
  goldensea: { label: "Golden sea", fx: 0.35, fy: 0.55, sx: 0.42, water: 0.61 },
  yellowleaves: { label: "Autumn leaves", fx: 0.5, fy: 0.5, sx: 0.5 },
  stilllake: { label: "Still lake", fx: 0.5, fy: 0.5, sx: 0.5, water: 0.46 },
  blueboat: { label: "Rowing boat", fx: 0.5, fy: 0.5, sx: 0.5 },
  onecandle: { label: "One candle", fx: 0.5, fy: 0.4, sx: 0.5 },
  pillarcandle: { label: "Pillar candle", fx: 0.5, fy: 0.4, sx: 0.5 },
  darkchandelier: { label: "Brass chandelier", fx: 0.5, fy: 0.5, sx: 0.5 },
  glasscandle: { label: "Candle in glass", fx: 0.5, fy: 0.55, sx: 0.5 },
  litlane: { label: "Lane of cafes", fx: 0.5, fy: 0.5, sx: 0.5 },
  mirrorball: { label: "Mirror ball", fx: 0.5, fy: 0.45, sx: 0.501 },
  bellarch: { label: "Bell at sunrise", fx: 0.5, fy: 0.5, sx: 0.5 },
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
  palace: ["lakepalace", "marblearch", "citypalace", "palacenight", "mysore", "redcarpet", "goldpalace", "watermahal", "stepgate", "stonejaali", "whitefort", "sunface", "templespire"],
  garden: ["pinkroses", "blossom2", "whiteroses", "blossom", "cosmos", "redroses", "bougain2", "mandapsky", "rosebunch", "roseedge", "darkroses", "sunflowers", "pinkbouquet", "frangipani", "litlane"],
  mehfil: ["minaret", "treelights", "crescent", "sultan", "lantern", "mosquehall", "mosquedome", "mosquelamp", "walllamp", "candlejars", "stonejaali"],
  diya: ["diyarangoli", "diyarow", "floating", "diyathali", "peacockrangoli", "diya1", "diyacircle", "diyamarigold", "marigoldrangoli", "starrangoli", "flowerbowl", "candlejars", "lightstreet"],
  mandap: ["mandaptent", "marigolds", "bell", "pookalam", "ganesh", "stage", "marigoldrangoli", "squarerangoli", "starrangoli", "marigoldsky", "petalbowl", "templespire", "marigoldone"],
  chapel: ["church", "whiteroses", "bouquet", "glass", "bluevault", "vaulted", "bellarch", "rosebunch", "frangipani", "candlejars"],
  snow: ["peaks", "ornament", "bokeh", "treelights", "goldbauble", "candybauble", "bigtree", "frostlake", "himalaya", "lightstreet"],
  party: ["cake", "gifts", "redballoons", "balloons", "hotair", "cupcakerow", "umbrellas", "ferris", "silverbow", "heartcake"],
  clouds: ["pinksea", "teddy", "seaofclouds", "teddywhite", "plushdogs", "penguin", "hotair", "stilllake", "frangipani"],
  deco: ["chandelier", "champagne", "canopy", "bokeh", "stagelight", "darkchandelier", "lavendercocktail", "redcocktail", "orangecocktail", "mirrorball", "glasscandle"],
  skyline: ["cityfireworks", "skyline", "champagne", "fireworks", "hillcity", "sparkler", "ferris", "lightstreet", "candlesparks", "lavendercocktail"],
  holi: ["marigolds", "pookalam", "peacockrangoli", "bougain2", "umbrellas", "umbrellasgreen", "starrangoli", "marigoldone", "petalbowl", "squarerangoli", "marigoldsky"],
  coast: ["sunsetsea", "palmsunset", "seaofclouds", "oldtree", "pinksea", "goldensea", "palmsdusk", "wetsand", "starfish", "stilllake", "blueboat", "hotairsunset"],
};
/** Scenes that can carry the names: wide, calm, and unmistakably that place. */
const COVERS: Record<World, readonly PhotoId[]> = {
  palace: ["lakepalace", "citypalace", "palacenight", "mysore", "goldpalace", "watermahal", "stepgate", "stonejaali", "whitefort"],
  garden: ["pinkroses", "blossom2", "whiteroses", "blossom", "redroses", "bougain2", "roseedge", "darkroses", "pinkbouquet"],
  mehfil: ["minaret", "crescent", "sultan", "lantern", "mosquehall", "mosquedome", "mosquelamp"],
  diya: ["diyarangoli", "diyarow", "floating", "diyathali", "diyacircle", "diyamarigold"],
  mandap: ["mandaptent", "marigolds", "pookalam", "marigoldrangoli", "templespire", "petalbowl", "stage"],
  chapel: ["church", "bluevault", "vaulted", "bellarch", "whiteroses", "rosebunch"],
  snow: ["peaks", "ornament", "goldbauble", "frostlake", "himalaya", "lightstreet"],
  party: ["cake", "gifts", "redballoons", "balloons", "hotair", "umbrellas", "ferris"],
  clouds: ["pinksea", "teddy", "seaofclouds", "teddywhite", "plushdogs", "hotair"],
  deco: ["chandelier", "champagne", "canopy", "darkchandelier", "lavendercocktail"],
  skyline: ["cityfireworks", "skyline", "fireworks", "hillcity", "ferris", "sparkler"],
  holi: ["marigolds", "peacockrangoli", "umbrellas", "umbrellasgreen", "starrangoli", "petalbowl"],
  coast: ["sunsetsea", "palmsunset", "goldensea", "palmsdusk", "wetsand", "hotairsunset", "blueboat"],
};
/** Occasions whose cover has to say what the day is, in the scenes where it applies. */
const OWN_COVERS: [RegExp, readonly World[], readonly PhotoId[]][] = [
  [/ganesh|ganpati/i, ["mandap"], ["ganesh", "marigoldrangoli", "petalbowl", "marigolds"]],
  [/puja|house|griha/i, ["mandap"], ["pookalam", "marigoldrangoli", "squarerangoli", "bell", "starrangoli"]],
  [/wedding|reception|engage|anniversary|nikah/i, ["deco"], ["chandelier", "darkchandelier", "canopy"]],
  [/christmas/i, ["snow"], ["ornament", "goldbauble", "candybauble", "bigtree", "peaks"]],
  [/graduat|congrat/i, ["party", "skyline"], ["concert", "fireworks", "hotair", "redballoons"]],
  [/launch|corporate/i, ["deco", "skyline"], ["stagelight", "canopy", "darkchandelier", "skyline"]],
  [/baby|naming|newborn/i, ["clouds"], ["teddywhite", "teddy", "plushdogs", "pinksea", "penguin"]],
  [/birthday/i, ["skyline", "deco"], ["champagne", "ferris", "redcocktail", "lavendercocktail", "hillcity"]],
];
/** Everything a memorial may show. */
const QUIET: readonly PhotoId[] = ["seaofclouds", "stilllake", "pinksea", "onecandle", "pillarcandle", "blueboat", "oldtree", "autumnlake", "glasscandle", "frangipani", "whitelotus", "whiteroses"];
export const isSolemn = (card: Pick<Card, "occasion">) => /memorial|condolence|prayer meet|remembrance|funeral/i.test(card.occasion);

/** Glasses belong at a party, not behind a wedding couple or a prayer. */
const DRINKS = /cocktail|champagne/;
const TOASTS = /party|birthday|cocktail|launch|corporate|new year|event|farewell|congrat|graduat/i;

/** Stand-ins for the maker's photos. First match wins. */
const OCCASION_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/memorial|condolence|prayer meet|remembrance|funeral/i, ["whitelotus", "whiteroses", "frangipani", "pillarcandle"]],
  [/nikah|walima/i, ["ringhands", "bridehands", "veil", "rosebunch"]],
  [/church|christian|destination/i, ["westernring", "bouquet", "leadhand", "rosebunch", "frangipani"]],
  [/engage|ring|roka|sagai|proposal/i, ["rings", "leadhand", "redroses", "rosebunch", "heartcake", "roseheart"]],
  [/wedding|kalyanam|marriage|shaadi|vivah|reception/i, ["couplehands", "veil", "ringhands", "bridehands", "rings", "roseheart"]],
  [/anniversary|love|valentine/i, ["leadhand", "redroses", "pinkroses", "roseheart", "rosesbreath", "heartcake", "darkroses", "redwhitebouquet"]],
  [/baby|naming|newborn|christening/i, ["teddywhite", "teddy", "pinkroses", "plushdogs", "penguin", "hotair"]],
  [/diwali party|taash/i, ["diyathali", "champagne", "floating", "sparkler", "candlesparks", "lightstreet"]],
  [/birthday/i, ["gifts", "redballoons", "balloons", "cupcakerow", "silverbow", "ferris", "hotair"]],
  [/diwali|deepavali|navratri/i, ["floating", "diyathali", "peacockrangoli", "sparkler", "diyacircle", "marigoldrangoli", "flowerbowl"]],
  [/christmas/i, ["gifts", "ornament", "bokeh", "candybauble", "goldbauble", "bigtree"]],
  [/new year/i, ["champagne", "fireworks", "bokeh", "sparkler", "candlesparks", "ferris"]],
  [/eid|ramadan|iftar/i, ["lantern", "crescent", "treelights", "mosquelamp", "mosquehall", "candlejars"]],
  [/house|griha/i, ["marigolds", "diya1", "pookalam", "diningroom", "sunflowers", "marigoldone"]],
  [/ganesh|puja|raksha|lohri|onam/i, ["diyathali", "marigolds", "floating", "petalbowl", "flowerbowl", "diyamarigold"]],
  [/launch|corporate|event|opening/i, ["stagelight", "champagne", "canopy", "lavendercocktail", "mirrorball"]],
  [/graduat|congrat/i, ["concert", "balloons", "fireworks", "hotair", "sunflowers", "sparkler"]],
  [/holi/i, ["bougain2", "peacockrangoli", "marigolds", "umbrellasgreen", "marigoldone"]],
  [/farewell/i, ["oldtree", "champagne", "palmsunset", "hotairsunset", "blueboat"]],
  [/party/i, ["champagne", "canopy", "bokeh", "mirrorball", "orangecocktail", "redcocktail"]],
  [/thank|get well|mother/i, ["bouquet", "pinkroses", "whiteroses", "sunflowers", "pinkbouquet", "rosesbreath"]],
];

/** What each function looks like. First match wins. */
const EVENT_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/me?h[ea]?n?di|henna|mehendi/i, ["mehndi", "henna"]],
  [/haldi|ubtan|pithi/i, ["marigolds", "pookalam", "marigoldone", "petalbowl", "marigoldsky"]],
  [/sangeet|garba|dandiya|dance|music/i, ["canopy", "stagelight", "umbrellasgreen", "lightstreet"]],
  [/baraat|sehra|groom/i, ["turban", "redcarpet"]],
  [/engage|ring|sagai|roka|nich?ay|nischit/i, ["rings", "ringhands"]],
  [/walima|reception|gala/i, ["stagewarm", "stage", "redcarpet", "darkchandelier"]],
  [/nikah/i, ["ringhands", "bridehands"]],
  [/phera|muhurth?am|wedding|vivah|shaadi|kanyadaan|varmala/i, ["couplehands", "mandapsky", "bridehands"]],
  [/after ?party|\bdj\b|concert|band/i, ["concert", "stagelight", "mirrorball"]],
  [/cocktail|drinks|toast/i, ["champagne", "lavendercocktail", "orangecocktail", "redcocktail"]],
  [/tea|brunch|breakfast|picnic/i, ["cosmos", "bouquet", "diningroom", "litlane"]],
  [/welcome|dinner|lunch|bhoj|feast|mocktail/i, ["treelights", "redcarpet", "canopy", "diningroom", "candlejars"]],
  [/farewell|send.?off|sunset/i, ["palmsunset", "oldtree", "hotairsunset"]],
  [/cake|cutting|candles/i, ["cake", "heartcake", "cupcakerow"]],
  [/puja|pooja|aarti|havan|griha|darshan/i, ["diyathali", "bell", "floating", "petalbowl", "diyamarigold"]],
  [/church|mass|vows|ceremony/i, ["glass", "westernring", "mandapsky", "vaulted"]],
  [/keynote|talk|unveil|launch|show/i, ["stagelight", "concert"]],
  [/firework|countdown|midnight/i, ["fireworks", "cityfireworks", "sparkler"]],
  [/gift/i, ["gifts", "silverbow"]],
];
const SEA: Partial<Record<PhotoId, PhotoId>> = { glass: "westernring", vaulted: "westernring", mandapsky: "wetsand", treelights: "palmsunset", redcarpet: "palmsdusk" };

export type Album = { hero: Shot; message: Shot; date: Shot; close: Shot; venue: Shot; events: Shot[]; moments: Shot[] };

/**
 * Decide every picture in a card. The same card always gives the same album; a
 * different `seed` draws different pictures from the ones that suit.
 */
export function album(card: Card): Album {
  const used = new Set<string>();
  const r = card.seed ? rngFrom(`photos${card.seed}`) : null;
  const mixed = <T,>(list: readonly T[]) => (r ? shuffled(list, r) : list);
  const solemn = isSolemn(card);
  const spare: readonly PhotoId[] = solemn ? QUIET : mixed<PhotoId>(["blossom2", "whiteroses", "bokeh", "cosmos", "treelights"]);
  const scenery = mixed(solemn ? QUIET : WORLD_PHOTOS[card.world].filter((id) => !DRINKS.test(id) || TOASTS.test(card.occasion)));
  const take = (wish: readonly string[], or: readonly string[] = scenery): Shot => {
    const ref = wish.find((x) => !used.has(x)) ?? or.find((x) => !used.has(x)) ?? spare.find((x) => !used.has(x)) ?? wish[0] ?? or[0];
    used.add(ref);
    return shotOf(ref);
  };
  const covers = solemn ? QUIET.slice(0, 6) : OWN_COVERS.find(([re, worlds]) => re.test(card.occasion) && worlds.includes(card.world))?.[2] ?? COVERS[card.world];
  const hero = take([card.backdrop ?? (r ? mixed(covers)[0] : WORLD_PHOTOS[card.world][0])]);
  // pictures people chose are claimed first, so nothing picked for them repeats one
  for (const e of card.events) if (e.photo) used.add(e.photo);
  const events = card.events.map((e) => {
    if (e.photo) return shotOf(e.photo);
    const wish = mixed(EVENT_PHOTOS.find(([re]) => re.test(e.name))?.[1] ?? []);
    return take(card.world === "coast" ? wish.map((w) => SEA[w] ?? w) : wish);
  });
  const occasion = card.world === "chapel" && /wedding/i.test(card.occasion) ? "church" : `${card.occasion} ${card.template ?? ""}`;
  const stand = mixed(OCCASION_PHOTOS.find(([re]) => re.test(occasion))?.[1] ?? []);
  const moments = card.photos.length ? card.photos.map(shotOf) : (card.events.length > 2 ? [0] : [0, 1]).map(() => take(stand));
  return { hero, events, moments, message: take([]), date: take([]), close: take([]), venue: take([]) };
}
