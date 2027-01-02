/**
 * The card document. Everything on screen, in the soundtrack and in the exported
 * MP4 is derived from this one JSON object, so an LLM, a template or a person
 * editing by hand all produce the same thing.
 */
import { isPhoto } from "./photos";

export const WORLDS = {
  palace: "a white palace on a lake at dusk, marble arches, a lit palace gate at night",
  garden: "cherry blossom, rose gardens and wildflowers in soft daylight",
  mehfil: "a lit minaret at night, a brass lantern, a crescent moon",
  diya: "oil lamps glowing on rangoli, rows of diyas, floating candles and petals in the dark",
  mandap: "a festive tented mandap, marigolds, temple bell, a carpet of flowers",
  chapel: "a gothic cathedral nave, stained glass, white roses and lilies",
  snow: "snowy peaks under stars, a dressed Christmas tree, golden lights",
  party: "bunches of balloons, wrapped gifts, birthday candles",
  clouds: "a calm pastel sea and sky, soft teddy bears, a sea of clouds",
  deco: "a crystal chandelier, champagne, a canopy of lights, black-tie",
  skyline: "a city at night across water, with fireworks",
  holi: "marigolds and pink petals with clouds of coloured powder in the air",
  coast: "a burning sunset over the sea, palms, light on wet sand",
} as const;

export const OPENERS = {
  doors: "tall carved palace doors swing open and you walk through",
  envelope: "a wax seal cracks, the envelope opens and the letter rises",
  curtain: "a jewelled brooch lets go and velvet curtains sweep apart",
  ribbon: "a gem clasp turns, the satin slips and two gilded panels part",
  bloom: "a lotus bud opens in a burst of light",
  flame: "an oil lamp catches and its light fills the dark",
  scroll: "a sealed royal scroll on gilt rods unrolls from the middle",
  mist: "a rain-fogged window is wiped clear by hand",
  sparkler: "a sparkler catches and showers the dark with light",
  powder: "clouds of coloured powder burst and clear",
  balloons: "a wall of glossy balloons lets go and floats up",
  shutter: "the blades of a camera lens open",
  ripple: "a touch on dark water sends out rings, and the picture surfaces",
  clouds: "banks of cloud part to either side",
  spotlight: "stage beams swing round, meet, and the house lights come up",
  kite: "a paper kite tugs at its string, is let go, and sails off to clear the sky",
  rakhi: "a jewelled rakhi slips its knot and the silk parcel it ties falls open",
  pot: "a clay pot of butter hung on a rope cracks and showers the screen",
  flag: "a folded flag breaks open in a shower of petals and flies",
  pookalam: "a carpet of fresh flowers turns ring by ring and opens from the middle",
  garland: "hanging strings of marigolds are drawn aside like a curtain",
  twirl: "a mirror-work skirt seen from above spins and flares away",
  embers: "paper catches from the middle and burns away in glowing embers",
  bananaleaf: "a fresh banana leaf folds open along its spine",
  sunrise: "the sun is lifted out of dark water and the day floods in",
  sieve: "the moon is found through a brass sieve, which is then lowered",
  palmleaf: "the strips of a palm-leaf book turn over on their cord",
  drum: "a dhol is struck three times and its skin bursts open",
  panes: "the leaded panes of a stained-glass window light and swing away",
  duster: "a duster wipes the lettering off a school blackboard",
  aarti: "a ring of lamps is circled until the light opens",
  bell: "a brass temple bell is rung and each ring carries the picture in",
  bangles: "a wall of glass bangles slides apart",
  coins: "a heap of gold coins tips and pours away",
  eyes: "eyes open on the first sight of the morning",
  tiles: "star-patterned tiles turn over one after another",
  wheel: "a rope is pulled and a painted chariot wheel rolls aside",
} as const;

