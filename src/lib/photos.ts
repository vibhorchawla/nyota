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
  gradlanterns: { label: "Graduation lanterns", fx: 0.55, fy: 0.5, sx: 0.5 },
  bonfire: { label: "Bonfire", fx: 0.5, fy: 0.5, sx: 0.5 },
  firepit: { label: "Fire pit", fx: 0.5, fy: 0.6, sx: 0.501 },
  kite: { label: "Kite", fx: 0.5, fy: 0.5, sx: 0.5 },
  coffee: { label: "Filter coffee", fx: 0.5, fy: 0.5, sx: 0.5 },
  kebabs: { label: "Kebab platter", fx: 0.45, fy: 0.5, sx: 0.48 },
  puppy: { label: "Puppy", fx: 0.7, fy: 0.4, sx: 0.64 },
  stadium: { label: "Stadium", fx: 0.5, fy: 0.5, sx: 0.5 },
  cricketball: { label: "Cricket ball", fx: 0.5, fy: 0.5, sx: 0.5 },
  planesunset: { label: "Sunset from a plane", fx: 0.6, fy: 0.5, sx: 0.519 },
  planewing: { label: "Wing over the clouds", fx: 0.5, fy: 0.55, sx: 0.5 },
  guitar: { label: "Guitar", fx: 0.62, fy: 0.4, sx: 0.62 },
  mic: { label: "Microphone", fx: 0.5, fy: 0.45, sx: 0.5 },
  bandstage: { label: "Band on stage", fx: 0.5, fy: 0.5, sx: 0.5 },
  library: { label: "Library", fx: 0.5, fy: 0.5, sx: 0.5 },
  seafoam: { label: "Sea foam", fx: 0.5, fy: 0.6, sx: 0.5 },
  brighthome: { label: "Bright new home", fx: 0.5, fy: 0.5, sx: 0.5 },
  babyfeet: { label: "Tiny feet", fx: 0.35, fy: 0.45, sx: 0.42 },
  duckling: { label: "Duckling in hand", fx: 0.5, fy: 0.5, sx: 0.5 },
  tents: { label: "Tents on a hill", fx: 0.6, fy: 0.5, sx: 0.573 },
  pumpkins: { label: "Pumpkins", fx: 0.5, fy: 0.5, sx: 0.5 },
  tricolour: { label: "Indian flag", fx: 0.6, fy: 0.45, sx: 0.52 },
  monkeys: { label: "Toy monkeys", fx: 0.5, fy: 0.5, sx: 0.5 },
  goldsofa: { label: "Golden sofa", fx: 0.5, fy: 0.5, sx: 0.501 },
  picnic: { label: "Picnic table", fx: 0.4, fy: 0.5, sx: 0.464 },
  burger: { label: "Burger", fx: 0.5, fy: 0.5, sx: 0.5 },
  dunes: { label: "Golden dunes", fx: 0.5, fy: 0.6, sx: 0.5 },
  durga: { label: "Durga", fx: 0.5, fy: 0.3, sx: 0.5 },
  petaltray: { label: "Tray of petals", fx: 0.5, fy: 0.5, sx: 0.5 },
  doorlock: { label: "Old door lock", fx: 0.5, fy: 0.5, sx: 0.5 },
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
const OWN_COVERS: [RegExp, readonly World[] | null, readonly PhotoId[]][] = [
  [/graduat|congrat/i, null, ["gradlanterns", "library", "hotair", "fireworks"]],
  [/lohri/i, null, ["bonfire", "firepit"]],
  [/sankranti|uttarayan/i, null, ["kite", "marigoldsky"]],
  [/navratri|durga|dussehra/i, null, ["durga", "lightstreet", "diyarangoli"]],
  [/independence|republic/i, null, ["tricolour"]],
  [/match|cricket|sports|screening/i, null, ["stadium", "cricketball"]],
  [/music|gig|concert/i, null, ["guitar", "bandstage", "mic", "concert"]],
  [/bon voyage|travel|trip/i, null, ["planesunset", "planewing", "dunes", "himalaya"]],
  [/pet|puppy/i, null, ["puppy"]],
  [/picnic|camp|barbecue/i, null, ["picnic", "tents", "firepit"]],
  [/halloween/i, null, ["pumpkins"]],
  [/ganesh|ganpati/i, ["mandap"], ["ganesh", "marigoldrangoli", "petalbowl", "marigolds"]],
  [/puja|house|griha/i, ["mandap"], ["pookalam", "marigoldrangoli", "squarerangoli", "bell", "starrangoli"]],
  [/wedding|reception|engage|anniversary|nikah/i, ["deco"], ["chandelier", "darkchandelier", "canopy"]],
  [/christmas/i, ["snow"], ["ornament", "goldbauble", "candybauble", "bigtree", "peaks"]],
  [/launch|corporate/i, ["deco", "skyline"], ["stagelight", "canopy", "darkchandelier", "skyline"]],
  [/baby|naming|newborn/i, ["clouds"], ["teddywhite", "teddy", "babyfeet", "plushdogs", "duckling", "penguin"]],
  [/birthday/i, ["skyline", "deco"], ["champagne", "ferris", "redcocktail", "lavendercocktail", "hillcity"]],
];
/** Everything a memorial may show. */
const QUIET: readonly PhotoId[] = ["seaofclouds", "stilllake", "pinksea", "onecandle", "pillarcandle", "blueboat", "oldtree", "autumnlake", "glasscandle", "frangipani", "whitelotus", "whiteroses"];
/** The quiet pictures that suit one day in particular. */
const quietFor = (occasion: string): readonly PhotoId[] => (/muharram|ashura|good friday/i.test(occasion) ? OCCASION_PHOTOS.find(([re]) => re.test(occasion))![1] : QUIET);
export const isSolemn = (card: Pick<Card, "occasion">) => /memorial|condolence|prayer meet|remembrance|funeral|muharram|ashura|good friday/i.test(card.occasion);

