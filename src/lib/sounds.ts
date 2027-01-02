/**
 * What every design and every occasion sounds like: a tune of our own, which
 * plays from the moment the card is opened, and the film songs people really
 * play on that day. The songs belong to their labels, so only the address of
 * the label's own upload is kept and YouTube's player does the playing.
 */
import type { Music, Tube } from "./card";

/** Groups for the sound picker, in the order they are shown. */
export const TUNES: [string, Partial<Record<Music, string>>][] = [
  ["Weddings", { shehnai: "Shehnai", nadaswaram: "Nadaswaram", baraat: "Baraat band", sangeet: "Sangeet night", haldi: "Haldi morning", mehendi: "Mehendi dholak", romance: "Love theme", strings: "Canon in strings" }],
  ["North & west", { dhol: "Lohri dhol", bhangra: "Bhangra", holi: "Holi", diwali: "Diwali lamps", garba: "Garba", choughada: "Choughada", ganpati: "Dhol tasha", rajasthani: "Rajasthani folk", nagada: "Nagada drums" }],
  ["South & east", { veena: "Veena", kuthu: "Kuthu", kerala: "Chenda melam", dhak: "Dhak", baul: "Baul", bihu: "Bihu", himal: "Himalaya", tribal: "Log drums" }],
  ["Prayer", { aarti: "Aarti", krishna: "Krishna's flute", shiva: "Damru", shabad: "Shabad", qawwali: "Qawwali", sufi: "Sufi night", oud: "Oud", raag: "Flute & tabla", santoor: "Santoor", memorial: "Remembrance" }],
  ["Around the world", { birthday: "Happy Birthday", bells: "Jingle Bells", carol: "Silent Night", newyear: "Auld Lang Syne", nowruz: "Nowruz" }],
  ["Today's beats", { afro: "Desi afro house", lofi: "Lofi sitar", party: "Party floor", pop: "Upbeat pop", lounge: "Jazz lounge" }],
  ["Soft", { piano: "Piano", musicbox: "Music box", kids: "Little band", patriot: "Salute" }],
  ["Quiet", { none: "No music" }],
];
export const TUNE_NAMES = Object.assign({}, ...TUNES.map(([, t]) => t)) as Record<Music, string>;

