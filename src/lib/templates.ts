import { monogramOf, type Moment, type Card, type CardEvent, type DateBy, type First, type Note, type Palette, type Show } from "./card";
import type { PhotoId } from "./photos";

export const GROUPS = ["Weddings", "Festivals", "Family", "Birthdays", "Work & parties"] as const;
export type Group = (typeof GROUPS)[number];

export type Template = {
  id: string;
  name: string;
  group: Group;
  /** Words the built-in designer and the search box match on. */
  tags: string;
  card: Card;
};

type Look = Pick<Card, "world" | "opener" | "design" | "particle" | "frame" | "font" | "music"> & { journey: [Note, DateBy, Show, First]; cover: PhotoId };
type Words = Partial<Card["text"]> & { title: string };

function pal(sky: [string, string, string], deep: string, foil: string, bloom: [string, string, string], leaf: string, paper: string, paperInk: string, ink: string): Palette {
  return { sky, deep, foil, bloom, leaf, paper, paperInk, ink };
}
function make(id: string, name: string, group: Group, occasion: string, tags: string, look: Look, palette: Palette, words: Words, events: CardEvent[] = [], rsvp = true): Template {
  const { journey: [note, date, shows, first], cover, ...rest } = look;
  const text: Card["text"] = {
    kicker: "", subtitle: "", message: "", date: "", time: "", venue: "", address: "", signoff: "", monogram: monogramOf(words.title), ...words,
  };
  return { id, name, group, tags, card: { v: 1, template: id, occasion, format: "9:16", ...rest, journey: { note, date, shows, first }, moment: OWN[id] ?? "none", seed: [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7), palette, text, events, rsvp, photos: [], place: [], backdrop: cover } };
}
/** Every template has a 3D moment of its own. */
const OWN: Record<string, Moment> = {
  "rang-mahal": "arches",
  "noor": "jaali",
  "kalyanam": "garlands",
  "vow-window": "popup",
  "rose-gate": "ring",
  "salt-air": "silk",
  "velvet-hour": "crystals",
  "deep-utsav": "skylamps",
  "diwali-soiree": "deck",
  "gulaal": "burst",
  "eid-moon": "moon",
  "snowed-in": "baubles",
  "midnight-mile": "city",
  "ganpati": "bells",
  "new-keys": "key",
  "little-cloud": "mobile",
  "hello-world": "cubes",
  "silver-thread": "book",
  "in-loving-memory": "water",
  "balloon-room": "balloons",
  "thirty-something": "vinyl",
  "heart-letter": "heart",
  "opening-night": "frames",
  "caps-off": "caps",
};
const ev = (name: string, when: string, where: string): CardEvent => ({ name, when, where });