/** Glasses belong at a party, not behind a wedding couple or a prayer. */
const DRINKS = /cocktail|champagne/;
const TOASTS = /party|birthday|cocktail|launch|corporate|new year|event|farewell|congrat|graduat/i;

/** What each occasion looks like, most telling first: stand-ins for the maker's photos, then the later scenes. First match wins. */
const OCCASION_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/muharram|ashura/i, ["minaret", "stonejaali", "mosquelamp", "walllamp", "sultan", "mosquehall", "glasscandle", "stilllake"]],
  [/good.friday/i, ["onecandle", "bluevault", "bellarch", "whiteroses", "frangipani", "church", "vaulted", "stilllake"]],
  [/memorial|condolence|prayer meet|remembrance|funeral/i, ["whitelotus", "whiteroses", "frangipani", "pillarcandle"]],
  [/nikah|walima/i, ["ringhands", "bridehands", "veil", "rosebunch", "candlejars", "mosquedome"]],
  [/milad|barat|quran|aqeeqah|iftar|bakrid/i, ["mosquedome", "lantern", "crescent", "mosquelamp", "mosquehall", "candlejars", "treelights", "walllamp", "stonejaali"]],
  [/gurpurab|guru.(nanak|gobind)|sukhmani|ravidas/i, ["marigolds", "diya1", "diyarow", "candlejars", "lightstreet", "marigoldone", "diyamarigold", "frangipani", "petalbowl"]],
  [/anand.karaj/i, ["ringhands", "bridehands", "veil", "rings", "marigolds", "petalbowl", "rosebunch", "marigoldone"]],
  [/shubho-bibaho|shubh-lagna/i, ["couplehands", "bridehands", "marigolds", "ringhands", "petaltray", "petalbowl", "rings", "marigoldone"]],
  [/mahavir|samvatsari|basava/i, ["whitelotus", "marblearch", "diya1", "frangipani", "onecandle", "stonejaali", "watermahal", "petalbowl"]],
  [/buddha/i, ["whitelotus", "onecandle", "stilllake", "frangipani", "pillarcandle", "seaofclouds", "himalaya", "pinksea"]],
  [/losar|losoong/i, ["himalaya", "peaks", "seaofclouds", "frostlake", "bonfire", "candlejars", "stilllake", "firepit"]],
  [/navroz|parsi/i, ["redroses", "diya1", "blossom", "candlejars", "pinkbouquet", "flowerbowl", "rosebunch", "cosmos"]],
  [/mahadev|shivratri/i, ["bell", "onecandle", "diyathali", "himalaya", "petaltray", "floating", "frostlake", "peaks", "pillarcandle"]],
  [/upanayanam|dhoti/i, ["petaltray", "diyathali", "bell", "marigolds", "floating", "petalbowl", "diya1", "marigoldone"]],
  [/katha|jagran/i, ["diyathali", "petaltray", "marigolds", "floating", "bell", "flowerbowl", "diyarow", "petalbowl"]],
  [/ram-navami|hanuman|rath-yatra|thrissur-pooram/i, ["petaltray", "marigolds", "diyathali", "bell", "floating", "marigoldone", "diyarow", "petalbowl"]],
  [/karwa|ahoi/i, ["crescent", "mehndi", "diyathali", "bridehands", "candlejars", "petaltray", "henna", "flowerbowl", "redroses"]],
  [/teej|gangaur|half saree/i, ["henna", "mehndi", "marigoldone", "petalbowl", "umbrellasgreen", "bougain2", "petaltray", "flowerbowl", "frangipani"]],
  [/mehendi|chooda/i, ["henna", "bridehands", "marigoldone", "petalbowl", "umbrellasgreen", "marigolds", "canopy", "flowerbowl"]],
  [/haldi/i, ["marigoldone", "petalbowl", "petaltray", "marigoldsky", "sunflowers", "marigolds", "umbrellasgreen", "flowerbowl"]],
  [/sangeet/i, ["canopy", "stagelight", "bandstage", "lightstreet", "mirrorball", "goldsofa", "marigolds", "umbrellasgreen"]],
  [/godh|annaprashan|mundan|ear.piercing|cradle/i, ["babyfeet", "petalbowl", "teddywhite", "duckling", "marigoldone", "teddy", "monkeys", "frangipani", "flowerbowl"]],
  [/baisakhi/i, ["sunflowers", "marigoldsky", "umbrellas", "marigoldone", "lightstreet", "umbrellasgreen", "marigolds", "bonfire"]],
  [/bihu|noboborsho|boishakh/i, ["marigoldone", "petalbowl", "redroses", "cosmos", "flowerbowl", "petaltray", "frangipani", "stilllake", "marigoldsky"]],
  [/basant|vasant/i, ["library", "marigoldsky", "marigoldone", "petaltray", "sunflowers", "diyathali", "cosmos", "petalbowl"]],
  [/gudi-padwa|ugadi|bathukamma|vishu/i, ["petaltray", "marigoldrangoli", "marigolds", "petalbowl", "diyathali", "flowerbowl", "marigoldsky", "squarerangoli", "frangipani"]],
  [/janmashtami/i, ["petaltray", "floating", "marigolds", "flowerbowl", "diyathali", "petalbowl", "lightstreet", "bell"]],
  [/dhanteras|lakshmi/i, ["diyathali", "floating", "petaltray", "diyarow", "marigolds", "diya1", "flowerbowl", "starrangoli"]],
  [/bhai.dooj/i, ["diyathali", "petaltray", "gifts", "marigolds", "floating", "petalbowl", "flowerbowl"]],
  [/chhath/i, ["goldensea", "diyathali", "floating", "petaltray", "stilllake", "diyarow", "marigolds", "blueboat"]],
  [/cheti/i, ["stilllake", "floating", "diyathali", "blueboat", "goldensea", "petaltray", "diyarow", "marigoldone"]],
  [/guru-purnima/i, ["onecandle", "library", "diya1", "petaltray", "whitelotus", "floating", "marigolds", "frangipani"]],
  [/hornbill/i, ["bonfire", "tents", "firepit", "oldtree", "autumnlake", "yellowleaves", "seaofclouds", "bandstage", "himalaya"]],
  [/teachers/i, ["library", "coffee", "sunflowers", "gradlanterns", "cosmos", "redroses", "pinkbouquet", "frangipani"]],
  [/nari|women/i, ["pinkbouquet", "sunflowers", "redroses", "coffee", "blossom", "frangipani", "cosmos"]],
  [/friendship|reunion/i, ["picnic", "coffee", "ferris", "firepit", "umbrellas", "guitar", "litlane", "sunflowers"]],
  [/children/i, ["ferris", "balloons", "hotair", "kite", "monkeys", "cupcakerow", "puppy", "umbrellas", "gifts"]],
  [/arangetram/i, ["stagelight", "petaltray", "diya1", "marigolds", "stagewarm", "flowerbowl", "darkchandelier", "frangipani"]],
  [/retire/i, ["coffee", "library", "oldtree", "blueboat", "guitar", "goldensea", "palmsunset", "stilllake"]],
  [/shop.opening/i, ["doorlock", "petaltray", "marigolds", "coffee", "silverbow", "diya1", "brighthome", "stagelight", "canopy"]],
  [/valentine/i, ["leadhand", "redroses", "rosesbreath", "heartcake", "darkroses", "candlejars", "pinkroses", "redwhitebouquet"]],
  [/star-street/i, ["bigtree", "gifts", "ornament", "candybauble", "candlejars", "bokeh", "goldbauble", "lightstreet"]],
  [/church|christian/i, ["westernring", "bouquet", "leadhand", "rosebunch", "frangipani", "whiteroses", "candlejars"]],
  [/destination/i, ["westernring", "leadhand", "wetsand", "seafoam", "frangipani", "starfish", "palmsdusk"]],
  [/engage|ring|roka|sagai|proposal/i, ["rings", "leadhand", "redroses", "rosebunch", "pinkbouquet", "candlejars"]],
  [/wedding|kalyanam|marriage|shaadi|vivah|reception/i, ["couplehands", "veil", "ringhands", "bridehands", "rings"]],
  [/anniversary|love|valentine/i, ["leadhand", "redroses", "pinkroses", "rosesbreath", "heartcake", "darkroses", "redwhitebouquet", "candlejars"]],
  [/baby|naming|newborn|christening/i, ["babyfeet", "teddywhite", "duckling", "teddy", "plushdogs", "penguin", "monkeys", "frangipani"]],
  [/diwali party|taash/i, ["diyathali", "floating", "sparkler", "candlesparks", "lightstreet", "goldsofa"]],
  [/music|gig|concert/i, ["guitar", "mic", "bandstage", "concert", "stagelight", "canopy"]],
  [/match|cricket|sports|screening/i, ["cricketball", "stadium", "concert", "fireworks", "lightstreet"]],
  [/bon voyage|travel|trip/i, ["planewing", "planesunset", "dunes", "himalaya", "hotairsunset", "palmsunset"]],
  [/pet|puppy/i, ["puppy", "gifts", "picnic", "sunflowers", "cosmos"]],
  [/halloween/i, ["pumpkins", "candlejars", "yellowleaves", "walllamp", "autumnlake"]],
  [/picnic|camp|barbecue/i, ["picnic", "kebabs", "firepit", "tents", "burger", "sunflowers"]],
  [/birthday/i, ["cake", "gifts", "redballoons", "balloons", "cupcakerow", "silverbow", "ferris"]],
  [/diwali|deepavali/i, ["floating", "diyathali", "peacockrangoli", "sparkler", "diyacircle", "marigoldrangoli", "flowerbowl"]],
  [/navratri|durga|dussehra/i, ["durga", "diyathali", "marigoldrangoli", "petaltray", "lightstreet", "diyacircle"]],
  [/christmas/i, ["gifts", "ornament", "candybauble", "goldbauble", "bigtree", "candlejars", "bokeh"]],
  [/new year/i, ["fireworks", "champagne", "sparkler", "candlesparks", "mirrorball", "bokeh", "ferris"]],
  [/eid|ramadan|iftar/i, ["lantern", "crescent", "treelights", "mosquelamp", "mosquehall", "candlejars"]],
  [/house|griha/i, ["brighthome", "doorlock", "marigolds", "diya1", "pookalam", "diningroom", "petaltray", "marigoldone"]],
  [/lohri/i, ["bonfire", "firepit", "sunflowers", "bandstage", "diyathali"]],
  [/sankranti|uttarayan/i, ["kite", "marigoldsky", "petaltray", "sunflowers", "diyathali"]],
  [/independence|republic/i, ["tricolour", "marigolds", "sultan", "marigoldsky", "petaltray"]],
  [/ganesh|puja|raksha|onam|pongal/i, ["petaltray", "diyathali", "marigolds", "floating", "petalbowl", "flowerbowl", "diyamarigold"]],
  [/launch|corporate|event|opening/i, ["stagelight", "canopy", "mic", "concert", "mirrorball", "glasscandle"]],
  [/graduat|congrat/i, ["gradlanterns", "library", "fireworks", "hotair", "redballoons", "sunflowers", "sparkler"]],
  [/holi/i, ["petalbowl", "peacockrangoli", "marigolds", "umbrellasgreen", "marigoldone", "bougain2"]],
  [/farewell/i, ["planesunset", "oldtree", "palmsunset", "hotairsunset", "blueboat"]],
  [/father/i, ["coffee", "guitar", "blueboat", "oldtree", "library"]],
  [/party/i, ["canopy", "mirrorball", "orangecocktail", "redcocktail", "goldsofa", "bandstage", "kebabs"]],
  [/thank|get well|mother/i, ["bouquet", "pinkroses", "whiteroses", "sunflowers", "pinkbouquet", "rosesbreath", "coffee"]],
];