/** `at` is the second the main line begins in this very upload, checked against timings of the same recording. */
const song = (id: string, name: string, from: string, at?: number): Tube => ({ id, title: name, from, ...(at !== undefined && { at }) });
/** Each one is the label's or the artist's own upload, and allows playing on other sites. */
export const SONGS = {
  din: song("0_jqfezGhjI", "Din Shagna Da", "Phillauri"),
  london: song("crrHSFnM3ic", "London Thumakda", "Queen", 47),
  gallan: song("T577v-kISIU", "Gallan Goodiyaan", "Dil Dhadakne Do", 55.2),
  nachde: song("JCXKE3WrwEo", "Nachde Ne Saare", "Baar Baar Dekho", 39.1),
  chashma: song("k4yXQkG2s1E", "Kala Chashma", "Baar Baar Dekho", 36.2),
  ranjha: song("V7LwfY5U5WI", "Ranjha", "Shershaah", 35.4),
  raataan: song("Dm6YRJHy64c", "Raataan Lambiyan", "Shershaah", 58.5),
  kesariya: song("BddP6PYo2gs", "Kesariya", "Brahmāstra", 49.4),
  apna: song("ElZfdU54Cp8", "Apna Bana Le", "Bhediya", 59.2),
  tumhiho: song("Umqb9KENgmk", "Tum Hi Ho", "Aashiqui 2", 48.2),
  dilruba: song("cw-Jnb6IIEA", "Dilruba Dilnasheen", "Rito Riba", 49.7),
  arz: song("-BJt4fCAtZE", "Arz Kiya Hai", "Anuv Jain, Coke Studio Bharat", 52.4),
  sama: song("OCg6BWlAXSw", "Samajavaragamana", "Ala Vaikunthapurramuloo", 71.6),
  navrai: song("hEHNef66HT0", "Navrai Majhi", "English Vinglish"),
  zingaat: song("2gcsgfzqN8k", "Zingaat", "Sairat", 58.7),
  genda: song("3ZXSnAHaBME", "Genda Phool", "Delhi-6", 21.4),
  mehndi: song("lnpedShlaDs", "Mehndi Laga Ke Rakhna", "Dilwale Dulhania Le Jayenge", 6.2),
  kabira: song("gmoucRvDfIk", "Kabira", "Yeh Jawaani Hai Deewani", 47.4),
  ilahi: song("fdubeMFwuGs", "Ilahi", "Yeh Jawaani Hai Deewani", 43.1),
  k3g: song("4ry8Yjs_Ogg", "Kabhi Khushi Kabhie Gham", "Kabhi Khushi Kabhie Gham", 4.6),
  bole: song("IBvg3WeqP1U", "Bole Chudiyan", "Kabhi Khushi Kabhie Gham", 41.6),
  balam: song("q8XvnGedq-U", "Balam Pichkari", "Yeh Jawaani Hai Deewani", 72.9),
  rang: song("ODUcEzD25nw", "Rang Barse", "Silsila", 61),
  lodi: song("BQE3BPCeuQU", "Lodi", "Veer-Zaara"),
  aisa: song("FK2d8GDac3A", "Aisa Des Hai Mera", "Veer-Zaara", 68.8),
  udi: song("RrLt2xv6jWw", "Udi Udi Jaye", "Raees", 19.7),
  vaathi: song("fRD_3vJagxk", "Vaathi Coming", "Master", 24.9),
  mutta: song("jZEA2mMwL1k", "Mutta Kalakki", "Youth", 34.5),
  nahor: song("KwzSN77dwQ4", "Nahor", "Zubeen Garg"),
  onam: song("9p_GThjFpn8", "Thiruvaavaniraavu", "Jacobinte Swargarajyam", 12),
  deva: song("XmS9GTQuAhs", "Deva Shree Ganesha", "Agneepath", 20.7),
  govinda: song("r3w98WHX_ow", "Go Go Govinda", "OMG: Oh My God!", 8.3),
  dhaagon: song("FQCxZrSHzJc", "Dhaagon Se Baandhaa", "Raksha Bandhan", 89.7),
  chogada: song("d4OGZZ0EsAI", "Chogada", "Loveyatri", 45.4),
  nagada: song("3X7x4Ye-tqo", "Nagada Sang Dhol", "Goliyon Ki Raasleela Ram-Leela", 31.1),
  dhaker: song("Xy5S9j4lTaE", "Dhaker Taley", "Poran Jai Jolia Re"),
  ghoomar: song("CU1tFtk_NFY", "Ghoomar", "Padmaavat"),
  chhath: song("9Ijd_PGkg8c", "Pahile Pahil Chhathi Maiya", "Sharda Sinha"),
  namo: song("dx4Teh-nv3A", "Namo Namo", "Kedarnath"),
  chalisa: song("AETFvQonfV8", "Shree Hanuman Chalisa", "Hariharan", 51),
  ramsiya: song("u_HxDGOv_gM", "Ram Siya Ram", "Adipurush", 45.3),
  onkar: song("-AHJUESLmgM", "Ik Onkar", "Rang De Basanti"),
  kunfaya: song("T94PHkuydcw", "Kun Faya Kun", "Rockstar", 87.3),
  khwaja: song("sMICi5p7d-E", "Khwaja Mere Khwaja", "Jodhaa Akbar", 103.7),
  aajki: song("x4UjdNUjwoQ", "Aaj Ki Party", "Bajrangi Bhaijaan"),
  party: song("WUaOxeRFrJ8", "Abhi Toh Party Shuru Hui Hai", "Khoobsurat", 53.7),
  pathaan: song("YxWlaYCA8MU", "Jhoome Jo Pathaan", "Pathaan", 73.4),
  bday: song("i2ceSzs2y4Q", "Happy B'day", "ABCD 2"),
  bum: song("051eI28XUnU", "Bum Bum Bole", "Taare Zameen Par"),
  maa: song("-PlticinWFg", "Maa", "Taare Zameen Par", 76.4),
  papa: song("dTZIa4BnpGE", "Papa Meri Jaan", "Animal", 53.3),
  badal: song("DmsOinqrPvQ", "Badal Pe Paon Hain", "Chak De! India", 51.7),
  patakha: song("8HDTS80dlr4", "Patakha Guddi", "Highway"),
  chakde: song("OQVU_cJdxxU", "Chak De! India", "Chak De! India", 54.1),
  dosti: song("T6Cie280Dq8", "Yeh Dosti Hum Nahi Todenge", "Sholay", 43),
  ghar: song("NySx6fmKipk", "Yeh Tera Ghar Yeh Mera Ghar", "Saath Saath"),
  salaam: song("jDn2bn7_YSM", "Maa Tujhe Salaam", "A. R. Rahman, Vande Mataram"),
  mitti: song("wF_B_aagLfI", "Teri Mitti", "Kesari", 86.1),
} satisfies Record<string, Tube>;
export type SongId = keyof typeof SONGS;