/** How the guest reaches the note. */
export const NOTES = {
  lens: "a small round window opens to the whole picture",
  lamps: "five lamps are lit one by one until the note can be read",
  mist: "fogged glass is wiped with a finger",
  develop: "an instant photo develops, then turns over to the writing on its back",
  hold: "press and hold while colour floods back into the picture",
  unfold: "a folded letter opens a panel at a time",
  words: "the note lights up word by word as you scroll",
} as const;
/** How the guest finds the date. */
export const DATES = {
  scratch: "gold leaf is rubbed away",
  balloons: "three balloons are popped for the day, month and year",
  tear: "pages are torn from a wall calendar until it lands on the day",
  flaps: "a station departure board clatters round to the date",
  lamps: "three lamps are lit, each showing part of the date",
  cards: "three playing cards are turned face up",
  ticket: "the stub is torn off an admission ticket",
  rocket: "a firework is held, let go, and bursts into the date",
  petals: "a drift of petals is brushed aside",
} as const;
/** How the functions are laid out. */
export const SHOWS = {
  full: "each one fills the screen in turn",
  reel: "a strip that swipes sideways",
  deck: "a stack of large cards, tapped through",
  string: "prints pegged along a cord of lights",
  windows: "tall arched windows, side to side down the page",
} as const;
/** What comes first after the names. */
export const FIRSTS = { note: "the note, then the date", date: "the date, then the note", shows: "the functions, then the date and the note" } as const;

/** What the names are written on or made of, and what the rest of the card is set on. */
export const DESIGNS = {
  marble: "gilded names carved into a marble ledge below the view (palaces, royal weddings)",
  window: "a dark carved stone screen with one arched window on the view (nikah, nights, mosques)",
  petals: "names spelled in marigold petals on temple stone under a garland (South Indian weddings, puja)",
  press: "a letterpress cotton card lying on linen (church weddings, understated invitations)",
  print: "an instant photo on a wooden table, captioned by hand (engagement, save the date)",
  sand: "names written in wet sand as the sea comes in (beach weddings, holidays)",
  gilt: "gold lettering hung over the photograph (receptions, galas)",
  flames: "names written in small flames in the dark (Diwali, prayer)",
  court: "a court playing card dealt onto green baize (card nights, games)",
  powder: "giant letters filled with coloured powder on white (Holi, colourful parties)",
  still: "the photograph left almost alone, with small quiet lettering (memorials, moonlit greetings)",
  frost: "a finger writing on fogged winter glass (Christmas, monsoon, cosy)",
  marquee: "a cinema letter board edged with light bulbs (New Year, film nights, shows)",
  brass: "an engraved brass nameplate on a garlanded front door (housewarming)",
  blocks: "wooden toy blocks on a shelf (baby shower, young children)",
  stitch: "embroidery in a wooden hoop (naming ceremony, handmade, family)",
  magazine: "a magazine cover (anniversaries, fashion, anyone with a good portrait)",
  balloons: "shiny foil letter balloons (birthdays)",
  neon: "a neon sign on a brick wall (grown-up birthdays, bars, late nights)",
  letter: "a handwritten letter with a photo taped to it (love notes, thank-yous)",
  mask: "huge letters that are windows on to the picture (launches, design, business)",
  news: "the front page of a newspaper (graduation, big news, farewells)",
  chalk: "chalk lettering on a school blackboard (teachers, school events, reunions)",
  rangoli: "coloured powder poured by hand on a courtyard floor (Pongal, Ugadi, Diwali, Sankranti)",
  zari: "names woven in gold into a silk border (South Indian, Bengali and Kerala occasions, Lakshmi puja)",
  truck: "hand-painted like the back of an Indian truck (Lohri, Baisakhi, sangeet, loud parties)",
  tiles: "names fired into a wall of glazed tiles (Ramadan, Eid, Navroz, Milad)",
  papercut: "layers of cut paper with light behind them (Navratri, Janmashtami, Bihu, children)",
  leaf: "letters scratched into palm-leaf pages and rubbed with ink (puja, thread ceremony, Saraswati, recitals)",
  blockprint: "names hand-stamped with carved wooden blocks on cotton (Teej, baby functions, craft fairs, Onam)",
} as const;

export const PARTICLES = {
  petals: "drifting rose petals",
  marigold: "drifting marigold petals",
  snow: "snowfall",
  confetti: "metallic confetti",
  sparks: "rising golden embers",
  hearts: "soft heart-shaped lights",
  stars: "glints of light",
  leaves: "drifting leaves",
  bubbles: "soap bubbles",
  none: "only fine dust in the light",
} as const;

export const FRAMES = {
  cusp: "a cusped Mughal arch",
  arch: "a round arch",
  gothic: "a pointed arch",
  plate: "a plain rectangle",
  scallop: "soft rounded corners",
  deco: "stepped corners",
} as const;