/** What kind of place a venue is, read from its name and address. First match wins. */
const VENUE_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/beach|\bsea\b|shore|\bcove\b|\bsand|ocean|island/i, ["palmsdusk", "wetsand", "palmsunset", "seafoam", "goldensea"]],
  [/haveli|palace|mahal\b|\bfort\b|\bqila|kothi/i, ["marblearch", "whitefort", "redcorridor", "stonejaali", "stepgate"]],
  [/school|college|universit|campus|alumni|institute|\bii(t|m|sc)\b/i, ["library", "gradlanterns"]],
  [/church|chapel|cathedral|basilica|\bst\.? \p{L}/iu, ["bellarch", "vaulted", "glass", "church"]],
  [/mosque|masjid|dargah/i, ["mosquehall", "mosquedome"]],
  [/temple|mandir|mantapam|mandapam|kovil|devasthan|gurudwara|ashram/i, ["templespire", "mandaptent", "mandapsky", "bell"]],
  [/stadium|\barena\b|\bpitch\b|cricket|turf/i, ["stadium"]],
  [/rooftop|terrace|\bsky\b|tower/i, ["hillcity", "skyline", "lightstreet"]],
  [/\bbar\b|\bpub\b|lounge|\bclub\b|brew|taproom/i, ["mirrorball", "goldsofa", "lavendercocktail", "hillcity"]],
  [/caf[eé]|restaurant|bistro|kitchen|verandah|\bdiner\b|dhaba/i, ["litlane", "diningroom", "coffee"]],
  [/theat(re|er)|auditorium|studio|gallery|\bstage\b/i, ["stagelight", "bandstage", "canopy"]],
  [/\bcamp|\bhills?\b(?=.*(camp|resort|stay))|mountain|valley|himala/i, ["tents", "himalaya", "firepit"]],
  [/lawns?\b|garden|glasshouse|\bfarm|orchard|courtyard|\bpark\b|grove|greens?\b|meadow/i, ["treelights", "mandapsky", "litlane", "canopy"]],
  [/ballroom|hotel|imperial|grand|\btaj\b|convention|banquet|\bhall\b|regency|residency/i, ["darkchandelier", "stagewarm", "redcarpet", "chandelier"]],
  [/\bat home\b|\bhome\b|house\b|residence|\bflat\b|apartment|\bvilla|niwas|nivas|bhavan|^the \p{L}+s$|\bour place/iu, ["brighthome", "diningroom", "doorlock", "goldsofa"]],
  [/lake|river|ghat|backwater/i, ["stilllake", "blueboat", "citypalace"]],
];

