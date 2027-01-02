/**
 * What every design and every occasion sounds like: a tune of our own, which
 * plays from the moment the card is opened, and the film songs people really
 * play on that day, as suggestions for makers who have a copy of their own.
 */
import type { Music } from "./card";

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

/** A song people play on the day. We only suggest it: the recording belongs to its label, so makers add their own copy. */
export type Song = { title: string; from: string };
const song = (title: string, from: string): Song => ({ title, from });
export const SONGS = {
  din: song("Din Shagna Da", "Phillauri"),
  london: song("London Thumakda", "Queen"),
  gallan: song("Gallan Goodiyaan", "Dil Dhadakne Do"),
  nachde: song("Nachde Ne Saare", "Baar Baar Dekho"),
  chashma: song("Kala Chashma", "Baar Baar Dekho"),
  ranjha: song("Ranjha", "Shershaah"),
  raataan: song("Raataan Lambiyan", "Shershaah"),
  kesariya: song("Kesariya", "Brahmāstra"),
  apna: song("Apna Bana Le", "Bhediya"),
  tumhiho: song("Tum Hi Ho", "Aashiqui 2"),
  dilruba: song("Dilruba Dilnasheen", "Rito Riba"),
  arz: song("Arz Kiya Hai", "Anuv Jain, Coke Studio Bharat"),
  sama: song("Samajavaragamana", "Ala Vaikunthapurramuloo"),
  navrai: song("Navrai Majhi", "English Vinglish"),
  zingaat: song("Zingaat", "Sairat"),
  genda: song("Genda Phool", "Delhi-6"),
  mehndi: song("Mehndi Laga Ke Rakhna", "Dilwale Dulhania Le Jayenge"),
  kabira: song("Kabira", "Yeh Jawaani Hai Deewani"),
  ilahi: song("Ilahi", "Yeh Jawaani Hai Deewani"),
  k3g: song("Kabhi Khushi Kabhie Gham", "Kabhi Khushi Kabhie Gham"),
  bole: song("Bole Chudiyan", "Kabhi Khushi Kabhie Gham"),
  balam: song("Balam Pichkari", "Yeh Jawaani Hai Deewani"),
  rang: song("Rang Barse", "Silsila"),
  lodi: song("Lodi", "Veer-Zaara"),
  aisa: song("Aisa Des Hai Mera", "Veer-Zaara"),
  udi: song("Udi Udi Jaye", "Raees"),
  vaathi: song("Vaathi Coming", "Master"),
  mutta: song("Mutta Kalakki", "Youth"),
  nahor: song("Nahor", "Zubeen Garg"),
  onam: song("Thiruvaavaniraavu", "Jacobinte Swargarajyam"),
  deva: song("Deva Shree Ganesha", "Agneepath"),
  govinda: song("Go Go Govinda", "OMG: Oh My God!"),
  dhaagon: song("Dhaagon Se Baandhaa", "Raksha Bandhan"),
  chogada: song("Chogada", "Loveyatri"),
  nagada: song("Nagada Sang Dhol", "Goliyon Ki Raasleela Ram-Leela"),
  dhaker: song("Dhaker Taley", "Poran Jai Jolia Re"),
  ghoomar: song("Ghoomar", "Padmaavat"),
  chhath: song("Pahile Pahil Chhathi Maiya", "Sharda Sinha"),
  namo: song("Namo Namo", "Kedarnath"),
  chalisa: song("Shree Hanuman Chalisa", "Hariharan"),
  ramsiya: song("Ram Siya Ram", "Adipurush"),
  onkar: song("Ik Onkar", "Rang De Basanti"),
  kunfaya: song("Kun Faya Kun", "Rockstar"),
  khwaja: song("Khwaja Mere Khwaja", "Jodhaa Akbar"),
  aajki: song("Aaj Ki Party", "Bajrangi Bhaijaan"),
  party: song("Abhi Toh Party Shuru Hui Hai", "Khoobsurat"),
  pathaan: song("Jhoome Jo Pathaan", "Pathaan"),
  bday: song("Happy B'day", "ABCD 2"),
  bum: song("Bum Bum Bole", "Taare Zameen Par"),
  maa: song("Maa", "Taare Zameen Par"),
  papa: song("Papa Meri Jaan", "Animal"),
  badal: song("Badal Pe Paon Hain", "Chak De! India"),
  patakha: song("Patakha Guddi", "Highway"),
  chakde: song("Chak De! India", "Chak De! India"),
  dosti: song("Yeh Dosti Hum Nahi Todenge", "Sholay"),
  ghar: song("Yeh Tera Ghar Yeh Mera Ghar", "Saath Saath"),
  salaam: song("Maa Tujhe Salaam", "A. R. Rahman, Vande Mataram"),
  mitti: song("Teri Mitti", "Kesari"),
} satisfies Record<string, Song>;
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

export type Sounds = { music: Music; songs: Song[] };
function read(line: Line): Sounds {
  const [music, ...songs] = line.split(" ");
  const list = songs.filter((s) => s !== "-").map((s) => SONGS[s as SongId]);
  return { music: music as Music, songs: list };
}
export const soundsOfDesign = (id: string): Sounds | undefined => (Object.hasOwn(DESIGN, id) ? read(DESIGN[id]) : undefined);
/** `first` is the template made for the occasion, which speaks for it unless the occasion has its own line. */
export const soundsOfOccasion = (id: string, first: string): Sounds => read(OCCASION[id] ?? DESIGN[first]);