export const FONTS = {
  regal: "inscriptional Roman capitals and a flowing script (weddings, palaces)",
  romance: "calligraphic script names with a light classical serif",
  heritage: "a warm high-contrast display serif (festivals, housewarming)",
  modern: "tall elegant hairline sans (minimal, engagement, fashion)",
  deco: "1920s theatre lettering (galas, New Year, anniversaries)",
  playful: "rounded friendly letters (children, birthdays, baby)",
  poster: "bold expanded grotesque (launches, parties, graduation)",
} as const;

export const MUSIC = {
  raag: "bansuri flute over tanpura and soft tabla",
  santoor: "rippling hammered strings, bright and devotional",
  shehnai: "shehnai and tabla at the mandap, the sound of a wedding",
  romance: "an acoustic guitar and sarangi love theme",
  haldi: "ukulele and dholak on a sunny morning, for haldi",
  mehendi: "women's dholak songs with harmonium, for mehendi",
  sangeet: "dhol over a dance beat, for sangeet and Diwali parties",
  baraat: "a brass band and dhol walking the groom in",
  shabad: "harmonium, rabab and tabla, quiet kirtan for Sikh days",
  choughada: "sanai and choughada drums of Maharashtra",
  dhol: "driving dhol with tumbi, for Lohri and folk nights",
  bhangra: "bhangra with a modern bass, for Baisakhi and wins",
  holi: "playful folk with dholak and a dance beat, for Holi",
  diwali: "santoor and bells over a warm modern beat, for Diwali",
  garba: "round and round garba with dholak and claps, for Navratri",
  rajasthani: "Mand melody with khartal, for Rajasthan, Teej and Gangaur",
  nagada: "great nagada drums and horns, for Dussehra",
  afro: "desi afro house with flute, light and breezy",
  lofi: "sitar over a slow lofi beat",
  ganpati: "dhol tasha procession, for Ganesh Chaturthi",
  aarti: "temple bells, harmonium and manjira, for pujas",
  krishna: "a bansuri by the river, for Janmashtami and bhajans",
  shiva: "damru, drone and a deep voice, for Shivratri",
  nadaswaram: "nadaswaram and thavil, for South Indian weddings and temples",
  veena: "veena and mridangam, for Ugadi and classical evenings",
  kerala: "chenda melam and folk song, for Onam and Pooram",
  kuthu: "Tamil street drums, for Pongal",
  dhak: "dhak and kansor, for Durga Puja",
  baul: "dotara and a wandering Bengali singer, for Poila Boishakh",
  bihu: "pepa, dhol and gogona, for Bihu",
  himal: "long horns, bowls and a mountain flute, for Losar and quiet days",
  tribal: "log drums and a choir of the north-east",
  qawwali: "harmonium, claps and tabla, for Eid and mehfils",
  oud: "plucked oud with a daf, night-time and graceful, for a nikah",
  sufi: "a slow prayer under the moon, for Ramzan, Eid and Milad",
  nowruz: "santur and daf in a Persian spring",
  birthday: "Happy Birthday To You with a small band",
  bells: "Jingle Bells",
  carol: "Silent Night, for Christmas and church",
  newyear: "Auld Lang Syne with a midnight beat",
  piano: "slow romantic piano",
  strings: "Pachelbel's Canon in strings, for an aisle",
  musicbox: "a gentle music box",
  lounge: "brushed jazz with electric piano and upright bass",
  pop: "bright claps and plucks, upbeat",
  party: "a modern dance floor",
  kids: "a toy band for small people",
  patriot: "a proud march with strings and drums, for national days",
  memorial: "very quiet piano and strings, for remembering",
  none: "no music at all",
} as const;


export const FORMATS = {
  "9:16": { w: 1080, h: 1920, label: "Story", use: "WhatsApp, Reels, Status" },
  "4:5": { w: 1080, h: 1350, label: "Portrait", use: "Instagram feed" },
  "1:1": { w: 1080, h: 1080, label: "Square", use: "Groups and posts" },
} as const;

export type World = keyof typeof WORLDS;
export type Opener = keyof typeof OPENERS;
export type Note = keyof typeof NOTES;
export type DateBy = keyof typeof DATES;
export type Show = keyof typeof SHOWS;
export type First = keyof typeof FIRSTS;
/** What the guest does between the names and the reply. */
export type Journey = { note: Note; date: DateBy; shows: Show; first: First };
export type Design = keyof typeof DESIGNS;
export type Particle = keyof typeof PARTICLES;
export type Frame = keyof typeof FRAMES;
export type FontSet = keyof typeof FONTS;
export type Music = keyof typeof MUSIC;
export type Format = keyof typeof FORMATS;