/** Things a message can mention, and the picture of each. */
const TOPICS: [RegExp, readonly PhotoId[]][] = [
  [/\brings?\b/i, ["rings", "westernring"]], [/\broses?\b/i, ["pinkroses", "redroses"]], [/\bcakes?\b/i, ["cake", "heartcake"]], [/\bcandles?\b/i, ["onecandle", "pillarcandle", "candlejars"]],
  [/\b(tiny|sleeps?|little one)\b/i, ["babyfeet", "duckling"]], [/\bteddy/i, ["teddywhite", "teddy"]], [/\bsand\b|\bsea\b|barefoot|bare feet|\bbeach|sunscreen/i, ["wetsand", "seafoam", "starfish"]],
  [/\b(thes[ie]s|degree|exams?|studie[sd]|books?)\b/i, ["library", "gradlanterns"]], [/\bcoffee|\bchai\b|\btea\b/i, ["coffee"]], [/\bfirework|midnight/i, ["fireworks", "cityfireworks"]],
  [/\blamps?\b|\bdiyas?\b/i, ["diyarow", "diyathali", "diyacircle"]], [/\bmoon\b/i, ["crescent"]], [/\bsocks|cookies|cosy|fireside|\btree\b/i, ["bigtree", "candlejars"]],
  [/\b(prasad|darshan|modaks?|puja|aarti)\b/i, ["petaltray", "diyathali", "floating"]], [/\bcourtyard|evening sky/i, ["stonejaali", "treelights"]], [/\b(vows?|promise|beside (us|me)|sacred knot|hand in hand)\b/i, ["leadhand", "couplehands"]],
  [/\b(music|band|danc\w+|garba)\b/i, ["bandstage", "canopy", "mirrorball"]], [/\bumbrella/i, ["umbrellas"]], [/\bbonfire|\bfire\b/i, ["bonfire", "firepit"]], [/\bkites?\b/i, ["kite"]],
  [/\b(match|cricket|wicket|innings)\b/i, ["cricketball", "stadium"]], [/\b(flight|fly|travel|journey|adventure)\b/i, ["planewing", "planesunset"]], [/\b(puppy|dog|paws?)\b/i, ["puppy"]],
  [/\b(thandai|colou?rs?|gulaal)\b/i, ["petalbowl", "umbrellasgreen"]], [/\b(lunch|home-cooked|kettle|boxes)\b/i, ["diningroom", "brighthome"]], [/\bflowers?\b/i, ["bouquet", "pinkbouquet"]], [/\b(party|cocktails?|glass|drinks)\b/i, ["champagne", "lavendercocktail"]],
];