/** Names, dates and places below are samples that show the layout. */
export const TEMPLATES: Template[] = [
  make("rang-mahal", "Rang Mahal", "Weddings", "Wedding", "wedding shaadi vivah hindu royal palace rajasthani marriage",
    { world: "palace", opener: "doors", design: "marble", particle: "petals", frame: "cusp", font: "regal", music: "raag", journey: ["lens", "petals", "windows", "note"], cover: "lakepalace" },
    pal(["#6d2a5b", "#e58a7c", "#ffdca8"], "#5a1232", "#e2b04a", ["#d4145a", "#ff7f50", "#ffd1dc"], "#3f7d4e", "#fff6e6", "#4a1426", "#fff4e2"),
    { kicker: "With the blessings of our elders", title: "Aanya & Kabir", subtitle: "invite you to celebrate their wedding", message: "Two families, one courtyard, and a promise made under the evening sky. Come and be part of it.", date: "12 February 2027", time: "Baraat from 5 in the evening", venue: "Samode Haveli", address: "Gangapole, Jaipur", signoff: "Awaiting your presence" },
    [ev("Mehendi", "10 Feb, 4 pm", "Poolside lawn"), ev("Sangeet", "11 Feb, 7 pm", "Durbar hall"), ev("Pheras", "12 Feb, 8 pm", "Main courtyard")]),

  make("noor", "Noor", "Weddings", "Nikah", "nikah nikaah walima valima muslim islamic wedding",
    { world: "mehfil", opener: "scroll", design: "window", particle: "stars", frame: "gothic", font: "romance", music: "oud", journey: ["lamps", "scratch", "reel", "note"], cover: "mosquelamp" },
    pal(["#071a2f", "#12405a", "#2f7f86"], "#0a2436", "#e9c46a", ["#1f8a83", "#f3e3c3", "#c95f7b"], "#2e7d6b", "#fbf6ea", "#12313f", "#fdf3da"),
    { kicker: "Bismillah ir-Rahman ir-Rahim", title: "Zoya & Rehan", subtitle: "request the honour of your presence at their nikah", message: "And We created you in pairs. Join us as we begin our life together with your prayers and good wishes.", date: "19 March 2027", time: "Nikah after Asr", venue: "Taj Lawns", address: "Banjara Hills, Hyderabad", signoff: "Remember us in your duas" },
    [ev("Mehndi", "17 March, 6 pm", "Family home"), ev("Nikah", "19 March, 5 pm", "Taj Lawns"), ev("Walima", "20 March, 8 pm", "The Orchid Hall")]),

  make("kalyanam", "Kalyanam", "Weddings", "Wedding", "wedding kalyanam telugu tamil kannada south indian temple mandap muhurtham marriage",
    { world: "mandap", opener: "bloom", design: "petals", particle: "marigold", frame: "arch", font: "heritage", music: "santoor", journey: ["hold", "lamps", "deck", "date"], cover: "mandaptent" },
    pal(["#f7b733", "#fcd98a", "#fff3cf"], "#7a1f1f", "#d99a1e", ["#ff8c00", "#ffc928", "#fff8e7"], "#2f7d32", "#fffaf0", "#5a1a12", "#5a1a12"),
    { kicker: "Sri Ganeshaya Namaha", title: "Meera & Arvind", subtitle: "cordially invite you to their Kalyanam", message: "Please come with your family and bless the couple as they tie the sacred knot.", date: "24 January 2027", time: "Muhurtham 9:12 am", venue: "Sri Krishna Kalyana Mantapam", address: "Mylapore, Chennai", signoff: "Your blessings are our gift" },
    [ev("Nichayathartham", "23 Jan, 6 pm", "Mantapam hall"), ev("Muhurtham", "24 Jan, 9:12 am", "Main mandap"), ev("Reception", "24 Jan, 7 pm", "Garden terrace")]),

  make("vow-window", "Vow Window", "Weddings", "Wedding", "christian church chapel wedding catholic marriage white",
    { world: "chapel", opener: "envelope", design: "press", particle: "petals", frame: "gothic", font: "romance", music: "strings", journey: ["words", "tear", "string", "shows"], cover: "church" },
    pal(["#e9e4ee", "#d8d2e4", "#c4bdd6"], "#4a4468", "#b08d57", ["#7aa5d8", "#c58fc9", "#f0a6a0"], "#7c9a7e", "#ffffff", "#3a3556", "#322d4d"),
    { kicker: "Together with their families", title: "Clara & Joel", subtitle: "joyfully invite you to share their wedding day", message: "Love is patient, love is kind. We would be so glad to have you beside us when we say our vows.", date: "8 May 2027", time: "Ceremony at 3 pm", venue: "St. Anne's Chapel", address: "Fontainhas, Panaji", signoff: "With love and gratitude" },
    [ev("Ceremony", "3 pm", "St. Anne's Chapel"), ev("High tea", "5 pm", "The cloister garden"), ev("Dinner & dancing", "7:30 pm", "Casa Britona")]),

  make("rose-gate", "Rose Gate", "Weddings", "Engagement", "engagement ring ceremony sagai roka proposal garden floral save the date",
    { world: "garden", opener: "ribbon", design: "print", particle: "petals", frame: "plate", font: "modern", music: "piano", journey: ["develop", "petals", "string", "date"], cover: "pinkroses" },
    pal(["#cfe6ea", "#e9f3ea", "#fdf3e4"], "#2f5d50", "#b98a4a", ["#e66a86", "#f7b7c0", "#fff1ec"], "#5b8f5e", "#fffdf8", "#27453c", "#1f3f36"),
    { kicker: "She said yes", title: "Isha & Dev", subtitle: "are getting engaged", message: "Rings, roses and a very long lunch. Come and raise a glass to what happens next.", date: "21 March 2027", time: "Noon onwards", venue: "The Glasshouse", address: "Lodhi Estate, New Delhi", signoff: "Come hungry, stay late" }),

  make("salt-air", "Salt Air", "Weddings", "Destination wedding", "destination beach wedding goa sea sunset save the date tropical honeymoon",
    { world: "coast", opener: "ripple", design: "sand", particle: "none", frame: "plate", font: "modern", music: "piano", journey: ["mist", "flaps", "reel", "date"], cover: "sunsetsea" },
    pal(["#274b78", "#ee8f79", "#ffd08a"], "#173a4f", "#f2c078", ["#ff6f61", "#ffd2a8", "#fff3e6"], "#2c8c7c", "#fffaf2", "#17384a", "#fff6e8"),
    { kicker: "Save the dates", title: "Tara & Neil", subtitle: "are getting married by the sea", message: "Three slow days, bare feet and one big promise. Bring linen, sunscreen and your dancing knees.", date: "4 December 2027", time: "Sunset ceremony", venue: "Cola Beach", address: "Canacona, South Goa", signoff: "See you on the sand" },
    [ev("Welcome dinner", "3 Dec, 8 pm", "Beach shack"), ev("Vows", "4 Dec, 5:30 pm", "The cove"), ev("Farewell brunch", "5 Dec, 11 am", "Palm grove")]),

  make("velvet-hour", "Velvet Hour", "Weddings", "Reception", "reception wedding dinner evening formal gala night",
    { world: "deco", opener: "curtain", design: "gilt", particle: "sparks", frame: "deco", font: "deco", music: "lounge", journey: ["words", "scratch", "windows", "date"], cover: "chandelier" },
    pal(["#1a0d1f", "#3a1530", "#57203c"], "#2a0f26", "#e8b96a", ["#c2274f", "#f0d9b8", "#8d2f5b"], "#5a7d62", "#fbf1df", "#3b1430", "#fdeccf"),
    { kicker: "Dinner, music, dancing", title: "Naina & Vikram", subtitle: "invite you to their wedding reception", message: "The vows are done and the band is booked. Join us for an evening that runs well past midnight.", date: "27 November 2027", time: "7:30 pm till late", venue: "The Imperial Ballroom", address: "Janpath, New Delhi", signoff: "Dress to be photographed" }),

  make("deep-utsav", "Deep Utsav", "Festivals", "Diwali", "diwali deepavali deepawali lakshmi puja lights diya festival",
    { world: "diya", opener: "flame", design: "flames", particle: "sparks", frame: "cusp", font: "heritage", music: "santoor", journey: ["unfold", "scratch", "reel", "note"], cover: "diyarangoli" },
    pal(["#1b0b33", "#4a1450", "#8a2b4f"], "#240a36", "#f6b73c", ["#ff8f1f", "#ffd23f", "#e0457b"], "#2f8f5b", "#fff5df", "#4a1238", "#fff0cf"),
    { kicker: "Shubh Deepavali", title: "Happy Diwali", subtitle: "from our home to yours", message: "May every lamp you light this year bring a little more warmth, luck and laughter through your door.", signoff: "With love, the Mehtas", monogram: "ॐ" }, [], false),

  make("diwali-soiree", "Taash Night", "Festivals", "Diwali party", "diwali party card night taash invitation festival",
    { world: "diya", opener: "sparkler", design: "court", particle: "sparks", frame: "deco", font: "regal", music: "dhol", journey: ["hold", "cards", "deck", "note"], cover: "diyathali" },
    pal(["#04211f", "#0b4a45", "#12756a"], "#052b2a", "#f3c25b", ["#ff9f1c", "#ffe066", "#f25f5c"], "#38a169", "#fdf6e3", "#0b3d39", "#fff3d4"),
    { kicker: "You're dealt in", title: "Diwali Card Night", subtitle: "taash, chaat and a few good sparklers", message: "Bring your lucky coin and your best festive wear. We'll handle the food, the music and the bad jokes.", date: "28 October 2027", time: "8 pm onwards", venue: "The Kapoors", address: "14 Palm Avenue, Bandra West", signoff: "Winner hosts next year", monogram: "♠" }),

  make("gulaal", "Gulaal", "Festivals", "Holi", "holi colour color gulal spring festival rang",
    { world: "holi", opener: "powder", design: "powder", particle: "none", frame: "scallop", font: "poster", music: "dhol", journey: ["develop", "balloons", "string", "date"], cover: "umbrellas" },
    pal(["#fff8ee", "#fff2e0", "#ffe9d6"], "#7b1fa2", "#ff9f1c", ["#ff2e7e", "#00b8d9", "#ffc400"], "#36b37e", "#ffffff", "#3d1050", "#4a1163"),
    { kicker: "Bura na mano", title: "Holi Hai!", subtitle: "wear white, leave rainbow", message: "Colour, thandai, a hose pipe and zero dry clothes. Come ready to be ambushed.", date: "22 March 2027", time: "10 am sharp", venue: "Rooftop, Block C", address: "Indiranagar, Bengaluru", signoff: "Old clothes only", monogram: "H" }),

  make("eid-moon", "Chaand Raat", "Festivals", "Eid", "eid mubarak ramadan ramzan iftar moon festival islamic",
    { world: "mehfil", opener: "clouds", design: "still", particle: "stars", frame: "cusp", font: "regal", music: "oud", journey: ["lamps", "scratch", "windows", "note"], cover: "crescent" },
    pal(["#150f3a", "#3a2a78", "#8d5aa8"], "#1e1446", "#f0c987", ["#8f6bd1", "#f5d6e6", "#e08fb0"], "#4f8f7f", "#fcf7ff", "#2a1c5a", "#fff2dc"),
    { kicker: "The moon has been sighted", title: "Eid Mubarak", subtitle: "peace, plenty and good company", message: "May your home be full, your table be generous and your prayers be answered this Eid.", signoff: "Warm wishes from our family", monogram: "☾" }, [], false),

  make("snowed-in", "Snowed In", "Festivals", "Christmas", "christmas xmas winter holiday santa december snow",
    { world: "snow", opener: "mist", design: "frost", particle: "snow", frame: "plate", font: "heritage", music: "bells", journey: ["lens", "tear", "string", "note"], cover: "goldbauble" },
    pal(["#081c33", "#1b4a63", "#8fc0cf"], "#0f2f2a", "#f1c15d", ["#d7263d", "#ffe3a3", "#5ff0c0"], "#1f6b4f", "#fdfaf3", "#153b33", "#f7fbff"),
    { kicker: "Season's greetings", title: "Merry Christmas", subtitle: "and a slow, cosy end to the year", message: "Here's to wool socks, burnt cookies and the people who feel like home. Wishing you all three.", signoff: "Love from the D'Souzas", monogram: "✦" }, [], false),

  make("midnight-mile", "Midnight Mile", "Festivals", "New Year", "new year eve nye party countdown fireworks 2027 celebration",
    { world: "skyline", opener: "spotlight", design: "marquee", particle: "confetti", frame: "deco", font: "deco", music: "lounge", journey: ["words", "rocket", "reel", "date"], cover: "cityfireworks" },
    pal(["#070b24", "#1f1f5c", "#7a3f8f"], "#0b0d2b", "#ffd27a", ["#ff5d8f", "#5de0e6", "#ffe066"], "#3bb58f", "#fff9ec", "#1d1a4d", "#fff4d6"),
    { kicker: "Ten, nine, eight", title: "Hello, 2027", subtitle: "a rooftop New Year's Eve", message: "One last night, one good view. Come and watch the year turn over with us.", date: "31 December 2026", time: "9 pm to sunrise", venue: "Sky Terrace", address: "Lower Parel, Mumbai", signoff: "Bring your resolutions", monogram: "27" }),

  make("ganpati", "Bappa", "Festivals", "Ganesh Chaturthi", "ganesh chaturthi ganpati puja pooja navratri durga onam pongal festival satyanarayan",
    { world: "mandap", opener: "curtain", design: "petals", particle: "marigold", frame: "cusp", font: "heritage", music: "raag", journey: ["hold", "lamps", "windows", "note"], cover: "ganesh" },
    pal(["#e2574c", "#f79a5b", "#ffe0a8"], "#6b1220", "#ffc65a", ["#ff7a1a", "#ffd447", "#fff3e0"], "#2e8b57", "#fff8ea", "#5c1420", "#4a0f18"),
    { kicker: "Ganpati Bappa Morya", title: "Bappa Comes Home", subtitle: "join us for aarti and modak", message: "Come for darshan, stay for prasad. Our door is open all day and the modaks are homemade.", date: "4 September 2027", time: "Aarti at 11 am and 7 pm", venue: "The Joshi residence", address: "Prabhat Road, Pune", signoff: "Morya!", monogram: "श्री" }),

  make("new-keys", "New Keys", "Family", "Housewarming", "housewarming griha pravesh gruhapravesha new home house warming puja",
    { world: "mandap", opener: "doors", design: "brass", particle: "marigold", frame: "arch", font: "heritage", music: "santoor", journey: ["unfold", "tear", "deck", "date"], cover: "pookalam" },
    pal(["#bfe3d6", "#e4f2df", "#fff7dc"], "#1f5a4c", "#cf9a35", ["#ff9a3d", "#ffd35c", "#fffaf0"], "#3b8f55", "#fffdf4", "#17443a", "#154238"),
    { kicker: "Griha Pravesh", title: "Our New Home", subtitle: "come and warm it with us", message: "The boxes are (mostly) unpacked. Join us for the puja, a home-cooked lunch and the grand tour.", date: "14 April 2027", time: "Puja 9 am, lunch 12:30 pm", venue: "Flat 804, Lakeview", address: "Powai, Mumbai", signoff: "The Iyers", monogram: "⌂" }),

  make("little-cloud", "Little Cloud", "Family", "Baby shower", "baby shower godh bharai seemantham pregnancy mum mom to be",
    { world: "clouds", opener: "clouds", design: "blocks", particle: "stars", frame: "scallop", font: "playful", music: "musicbox", journey: ["develop", "balloons", "string", "note"], cover: "teddy" },
    pal(["#a9d4f5", "#d9e8fb", "#ffe3ec"], "#5b7fb8", "#f3b95f", ["#ff9eb5", "#9ad0f5", "#fff0b8"], "#8fd0b0", "#ffffff", "#3d4f7a", "#34466f"),
    { kicker: "A little someone is on the way", title: "Baby Shower for Riya", subtitle: "games, cake and tiny socks", message: "Help us shower Riya with love, advice and an unreasonable number of teddy bears.", date: "16 May 2027", time: "11 am", venue: "The Verandah Café", address: "Jubilee Hills, Hyderabad", signoff: "Can't wait to see you", monogram: "♥" }),

  make("hello-world", "Hello World", "Family", "Naming ceremony", "naming ceremony namkaran naamkaran cradle aqeeqah christening baby announcement newborn birth",
    { world: "clouds", opener: "ribbon", design: "stitch", particle: "hearts", frame: "arch", font: "romance", music: "musicbox", journey: ["words", "petals", "reel", "date"], cover: "teddywhite" },
    pal(["#f8c9b8", "#fde3d3", "#fff6e2"], "#a85a4a", "#d69a4c", ["#f28c8c", "#f9c784", "#ffe6dc"], "#8fb996", "#fffdf8", "#6b362c", "#6b362c"),
    { kicker: "Ten fingers, ten toes", title: "Welcome, Vihaan", subtitle: "join us for his naming ceremony", message: "He sleeps a little, smiles a lot, and would very much like to meet you.", date: "6 June 2027", time: "10:30 am", venue: "At home", address: "Koregaon Park, Pune", signoff: "Shreya, Aman and Vihaan", monogram: "V" }),

  make("silver-thread", "Silver Thread", "Family", "Anniversary", "anniversary silver golden jubilee 25 50 years married couple parents",
    { world: "garden", opener: "envelope", design: "magazine", particle: "petals", frame: "arch", font: "regal", music: "strings", journey: ["develop", "scratch", "windows", "note"], cover: "whiteroses" },
    pal(["#8fa6b8", "#c9d6dc", "#f4efe6"], "#2d3f50", "#8f9fae", ["#b23a48", "#e8c4c4", "#ffffff"], "#5f7f6b", "#fcfbf8", "#26364a", "#1f2f42"),
    { kicker: "Twenty-five years", title: "Sunita & Raj", subtitle: "and still sharing one umbrella", message: "Thank you for walking beside us. Please join our silver anniversary dinner and tell the old stories.", date: "9 October 2027", time: "7 pm", venue: "The Courtyard", address: "Sector 17, Chandigarh", signoff: "Hosted by the children", monogram: "25" }),

  make("in-loving-memory", "Still Water", "Family", "Memorial", "memorial prayer meet condolence remembrance funeral shraddhanjali tribute loving memory",
    { world: "coast", opener: "ripple", design: "still", particle: "none", frame: "plate", font: "modern", music: "piano", journey: ["words", "lamps", "full", "note"], cover: "stilllake" },
    pal(["#33475b", "#7f95a3", "#d9d3c7"], "#1f2e3a", "#cdbb97", ["#f4f1ea", "#d8dcd6", "#c7b9a4"], "#4f6b62", "#faf8f3", "#25343f", "#ffffff"),
    { kicker: "In loving memory", title: "Harish Menon", subtitle: "1948 to 2026", message: "He taught us patience, puns and how to make proper filter coffee. Join us in remembering him.", date: "17 January 2027", time: "4 pm to 6 pm", venue: "Community Hall", address: "Panampilly Nagar, Kochi", signoff: "With gratitude, the family", monogram: "H" }),

  make("balloon-room", "Balloon Room", "Birthdays", "Birthday", "birthday kids child first bday party cake turning one",
    { world: "party", opener: "balloons", design: "balloons", particle: "confetti", frame: "scallop", font: "playful", music: "pop", journey: ["lens", "ticket", "reel", "note"], cover: "cake" },
    pal(["#ffb703", "#ffd166", "#fff1c1"], "#e85d04", "#ffffff", ["#ef476f", "#118ab2", "#06d6a0"], "#7b4bd1", "#ffffff", "#3a2350", "#4a1f4f"),
    { kicker: "Guess who's turning five", title: "Myra's Big Day", subtitle: "cake, capes and a bouncy castle", message: "Superhero outfits strongly encouraged. Parents may be asked to join the dance-off.", date: "20 February 2027", time: "4 pm to 7 pm", venue: "Jumping Jacks", address: "HSR Layout, Bengaluru", signoff: "See you there!", monogram: "5" }),

  make("thirty-something", "Thirty Something", "Birthdays", "Birthday", "birthday adult 30 40 50 milestone dinner party cocktail",
    { world: "skyline", opener: "shutter", design: "neon", particle: "bubbles", frame: "plate", font: "poster", music: "lounge", journey: ["mist", "cards", "deck", "date"], cover: "champagne" },
    pal(["#0c1b2e", "#134e5e", "#e07a5f"], "#0a1a2a", "#ffcf99", ["#ff7b54", "#ffd56b", "#7bdff2"], "#5ec2a3", "#fff8f0", "#14304a", "#fff1e0"),
    { kicker: "Older, louder", title: "Arjun Turns 30", subtitle: "drinks on him, for once", message: "No speeches, no cake smashing, good music. Bring yourself and one embarrassing photo.", date: "3 July 2027", time: "8 pm", venue: "Bar Tesouro", address: "Colva, Goa", signoff: "Be there", monogram: "30" }),

  make("heart-letter", "Heart Letter", "Birthdays", "Love note", "valentine love romance proposal anniversary girlfriend boyfriend wife husband birthday wish",
    { world: "garden", opener: "mist", design: "letter", particle: "hearts", frame: "scallop", font: "romance", music: "piano", journey: ["unfold", "scratch", "deck", "note"], cover: "redroses" },
    pal(["#f7a8b8", "#fcd5ce", "#fff1e6"], "#9d174d", "#c9894a", ["#e11d48", "#fb7185", "#fff1f2"], "#6a9a78", "#fffafa", "#7a1238", "#7a1238"),
    { kicker: "For you", title: "My Favourite Person", subtitle: "still you, always you", message: "Thank you for the ordinary Tuesdays. They turned out to be the best part.", signoff: "Yours, always", monogram: "♥" }, [], false),

  make("opening-night", "Opening Night", "Work & parties", "Launch event", "launch corporate company business product opening inauguration conference gala office event store shop",
    { world: "deco", opener: "spotlight", design: "mask", particle: "sparks", frame: "deco", font: "poster", music: "pop", journey: ["hold", "flaps", "reel", "date"], cover: "stagelight" },
    pal(["#06120f", "#0d3b33", "#14665a"], "#071f1b", "#b8f2c9", ["#ff6b4a", "#b8f2c9", "#ffe08a"], "#2fbf8f", "#f4fff8", "#0a2f28", "#eafff3"),
    { kicker: "Doors open", title: "Studio Forma Opens", subtitle: "a first look at our new space", message: "Four years of sketches, one very good room. Join us for the unveiling, a short talk and long drinks.", date: "18 June 2027", time: "6:30 pm", venue: "Studio Forma", address: "Kala Ghoda, Mumbai", signoff: "Come and see", monogram: "SF" }),

  make("caps-off", "Caps Off", "Work & parties", "Graduation", "graduation convocation farewell college school reunion alumni retirement congratulations achievement",
    { world: "party", opener: "shutter", design: "news", particle: "confetti", frame: "plate", font: "poster", music: "pop", journey: ["unfold", "rocket", "string", "note"], cover: "gradlanterns" },
    pal(["#1d2a6b", "#3451c6", "#7fa6ff"], "#141d4d", "#ffd166", ["#ffd166", "#ff6b6b", "#ffffff"], "#2ec4b6", "#ffffff", "#17205a", "#ffffff"),
    { kicker: "Class of 2027", title: "She Did It!", subtitle: "Ananya graduates", message: "Six years, two theses and roughly nine hundred coffees later. Help us celebrate Dr. Ananya Rao.", date: "12 June 2027", time: "5 pm", venue: "Alumni Lawn", address: "IISc, Bengaluru", signoff: "Caps in the air at six", monogram: "27" }),
];

export const templateById = (id: string | null | undefined) => TEMPLATES.find((t) => t.id === id);