export type Palette = {
  /** Sky or backdrop, top to bottom. */
  sky: [string, string, string];
  /** Darkest structural colour: doors, frames, curtains. */
  deep: string;
  /** Metallic accent: rules, edges, lettering on dark worlds. */
  foil: string;
  /** Flowers, balloons and other bright accents. */
  bloom: [string, string, string];
  leaf: string;
  paper: string;
  paperInk: string;
  /** Lettering placed straight on the sky. */
  ink: string;
};

/** `photo` is a library photo id or a data-URL picture; left out, one is chosen from the name. */
export type CardEvent = { name: string; when: string; where: string; photo?: string };

/** The pictures a flight to the venue is made from, in the order guests pass through them. */
export const PLACE_KINDS = {
  above: { name: "From above or far away", hint: "A drone shot, a rooftop view, or the whole place from across the road" },
  front: { name: "The entrance", hint: "Standing back from the front, with some ground and sky in it" },
  inside: { name: "Inside", hint: "The hall, lawn or mandap, looking down its length" },
  detail: { name: "A detail", hint: "The stage, a doorway, lights or flowers" },
} as const;
export type PlaceKind = keyof typeof PLACE_KINDS;
/** `far` is the furthest point in the picture, which the camera heads for (0..1 from the top left). */
export type PlaceShot = { kind: PlaceKind; photo: string; far?: [number, number]; /** how near everything in it is: a small grey picture, near is light */ depth?: string };

/** A moment in 3D after the names. Guests turn it by scrolling. */
export const MOMENTS = {
  arches: { name: "Palace arches", line: "Walk through carved marble arches" },
  jaali: { name: "Lantern screens", line: "Stone screens part around hanging lanterns" },
  garlands: { name: "Marigold tunnel", line: "Fly through rings of turning marigolds" },
  popup: { name: "Pop-up chapel", line: "A paper chapel stands up out of the card" },
  ring: { name: "Ring box", line: "A velvet box opens and the ring rises" },
  silk: { name: "Silk flags", line: "Their pictures blow on silk by the sea" },
  crystals: { name: "Chandelier", line: "Rise past a turning crystal chandelier" },
  skylamps: { name: "Sky lanterns", line: "Glowing paper lanterns lift into the night" },
  deck: { name: "Flying cards", line: "A deck flies round and lands in a fan" },
  burst: { name: "Colour burst", line: "Powder and photographs burst towards them" },
  moon: { name: "The moon", line: "Circle a full moon until it is a crescent" },
  baubles: { name: "Glass baubles", line: "Pull back from baubles that mirror the room" },
  city: { name: "City flight", line: "Fly down a lit avenue to the fireworks" },
  bells: { name: "Temple bells", line: "Brass bells swing under a garland" },
  key: { name: "House key", line: "A brass key turns and the doors open" },
  mobile: { name: "Cot mobile", line: "Stars and hearts turn overhead" },
  cubes: { name: "Name cubes", line: "Wooden cubes tumble in to spell the name" },
  book: { name: "Photo album", line: "The pages of an album turn" },
  water: { name: "Floating candles", line: "Candles drift around a framed picture" },
  balloons: { name: "Balloons", line: "Shiny balloons float up past them" },
  vinyl: { name: "Record", line: "A record slides from its sleeve and spins" },
  heart: { name: "Petal heart", line: "Loose petals gather into a heart" },
  frames: { name: "Light tunnel", line: "Race through a tunnel of light" },
  caps: { name: "Caps in the air", line: "Graduation caps are thrown up" },
  kites: { name: "Sky of kites", line: "Soar among paper kites on their strings" },
  pots: { name: "Hanging pots", line: "Clay pots swing on ropes, and one brims with butter" },
  carpet: { name: "Floating flowers", line: "Rings of petals lift into a flower carpet" },
  sticks: { name: "Dandiya ring", line: "Painted sticks whirl, cross and meet" },
  drums: { name: "Dhol", line: "A big drum swings round and shakes with every beat" },
  coins: { name: "Gold coins", line: "Gold coins rain around a brass kalash" },
  bangles: { name: "Bangle tunnel", line: "Look down a tunnel of coloured glass bangles" },
  parasols: { name: "Parasols", line: "Silk parasols open one above another" },
  lamptower: { name: "Lamp tower", line: "Climb a brass lamp as every wick is lit" },
  wheel: { name: "Chariot wheel", line: "A painted chariot wheel turns above them" },
  leaves: { name: "Palm-leaf book", line: "Old palm leaves fan open on a cord" },
  starlamps: { name: "Paper stars", line: "Paper star lanterns glow along a street" },
  planes: { name: "Paper planes", line: "Paper planes loop through the clouds" },
  pennants: { name: "Prayer flags", line: "Strings of flags flutter between mountains" },
  thread: { name: "Sacred thread", line: "Bright threads wind themselves into a rakhi" },
  lotus: { name: "Lotus pond", line: "Lotuses open as they pass over the water" },
  none: { name: "No 3D moment", line: "Leave it out" },
} as const;
export type Moment = keyof typeof MOMENTS;