/** The tune, then the song the card comes with ("-" for none), then others worth offering. */
type Line = string;

/** By template. */
const DESIGN: Record<string, Line> = {
  "rang-mahal": "shehnai din london gallan kesariya kabira", noor: "oud raataan kunfaya kesariya tumhiho", kalyanam: "nadaswaram sama kesariya", "vow-window": "strings - kesariya raataan tumhiho",
  "rose-gate": "romance raataan kesariya arz dilruba", "salt-air": "afro kabira kesariya arz ilahi", "velvet-hour": "lounge gallan chashma nachde party", "shubho-bibaho": "shehnai - din kesariya raataan",
  "shubh-lagna": "choughada navrai zingaat", "anand-karaj": "shabad din onkar ranjha", walima: "oud apna raataan kunfaya", roka: "romance ranjha din raataan", haldi: "haldi genda london nachde", mehendi: "mehendi mehndi bole nachde",
  sangeet: "sangeet london gallan chashma nachde bole",
  "deep-utsav": "diwali k3g bole", "diwali-soiree": "sangeet gallan party chashma k3g", gulaal: "holi balam rang", "eid-moon": "qawwali aajki kunfaya khwaja", "snowed-in": "carol -", "midnight-mile": "newyear party pathaan chashma gallan",
  ganpati: "ganpati deva", "lohri-night": "dhol lodi gallan", patang: "afro udi", "pongal-o-pongal": "kuthu vaathi mutta", "bihu-rang": "bihu nahor", tiranga: "patriot mitti salaam chakde", basant: "raag -", mahadev: "shiva namo", losar: "himal -",
  nari: "lofi badal patakha", navroz: "nowruz -", "good-friday": "memorial -", "easter-light": "strings -", "gudi-padwa": "choughada - zingaat navrai", ugadi: "veena sama", "baisakhi-mela": "bhangra aisa lodi nachde", "vishu-kani": "veena - onam", noboborsho: "baul -",
  "ram-navami": "aarti ramsiya", mahavir: "santoor -", hanuman: "aarti chalisa ramsiya", "mothers-day": "piano maa", bakrid: "sufi khwaja kunfaya", "buddha-purnima": "himal -", muharram: "none -", "fathers-day": "romance papa", "rath-yatra": "krishna -",
  "guru-purnima": "raag -", "friendship-day": "pop dosti ilahi", teej: "rajasthani ghoomar", azaadi: "patriot salaam mitti chakde", milad: "sufi khwaja kunfaya", "raksha-bandhan": "santoor dhaagon", janmashtami: "krishna govinda", "teachers-day": "piano - bum",
  onam: "kerala onam", "thrissur-pooram": "kerala -", "garba-raat": "garba chogada nagada", "durga-puja": "dhak dhaker", bathukamma: "veena -", dussehra: "nagada ramsiya", "karwa-chauth": "romance bole", dhanteras: "santoor - k3g", "lakshmi-puja": "aarti - k3g",
  "bhai-dooj": "santoor dhaagon", chhath: "krishna chhath", gurpurab: "shabad onkar", "childrens-day": "kids bum", "cheti-chand": "dhol -", hornbill: "tribal -", "star-street": "bells -", iftar: "sufi kunfaya khwaja", valentine: "romance kesariya dilruba arz tumhiho apna",
  "new-keys": "santoor ghar", "little-cloud": "musicbox maa", "hello-world": "musicbox - maa", "silver-thread": "strings apna tumhiho kesariya", "in-loving-memory": "memorial -", "godh-bharai": "mehendi maa", annaprashan: "musicbox - bum", upanayanam: "nadaswaram -",
  katha: "aarti -", jagran: "aarti -", arangetram: "veena -", "balloon-room": "birthday bday gallan", "thirty-something": "party party chashma bday gallan", "first-birthday": "birthday bday bum", "pet-party": "kids bday", "heart-letter": "piano dilruba tumhiho arz kesariya",
  "opening-night": "party pathaan chakde", "caps-off": "pop badal ilahi", retirement: "lofi - kabira ilahi", farewell: "lofi ilahi kabira dosti", "shop-opening": "shehnai - deva", "sports-day": "pop chakde", reunion: "lofi dosti party", "match-night": "bhangra chakde pathaan",
  kitty: "lounge chashma gallan", "music-night": "qawwali kunfaya arz",
};