/** Pictures that would be out of place for a faith. Only pictures picked automatically are held to this. */
const BARRED: [RegExp, RegExp][] = [
  [/nikah|walima|\beid\b|ramadan|iftar|aqeeqah|milad|muharram|ashura|barat|quran|bakrid/i, /ganesh|durga|temple|mandap|diya|rangoli|pookalam|^bell|church|^glass$|vault|champagne|cocktail|marigold|couplehands|petaltray|ornament|bauble|bigtree/],
  [/church|christian|christmas|christening|baptism|easter|good.friday|palm sunday|communion|parish|xavier|star-street/i, /ganesh|durga|temple|mandap|diya|rangoli|pookalam|^bell$|mosque|minaret|couplehands|bridehands|ringhands|veil|turban|henna|mehndi/],
  [/gurpurab|anand.karaj|sukhmani|guru (nanak|gobind)/i, /ganesh|durga|temple|mandap|rangoli|pookalam|^bell$|church|^glass$|vault|bellarch|mosque|minaret|crescent|westernring|champagne|cocktail|petaltray|diyathali|sunface|ornament|bauble|bigtree/],
  [/buddha|losar|losoong|mahavir|samvatsari|navroz|parsi/i, /ganesh|durga|temple|mandap|pookalam|church|^glass$|vault|bellarch|mosque|minaret|crescent|westernring|champagne|cocktail|kebab|burger|teddy|plush|ornament|bauble|bigtree/],
  [/karwa|ahoi|sharad/i, /church|^glass$|vault|bellarch|mosque|minaret|sultan|westernring|ornament|bauble|bigtree|champagne|cocktail/],
  [/pu[jn]a|pujan|ganesh|diwali|deep-utsav|navratri|garba|kalyanam|griha|house|raksha|onam|pongal|south indian|lohri|sankranti|patang|holi\b|gulaal|mahadev|shivratri|ugadi|gudi|vishu|pooram|navami|hanuman|rath-yatra|teej|dussehra|bathukamma|dhanteras|dooj|chhath|cheti|katha|jagran|janmashtami|basant|bihu|noboborsho|upanayanam|annaprashan|godh|shubh|haldi|roka|basava/i, /church|^glass$|vault|bellarch|mosque|minaret|crescent|sultan|westernring|ornament|bauble|bigtree|kebab|burger/],
];