/** A song on YouTube: its id, its name, the film or artist, the second its main line begins, and that someone chose it to open the card. */
export type Tube = { id: string; title: string; from: string; at?: number; opens?: boolean };
export type Card = {
  v: 1;
  template?: string;
  occasion: string;
  format: Format;
  world: World;
  opener: Opener;
  design: Design;
  particle: Particle;
  frame: Frame;
  font: FontSet;
  music: Music;
  journey: Journey;
  moment: Moment;
  /** Which of the suitable library pictures this card draws. Unset, the first of each. */
  seed?: number;
  palette: Palette;
  text: {
    kicker: string;
    title: string;
    subtitle: string;
    message: string;
    date: string;
    time: string;
    venue: string;
    address: string;
    signoff: string;
    monogram: string;
  };
  events: CardEvent[];
  /** Is this an invitation (collects replies) or a greeting (collects nothing)? */
  rsvp: boolean;
  /** The maker's own pictures: data-URL JPEGs, resized in the browser. Empty means the library fills in. */
  photos: string[];
  /** Photographs of the venue that guests are flown through. Empty when there are none. */
  place: PlaceShot[];
  /** The opening view, if not the scene's own: a library photo id or a data-URL picture. */
  backdrop?: string;
  /** Data-URL narration, and the maker's own song in place of the built-in music. */
  voice?: string;
  song?: string;
  /** Seconds into `song` where its main line begins, which lands as the names appear. */
  songAt?: number;
  songName?: string;
  /** A film song the maker picked for the card to open with, in YouTube's own player. */
  tube?: Tube;
};

export type TextKey = keyof Card["text"];

export const TEXT_LIMITS: Record<TextKey, number> = {
  kicker: 60,
  title: 60,
  subtitle: 110,
  message: 240,
  date: 40,
  time: 40,
  venue: 60,
  address: 120,
  signoff: 80,
  monogram: 5,
};

/* ---------- colour helpers shared with the engine ---------- */

export type RGB = [number, number, number];

export function rgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function toHex([r, g, b]: RGB): string {
  return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
export function mix(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return toHex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]);
}
export function alpha(hex: string, a: number): string {
  const [r, g, b] = rgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Push `ink` toward black or white until it reads against `ground`. */
export function readable(ink: string, ground: string, min = 4.5): string {
  if (contrast(ink, ground) >= min) return ink;
  const pole = contrast("#ffffff", ground) > contrast("#120a10", ground) ? "#ffffff" : "#120a10";
  for (let t = 0.2; t <= 1; t += 0.1) {
    const c = mix(ink, pole, t);
    if (contrast(c, ground) >= min) return c;
  }
  return pole;
}

/* ---------- validation: nothing from a model or a client is trusted ---------- */

type Loose = Record<string, unknown>;
const obj = (v: unknown): Loose => (v && typeof v === "object" && !Array.isArray(v) ? (v as Loose) : {});

function str(v: unknown, max: number, fallback = ""): string {
  if (typeof v !== "string") return fallback;
  const s = v.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").replace(/[ \t]+/g, " ").trim();
  const chars = Array.from(s);
  if (chars.length <= max) return s;
  const cut = chars.slice(0, max).join("");
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim();
}
function pick<T extends string>(v: unknown, set: Record<T, unknown>, fallback: T): T {
  return typeof v === "string" && Object.prototype.hasOwnProperty.call(set, v) ? (v as T) : fallback;
}
function hex(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const s = v.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) return "#" + [...s.slice(1)].map((c) => c + c).join("");
  return fallback;
}
function triple(v: unknown, fallback: [string, string, string]): [string, string, string] {
  const a = Array.isArray(v) ? v : [];
  return [hex(a[0], fallback[0]), hex(a[1], fallback[1]), hex(a[2], fallback[2])];
}
export const MAX_PHOTOS = 6;