/** By occasion, for those that borrow another day's design and shouldn't borrow its song as well. */
const OCCASION: Record<string, Line> = {
  bhogi: "kuthu -", "guru-gobind-singh-jayanti": "shabad onkar", thaipusam: "nadaswaram -", "shab-e-barat": "sufi -", "ratha-saptami": "veena -", "holika-dahan": "holi rang balam", "palm-sunday": "strings -", "sajibu-cheiraoba": "raag -", navreh: "santoor -", gangaur: "rajasthani ghoomar",
  puthandu: "nadaswaram - vaathi", "pana-sankranti": "aarti -", "temple-festival": "nadaswaram -", "akshaya-tritiya": "santoor -", "basava-jayanti": "veena -", "raja-parba": "mehendi -", "vat-savitri": "mehendi -", "ashadhi-ekadashi": "aarti -", harela: "himal -", bonalu: "kuthu -",
  "nag-panchami": "shiva -", "varalakshmi-vratam": "veena -", "dahi-handi": "ganpati govinda", "hartalika-teej": "mehendi -", nuakhai: "tribal -", "vishwakarma-puja": "aarti -", "navaratri-golu": "veena -", "ayudha-puja": "nadaswaram -", "sharad-purnima": "raag -", "ahoi-ashtami": "santoor -",
  "kali-puja": "dhak -", "govardhan-puja": "krishna -", "gujarati-new-year": "garba - chogada", "ningol-chakkouba": "santoor -", "tulsi-vivah": "shehnai -", "dev-deepawali": "aarti -", "feast-of-st-francis-xavier": "strings -", "gita-jayanti": "krishna -",
  "national-youth-day": "patriot - chakde", "shivaji-jayanti": "choughada -", "ambedkar-jayanti": "patriot -", "maharashtra-day": "choughada zingaat", "yoga-day": "himal -", "hindi-diwas": "raag -", "daughters-day": "piano badal patakha", "gandhi-jayanti": "patriot -", "karnataka-rajyotsava": "veena -",
  "mens-day": "lofi - chakde", "constitution-day": "patriot salaam", "love-note": "piano dilruba tumhiho arz", "thank-you": "piano -", "get-well-soon": "lofi -", congratulations: "pop badal gallan",
  "rajasthani-wedding": "rajasthani din ghoomar london", "chooda-ceremony": "mehendi din mehndi", "cocktail-night": "party chashma party gallan", "cradle-ceremony": "musicbox maa", mundan: "musicbox - bum", "ear-piercing": "musicbox -", aqeeqah: "oud -", baptism: "strings -", "first-holy-communion": "carol -",
  "half-saree-function": "nadaswaram sama", shashtipoorthi: "nadaswaram - sama", "bhajan-sandhya": "krishna -", "bhagwat-katha": "krishna -", rudrabhishek: "shiva namo", "ayyappa-puja": "kerala -", "akhand-path": "shabad -", "quran-khwani": "none -", "dhoti-ceremony": "nadaswaram -", "bhoomi-puja": "aarti -",
  "annual-day": "pop bum badal", "freshers-party": "party party chashma", "bon-voyage": "lofi ilahi kabira", "house-party": "party party chashma gallan", "office-party": "lounge gallan party", picnic: "pop dosti ilahi",
};

export type Sounds = { music: Music; song?: Tube; songs: Tube[] };
function read(line: Line): Sounds {
  const [music, ...songs] = line.split(" ");
  const list = songs.filter((s) => s !== "-").map((s) => SONGS[s as SongId]);
  return { music: music as Music, ...(songs[0] !== "-" && { song: list[0] }), songs: list };
}
export const soundsOfDesign = (id: string): Sounds | undefined => (Object.hasOwn(DESIGN, id) ? read(DESIGN[id]) : undefined);
/** `first` is the template made for the occasion, which speaks for it unless the occasion has its own line. */
export const soundsOfOccasion = (id: string, first: string): Sounds => read(OCCASION[id] ?? DESIGN[first]);

/** The id inside any YouTube address, or null. */
export function tubeId(text: string): string | null {
  const s = text.trim();
  const m = s.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i);
  return m?.[1] ?? null;
}