/** What each function looks like. First match wins. */
const EVENT_PHOTOS: [RegExp, readonly PhotoId[]][] = [
  [/me?h[ea]?n?di|henna|mehendi/i, ["mehndi", "henna"]],
  [/haldi|ubtan|pithi/i, ["marigolds", "petaltray", "marigoldone", "petalbowl", "marigoldsky"]],
  [/sangeet|garba|dandiya|dance|music/i, ["canopy", "stagelight", "umbrellasgreen", "lightstreet"]],
  [/baraat|sehra|groom/i, ["turban", "redcarpet"]],
  [/engage|ring|sagai|roka|nich?ay|nischit/i, ["rings", "ringhands"]],
  [/walima|reception|gala/i, ["stagewarm", "stage", "redcarpet", "darkchandelier"]],
  [/nikah/i, ["ringhands", "bridehands"]],
  [/phera|muhurth?am|wedding|vivah|shaadi|kanyadaan|varmala/i, ["couplehands", "mandapsky", "bridehands"]],
  [/live|gig|acoustic|open mic|karaoke/i, ["guitar", "mic", "bandstage"]],
  [/after ?party|\bdj\b|concert|band/i, ["concert", "stagelight", "mirrorball"]],
  [/cocktail|drinks|toast/i, ["champagne", "lavendercocktail", "orangecocktail", "redcocktail"]],
  [/tea|brunch|breakfast|picnic/i, ["picnic", "coffee", "diningroom", "litlane"]],
  [/welcome|dinner|lunch|bhoj|feast|mocktail/i, ["diningroom", "treelights", "kebabs", "candlejars", "canopy"]],
  [/farewell|send.?off|sunset/i, ["palmsunset", "oldtree", "hotairsunset"]],
  [/cake|cutting|candles/i, ["cake", "heartcake", "cupcakerow"]],
  [/puja|pooja|aarti|havan|griha|darshan/i, ["diyathali", "bell", "floating", "petalbowl", "diyamarigold"]],
  [/church|mass|vows|ceremony/i, ["glass", "westernring", "mandapsky", "vaulted"]],
  [/bonfire|lohri/i, ["bonfire", "firepit"]],
  [/match|innings|screening/i, ["stadium", "cricketball"]],
  [/convocation|degree/i, ["gradlanterns", "library"]],
  [/keynote|talk|unveil|launch|show/i, ["mic", "stagelight", "concert"]],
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
  // a christening in the chapel scene is christian even if the words don't say so
  const faith = `${card.occasion} ${card.world === "chapel" ? "church" : card.world === "mehfil" && /wedding|recep|engage/i.test(card.occasion) ? "nikah" : ""} ${card.template ?? ""}`;
  const barred = BARRED.find(([re]) => re.test(faith))?.[1];
  const toasts = TOASTS.test(card.occasion) && !/puja|ganesh|kids/i.test(faith);
  // a birthday set in the city at night is not a children's party
  const grown = /birthday/i.test(card.occasion) && ["skyline", "deco"].includes(card.world);
  const fits = (id: PhotoId) => !(grown && /cake|balloons|teddy|plush/.test(id)) && (toasts || !DRINKS.test(id)) && !barred?.test(id);
  const first = (table: [RegExp, readonly PhotoId[]][], words: string) => mixed(table.find(([re]) => re.test(words))?.[1] ?? []).filter(fits);
  const quiet = quietFor(card.occasion);
  const spare: readonly PhotoId[] = solemn ? quiet : mixed<PhotoId>(["blossom2", "whiteroses", "bokeh", "cosmos", "treelights"]);
  const scenery = mixed(solemn ? quiet : WORLD_PHOTOS[card.world].filter(fits));
  const take = (wish: readonly string[], or: readonly string[] = scenery): Shot => {
    const ref = wish.find((x) => !used.has(x)) ?? or.find((x) => !used.has(x)) ?? spare.find((x) => !used.has(x)) ?? wish[0] ?? or[0];
    used.add(ref);
    return shotOf(ref);
  };
  const covers = solemn ? quiet.slice(0, 6) : (OWN_COVERS.find(([re, worlds]) => re.test(card.occasion) && (!worlds || worlds.includes(card.world)))?.[2] ?? COVERS[card.world]).filter(fits);
  const hero = take([card.backdrop ?? (r ? mixed(covers)[0] : covers.includes(WORLD_PHOTOS[card.world][0]) ? WORLD_PHOTOS[card.world][0] : covers[0])]);
  // pictures people chose are claimed first, so nothing picked for them repeats one
  for (const e of card.events) if (e.photo) used.add(e.photo);
  const events = card.events.map((e) => {
    if (e.photo) return shotOf(e.photo);
    const wish = first(EVENT_PHOTOS, e.name);
    const at = first(VENUE_PHOTOS, e.where);
    return take([...(card.world === "coast" ? wish.map((w) => SEA[w] ?? w) : wish), ...at]);
  });
  const occasion = card.world === "chapel" && /wedding/i.test(card.occasion) ? "church" : card.world === "coast" && /wedding/i.test(card.occasion) ? "destination" : grown ? "party" : `${card.occasion} ${card.template ?? ""}`;
  const stand = first(OCCASION_PHOTOS, occasion);
  const { venue, address, message, subtitle } = card.text;
  // the scenes after the names: what the words mention, then what the day looks like, then the place
  const place = solemn ? quiet : [...first(VENUE_PHOTOS, occasion === "destination" && !/church|chapel/i.test(venue) ? "beach" : venue), ...first(VENUE_PHOTOS, address)];
  const said = solemn ? quiet : TOPICS.filter(([re]) => re.test(`${message} ${subtitle}`)).flatMap(([, ids]) => mixed(ids)).filter(fits);
  const where = card.text.venue ? take([...place, ...scenery]) : null;
  const moments = card.photos.length ? card.photos.map(shotOf) : (card.events.length > 2 ? [0] : [0, 1]).map(() => take(stand));
  const couple = /wedding|reception|nikah|kalyanam/i.test(card.occasion);
  const rest = solemn ? quiet : couple ? [...scenery, ...stand] : [...stand, ...scenery];
  return { hero, events, moments, message: take([...said, ...rest]), date: take(rest), close: take(rest), venue: where ?? take(place) };
}