const MAX_MEDIA = 1_600_000;
/** A file kept on the server beside its card, e.g. /api/cards/abcdefghij/media/i0123… (i for pictures, a for sound). */
export function mediaRef(v: unknown): { card: string; file: string } | null {
  const m = typeof v === "string" ? v.match(/^\/api\/cards\/([a-z0-9]{10})\/media\/([ia][0-9a-f]{32})$/) : null;
  return m && { card: m[1], file: m[2] };
}
function media(v: unknown, kind: "image" | "audio"): string | undefined {
  if (mediaRef(v)?.file[0] === kind[0]) return v as string;
  if (typeof v !== "string" || v.length > MAX_MEDIA) return undefined;
  const ok =
    kind === "image"
      ? /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/
      : /^data:audio\/(mpeg|mp3|wav|mp4|ogg|webm|aac);base64,[A-Za-z0-9+/=]+$/;
  return ok.test(v) ? v : undefined;
}

const picture = (v: unknown) => (isPhoto(v) ? v : media(v, "image"));

export function sanitizePalette(input: unknown, base: Palette): Palette {
  const p = obj(input);
  const sky = triple(p.sky, base.sky);
  const paper = hex(p.paper, base.paper);
  return {
    sky,
    deep: hex(p.deep, base.deep),
    foil: hex(p.foil, base.foil),
    bloom: triple(p.bloom, base.bloom),
    leaf: hex(p.leaf, base.leaf),
    paper,
    paperInk: readable(hex(p.paperInk, base.paperInk), paper, 6),
    ink: readable(hex(p.ink, base.ink), mix(sky[0], sky[1], 0.7), 4.5),
  };
}

/** One picture of each kind at most. `far` is kept only when it is a real point on the picture. */
function places(list: unknown[]): PlaceShot[] {
  const out = new Map<PlaceKind, PlaceShot>();
  for (const item of list) {
    const x = obj(item);
    const photo = picture(x.photo);
    if (!photo || typeof x.kind !== "string" || !Object.hasOwn(PLACE_KINDS, x.kind) || out.has(x.kind as PlaceKind)) continue;
    const far = Array.isArray(x.far) && x.far.length === 2 && x.far.every((n) => typeof n === "number" && n >= 0 && n <= 1) ? (x.far as [number, number]) : undefined;
    const depth = media(x.depth, "image");
    out.set(x.kind as PlaceKind, { kind: x.kind as PlaceKind, photo, ...(far && { far }), ...(depth && { depth }) });
  }
  return [...out.values()];
}

/** Only the shape YouTube gives its uploads gets through, so the player can't be pointed anywhere else. Cards once carried a song nobody had picked; those, without `opens`, stay quiet. */
function tube(v: unknown): Tube | undefined {
  const x = obj(v);
  if (x.opens !== true || typeof x.id !== "string" || !/^[\w-]{11}$/.test(x.id)) return undefined;
  const at = seconds(x.at, 3600);
  return { id: x.id, title: str(x.title, 80) || "Our song", from: str(x.from, 60), ...(at !== undefined && { at }), opens: true };
}

const seconds = (v: unknown, max: number) => (typeof v === "number" && v >= 0 && v <= max ? v : undefined);
export function sanitizeCard(input: unknown, base: Card): Card {
  const c = obj(input);
  const t = obj(c.text);
  const j = obj(c.journey);
  const text = {} as Card["text"];
  for (const key of Object.keys(TEXT_LIMITS) as TextKey[]) {
    text[key] = str(t[key], TEXT_LIMITS[key], base.text[key]);
  }
  if (!text.title) text.title = base.text.title;
  const events = Array.isArray(c.events)
    ? c.events
        .slice(0, 5)
        .map((e) => {
          const x = obj(e);
          const photo = picture(x.photo);
          return { name: str(x.name, 36), when: str(x.when, 48), where: str(x.where, 48), ...(photo && { photo }) };
        })
        .filter((e) => e.name)
    : base.events;
  const photos = Array.isArray(c.photos)
    ? c.photos.slice(0, MAX_PHOTOS).map((p) => media(p, "image")).filter((p): p is string => !!p)
    : base.photos;
  const song = "song" in c ? media(c.song, "audio") : base.song;
  return {
    v: 1,
    template: str(c.template, 40, base.template) || undefined,
    occasion: str(c.occasion, 40, base.occasion),
    format: pick(c.format, FORMATS, base.format),
    world: pick(c.world, WORLDS, base.world),
    opener: pick(c.opener, OPENERS, base.opener),
    design: pick(c.design, DESIGNS, base.design),
    particle: pick(c.particle, PARTICLES, base.particle),
    frame: pick(c.frame, FRAMES, base.frame),
    font: pick(c.font, FONTS, base.font),
    music: pick(c.music, MUSIC, base.music),
    journey: {
      note: pick(j.note, NOTES, base.journey.note), date: pick(j.date, DATES, base.journey.date),
      shows: pick(j.shows, SHOWS, base.journey.shows), first: pick(j.first, FIRSTS, base.journey.first),
    },
    moment: pick(c.moment, MOMENTS, base.moment),
    seed: typeof c.seed === "number" && Number.isFinite(c.seed) ? Math.abs(Math.trunc(c.seed)) % 2 ** 31 || undefined : base.seed,
    palette: sanitizePalette(c.palette, base.palette),
    text,
    events,
    rsvp: typeof c.rsvp === "boolean" ? c.rsvp : base.rsvp,
    photos,
    place: Array.isArray(c.place) ? places(c.place) : base.place,
    backdrop: "backdrop" in c ? picture(c.backdrop) : base.backdrop,
    voice: "voice" in c ? media(c.voice, "audio") : base.voice,
    song,
    songAt: song ? seconds("songAt" in c ? c.songAt : base.songAt, 60) : undefined,
    tube: song ? undefined : "tube" in c ? tube(c.tube) : base.tube,
    songName: (song && str(c.songName, 60, base.songName)) || undefined,
  };
}

/** The design without heavy media, for prompts. */
export function lightCard(card: Card): Card {
  const light = (v?: string) => (isPhoto(v) ? v : undefined);
  const events = card.events.map(({ photo, ...e }) => ({ ...e, ...(light(photo) && { photo }) }));
  return { ...card, events, photos: [], place: [], backdrop: light(card.backdrop), voice: undefined, song: undefined, songAt: undefined, songName: undefined };
}

/** "26 August 2027", "Aug 26, 2027" or ISO. Local midnight; null when it cannot be read. */
export function parseDate(text: string): Date | null {
  const s = text.replace(/(\d)(st|nd|rd|th)\b/gi, "$1").replace(/,/g, " ").trim();
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return new Date(+iso[1], +iso[2] - 1, +iso[3]);
  const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const m = s.toLowerCase().match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/);
  const year = s.match(/\b(20\d{2})\b/);
  const day = s.replace(/\b20\d{2}\b/, "").match(/\b(\d{1,2})\b/);
  if (!m || !day) return null;
  const month = months.indexOf(m[1]);
  const d = +day[1];
  if (d < 1 || d > 31) return null;
  if (year) return new Date(+year[1], month, d);
  const now = new Date();
  const guess = new Date(now.getFullYear(), month, d);
  if (guess.getTime() < now.getTime() - 864e5) guess.setFullYear(guess.getFullYear() + 1);
  return guess;
}

export function monogramOf(title: string): string {
  const parts = title.split(/\s+(?:&|and|weds|\+|और|و)\s+/i).map((s) => Array.from(s.trim())[0] ?? "");
  const join = parts.filter(Boolean).slice(0, 2).join("&");
  return (join || "N").toUpperCase();
}
/**
 * Read a whole card back from JSON, which drops empty fields. Anything missing stays
 * missing, so a card never picks up the base card's picture, voice or song. Cards saved
 * before there were designs all had gold lettering.
 */
export const restoreCard = (input: unknown, base: Card): Card => sanitizeCard({ design: "gilt", place: [], moment: "none", backdrop: undefined, voice: undefined, song: undefined, songAt: undefined, songName: undefined, tube: undefined, ...obj(input) }, base);
