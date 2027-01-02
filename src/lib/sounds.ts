/**
 * What every design and every occasion sounds like: a tune of our own, which
 * plays from the moment the card is opened, and the film songs people really
 * play on that day, for makers who want one. The songs belong to their labels, so only the
 * address of the label's own upload is kept and YouTube's player does the playing.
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

/** `at` is the second the main line begins in this very upload, checked against timings of the same recording. Where nothing could confirm it, it is left out and the maker marks it. */
const song = (id: string, title: string, from: string, at?: number): Tube => ({ id, title, from, ...(at !== undefined && { at }) });
/** Each one is the label's own audio upload, which shows a still album cover instead of the film, and allows playing on other sites. */
export const SONGS = {
  din: song("pgNxFPD1nrk", "Din Shagna Da", "Phillauri"),
  london: song("crrHSFnM3ic", "London Thumakda", "Queen", 47),
  gallan: song("ET0CePwUgH0", "Gallan Goodiyaan", "Dil Dhadakne Do", 55.2),
  nachde: song("JCXKE3WrwEo", "Nachde Ne Saare", "Baar Baar Dekho", 39.1),
  chashma: song("CK5dtbG19mo", "Kala Chashma", "Baar Baar Dekho", 36.2),
  ranjha: song("Z53XfgW5ffk", "Ranjha", "Shershaah", 35.4),
  laung: song("36CsRoNqu80", "Laung Laachi", "Laung Laachi", 38.4),
  lehanga: song("sHMv8tnCUg8", "Lehanga", "Jass Manak", 37.8),
  sadi: song("HfaC9nWKrxw", "Sadi Gali", "Tanu Weds Manu"),
  sauda: song("LAFYAxZg0iQ", "Sauda Khara Khara", "Good Newwz", 80.8),
  morni: song("mDeToJRzm7o", "Morni Banke", "Badhaai Ho", 50.4),
  mauja: song("qYUVDThXXiw", "Mauja Hi Mauja", "Jab We Met", 55.3),
  mundian: song("c3P3lKFqYYM", "Mundian To Bach Ke", "Panjabi MC", 36.1),
  tunak: song("_T_MOxNGsks", "Tunak Tunak Tun", "Daler Mehndi", 29.6),
  vemaahi: song("CqS9O-6ok64", "Ve Maahi", "Kesari", 40.8),
  qismat: song("zqr0oqI_WPQ", "Qismat", "Ammy Virk", 57.5),
  lodi: song("IbZDkEe9vhE", "Lodi", "Veer-Zaara", 23.3),
  patakha: song("-VOl_ccNzqk", "Patakha Guddi", "Highway"),
  onkar: song("aJxOmMcFD6s", "Ik Onkar", "Rang De Basanti", 4.5),
  raataan: song("Dm6YRJHy64c", "Raataan Lambiyan", "Shershaah", 58.5),
  kesariya: song("NJAv_7lHUIU", "Kesariya", "Brahmāstra", 49.4),
  apna: song("YALvuUpY_b0", "Apna Bana Le", "Bhediya", 69.9),
  tumhiho: song("fsiPzT50ZiM", "Tum Hi Ho", "Aashiqui 2", 48.2),
  dilruba: song("cw-Jnb6IIEA", "Dilruba Dilnasheen", "Rito Riba", 49.7),
  arz: song("-BJt4fCAtZE", "Arz Kiya Hai", "Anuv Jain, Coke Studio Bharat", 52.4),
  kabira: song("gmoucRvDfIk", "Kabira", "Yeh Jawaani Hai Deewani", 47.4),
  ilahi: song("bc9AWFN2Dis", "Ilahi", "Yeh Jawaani Hai Deewani", 43.1),
  sama: song("peLhDdjKUWU", "Samajavaragamana", "Ala Vaikunthapurramuloo", 69.7),
  navrai: song("mFHEaP1cIAI", "Navrai Majhi", "English Vinglish", 37.3),
  zingaat: song("Yb9LGxf9Dtc", "Zingaat", "Sairat", 59),
  genda: song("3ZXSnAHaBME", "Genda Phool", "Delhi-6", 21.4),
  mehndi: song("JonKW2SjaG8", "Mehndi Laga Ke Rakhna", "Dilwale Dulhania Le Jayenge", 5.2),
  bole: song("W9mvcpH9uoY", "Bole Chudiyan", "Kabhi Khushi Kabhie Gham", 41),
  k3g: song("wI7LDzVRJ7o", "Kabhi Khushi Kabhie Gham", "Kabhi Khushi Kabhie Gham", 4.6),
  balam: song("d3nBjAuBmME", "Balam Pichkari", "Yeh Jawaani Hai Deewani", 72.9),
  rang: song("ODUcEzD25nw", "Rang Barse", "Silsila", 61),
  aisa: song("FK2d8GDac3A", "Aisa Des Hai Mera", "Veer-Zaara", 68.8),
  udi: song("RrLt2xv6jWw", "Udi Udi Jaye", "Raees", 19.7),
  vaathi: song("SZOt9Xf8kOg", "Vaathi Coming", "Master", 25),
  mutta: song("GTXwutzbayc", "Mutta Kalakki", "Youth", 34.5),
  bihu: song("tUcfy5D49IM", "Bohag Bihu", "Zubeen Garg"),
  onam: song("9p_GThjFpn8", "Thiruvaavaniraavu", "Jacobinte Swargarajyam", 12),
  deva: song("XmS9GTQuAhs", "Deva Shree Ganesha", "Agneepath", 20.7),
  govinda: song("mQA_X55_J9E", "Go Go Govinda", "OMG: Oh My God!", 7.6),
  dhaagon: song("qPpHJ2W0rq8", "Dhaagon Se Baandhaa", "Raksha Bandhan", 89.7),
  chogada: song("D9CARgUYDwA", "Chogada", "Loveyatri", 45.4),
  nagada: song("wTFGQVQCGN8", "Nagada Sang Dhol", "Goliyon Ki Raasleela Ram-Leela", 31.1),
  ghoomar: song("4eRdshiNGa4", "Ghoomar", "Padmaavat"),
  chhath: song("3lsi7vXrX4g", "Kelwa Ke Paat Par", "Sharda Sinha"),
  namo: song("BOnxCtKA1VE", "Namo Namo", "Kedarnath", 63.8),
  chalisa: song("8MGrTEUgBwY", "Shree Hanuman Chalisa", "Hariharan", 51),
  ramsiya: song("j_c4S1n710A", "Ram Siya Ram", "Adipurush", 45.3),
  kunfaya: song("_fmA1RoHbzA", "Kun Faya Kun", "Rockstar", 87.3),
  khwaja: song("sMICi5p7d-E", "Khwaja Mere Khwaja", "Jodhaa Akbar", 103.7),
  aajki: song("j_KdkxaTr3A", "Aaj Ki Party", "Bajrangi Bhaijaan"),
  party: song("XAJSWVvgR2M", "Abhi Toh Party Shuru Hui Hai", "Khoobsurat", 53.6),
  pathaan: song("AU9AdGIdWZs", "Jhoome Jo Pathaan", "Pathaan", 72.4),
  bday: song("Y9Xv9jCXTVQ", "Happy B'day", "ABCD 2", 25.3),
  bum: song("cEi25fmrzAM", "Bum Bum Bole", "Taare Zameen Par"),
  maa: song("c6cHxi2eLQ4", "Maa", "Taare Zameen Par", 76.4),
  papa: song("5ohe59CobMs", "Papa Meri Jaan", "Animal", 53.3),
  badal: song("XQUUcpimqCo", "Badal Pe Paon Hain", "Chak De! India", 51.7),
  chakde: song("OQVU_cJdxxU", "Chak De! India", "Chak De! India", 54.1),
  dosti: song("iDwzwyQO5I4", "Yeh Dosti Hum Nahi Todenge", "Sholay", 42.9),
  ghar: song("4sVui0ePdk0", "Yeh Tera Ghar Yeh Mera Ghar", "Saath Saath", 11.9),
  salaam: song("bkwZr4Tg4q8", "Maa Tujhe Salaam", "A. R. Rahman, Vande Mataram", 86.5),
  mitti: song("_Pb8KChWokA", "Teri Mitti", "Kesari", 90.9),
  badri: song("gESsuYNT4MA", "Badri Ki Dulhania", "Badrinath Ki Dulhania", 58.8),
  holike: song("9F0RaRef9Vk", "Holi Ke Din", "Sholay", 45.7),
  hori: song("piV_lmtAVjY", "Hori Khele Raghuveera", "Baghban"),
  jaijai: song("IDSMj9wM9Os", "Jai Jai Shivshankar", "War", 69.6),
  favor: song("dpVwePsXGPw", "Do Me A Favour, Let's Play Holi", "Waqt", 108.8),
  gaja: song("zPb3dnmHXBE", "Gajanana", "Bajirao Mastani", 25.3),
  mourya: song("541VpsPQDP0", "Mourya Re", "Don"),
  radha: song("F5GxBwmarlw", "Radha Kaise Na Jale", "Lagaan", 50.3),
  phoolon: song("wDaSiMnAO5U", "Phoolon Ka Taron Ka", "Hare Rama Hare Krishna", 23.8),
  chand: song("JkLwI5A8BzM", "Chand Chhupa Badal Mein", "Hum Dil De Chuke Sanam"),
  aewatan: song("W2sSrh2BChM", "Ae Watan", "Raazi", 67.3),
  lehrado: song("-jXG6AxM9JE", "Lehra Do", "83", 35),
  manja: song("85RUn6tql7k", "Manja", "Kai Po Che", 27.3),
  papakehte: song("5qHBT_bPr50", "Papa Kehte Hain", "Qayamat Se Qayamat Tak"),
  bolo: song("yb3TI5An9a8", "Bolo Har Har Har", "Shivaay"),
  yaar: song("Jkj8c3kvpBo", "Tera Yaar Hoon Main", "Sonu Ke Titu Ki Sweety", 58.4),
  diwali: song("EHFal8JZexY", "Aayee Hai Diwali", "Aamdani Atthanni Kharcha Rupaiya", 9.7),
  dholi: song("yKsuyBklTz0", "Dholi Taro Dhol Baaje", "Hum Dil De Chuke Sanam", 142.3),
  dholida: song("zquld__v0aQ", "Dholida", "Loveyatri", 16.6),
  shubh: song("PrOFXMUdNzY", "Shubhaarambh", "Kai Po Che", 27.9),
  bulawa: song("UA-4v5SQWfk", "Chalo Bulawa Aaya Hai", "Avtaar"),
  baar: song("jrFanIr0on8", "Baar Baar Din Ye Aaye", "Farz", 56.2),
} satisfies Record<string, Tube>;
export type SongId = keyof typeof SONGS;
/** Those sung in Punjabi, or mostly so. */
export const PUNJABI: ReadonlySet<string> = new Set<SongId>(["din", "london", "gallan", "nachde", "chashma", "ranjha", "lodi", "laung", "lehanga", "sadi", "morni", "sauda", "vemaahi", "mauja", "mundian", "tunak", "qismat", "patakha", "onkar"]);

/** The tune, then the song the card comes with ("-" for none), then others worth offering. */
type Line = string;

/** By template. */
const DESIGN: Record<string, Line> = {
  "rang-mahal": "shehnai london gallan sauda din lehanga kesariya kabira", noor: "oud raataan kunfaya kesariya tumhiho", kalyanam: "nadaswaram sama kesariya", "vow-window": "strings - kesariya raataan tumhiho",
  "rose-gate": "romance raataan kesariya arz dilruba", "salt-air": "afro kabira kesariya arz ilahi", "velvet-hour": "lounge chashma gallan nachde party mundian", "shubho-bibaho": "shehnai - din kesariya raataan",
  "shubh-lagna": "choughada navrai zingaat", "anand-karaj": "shabad laung lehanga vemaahi ranjha din onkar", walima: "oud apna raataan kunfaya", roka: "romance ranjha vemaahi qismat raataan din", haldi: "haldi genda london sadi nachde", mehendi: "mehendi mehndi laung bole nachde",
  sangeet: "sangeet london gallan morni sauda chashma nachde bole mauja",
  "deep-utsav": "diwali diwali k3g", "diwali-soiree": "sangeet diwali k3g gallan party", gulaal: "holi balam rang badri holike jaijai favor hori", "eid-moon": "qawwali aajki kunfaya khwaja", "snowed-in": "carol -", "midnight-mile": "newyear party mundian pathaan mauja chashma",
  ganpati: "ganpati deva gaja mourya", "lohri-night": "dhol lodi sadi tunak gallan mundian", patang: "afro manja udi", "pongal-o-pongal": "kuthu vaathi mutta", "bihu-rang": "bihu bihu", tiranga: "patriot mitti salaam aewatan lehrado chakde", basant: "raag -", mahadev: "shiva namo bolo", losar: "himal -",
  nari: "lofi badal patakha", navroz: "nowruz -", "good-friday": "memorial -", "easter-light": "strings -", "gudi-padwa": "choughada - zingaat navrai", ugadi: "veena sama", "baisakhi-mela": "bhangra tunak laung aisa nachde mundian lodi", "vishu-kani": "veena -", noboborsho: "baul -",
  "ram-navami": "aarti ramsiya", mahavir: "santoor -", hanuman: "aarti chalisa ramsiya", "mothers-day": "piano maa", bakrid: "sufi khwaja kunfaya", "buddha-purnima": "himal -", muharram: "none -", "fathers-day": "romance papa papakehte", "rath-yatra": "krishna -",
  "guru-purnima": "raag -", "friendship-day": "pop yaar dosti ilahi", teej: "rajasthani ghoomar", azaadi: "patriot salaam aewatan mitti lehrado chakde", milad: "sufi khwaja kunfaya", "raksha-bandhan": "santoor dhaagon phoolon", janmashtami: "krishna govinda radha", "teachers-day": "piano - bum",
  onam: "kerala onam", "thrissur-pooram": "kerala -", "garba-raat": "garba chogada nagada dholida dholi shubh", "durga-puja": "dhak bulawa", bathukamma: "veena -", dussehra: "nagada ramsiya", "karwa-chauth": "romance bole chand lehanga vemaahi", dhanteras: "santoor diwali k3g", "lakshmi-puja": "aarti diwali k3g",
  "bhai-dooj": "santoor dhaagon phoolon", chhath: "krishna chhath", gurpurab: "shabad onkar", "childrens-day": "kids bum", "cheti-chand": "dhol -", hornbill: "tribal -", "star-street": "bells -", iftar: "sufi kunfaya khwaja", valentine: "romance kesariya vemaahi dilruba arz tumhiho apna qismat",
  "new-keys": "santoor ghar", "little-cloud": "musicbox maa", "hello-world": "musicbox - maa", "silver-thread": "strings apna tumhiho kesariya", "in-loving-memory": "memorial -", "godh-bharai": "mehendi maa", annaprashan: "musicbox - bum", upanayanam: "nadaswaram -",
  katha: "aarti -", jagran: "aarti bulawa", arangetram: "veena -", "balloon-room": "birthday bday baar", "thirty-something": "party baar bday party", "first-birthday": "birthday baar bday", "pet-party": "kids baar bday", "heart-letter": "piano dilruba tumhiho vemaahi qismat arz kesariya",
  "opening-night": "party pathaan chakde", "caps-off": "pop papakehte badal ilahi", retirement: "lofi - kabira ilahi", farewell: "lofi papakehte yaar ilahi kabira dosti", "shop-opening": "shehnai shubh deva", "sports-day": "pop lehrado chakde", reunion: "lofi yaar dosti party", "match-night": "bhangra lehrado chakde",
  kitty: "lounge chashma gallan", "music-night": "qawwali kunfaya arz",
};

/** By occasion, for those that borrow another day's design and shouldn't borrow its song as well. */
const OCCASION: Record<string, Line> = {
  bhogi: "kuthu -", "guru-gobind-singh-jayanti": "shabad onkar", thaipusam: "nadaswaram -", "shab-e-barat": "sufi -", "ratha-saptami": "veena -", "holika-dahan": "holi rang holike balam hori badri", "palm-sunday": "strings -", "sajibu-cheiraoba": "raag -", navreh: "santoor -", gangaur: "rajasthani ghoomar",
  puthandu: "nadaswaram - vaathi", "pana-sankranti": "aarti -", "temple-festival": "nadaswaram -", "akshaya-tritiya": "santoor -", "basava-jayanti": "veena -", "raja-parba": "mehendi -", "vat-savitri": "mehendi -", "ashadhi-ekadashi": "aarti -", harela: "himal -", bonalu: "kuthu -",
  "nag-panchami": "shiva namo bolo", "varalakshmi-vratam": "veena -", "dahi-handi": "ganpati govinda radha", "hartalika-teej": "mehendi -", nuakhai: "tribal -", "vishwakarma-puja": "aarti -", "navaratri-golu": "veena -", "ayudha-puja": "nadaswaram -", "sharad-purnima": "raag -", "ahoi-ashtami": "santoor -",
  "kali-puja": "dhak -", "govardhan-puja": "krishna radha", "gujarati-new-year": "garba shubh chogada", "ningol-chakkouba": "santoor -", "tulsi-vivah": "shehnai -", "dev-deepawali": "aarti -", "feast-of-st-francis-xavier": "strings -", "gita-jayanti": "krishna -",
  "national-youth-day": "patriot - chakde", "shivaji-jayanti": "choughada -", "ambedkar-jayanti": "patriot -", "maharashtra-day": "choughada zingaat", "yoga-day": "himal -", "hindi-diwas": "raag -", "daughters-day": "piano badal patakha", "gandhi-jayanti": "patriot aewatan", "karnataka-rajyotsava": "veena -",
  "mens-day": "lofi - chakde", "constitution-day": "patriot salaam aewatan", "love-note": "piano dilruba tumhiho qismat vemaahi arz", "thank-you": "piano -", "get-well-soon": "lofi -", congratulations: "pop badal gallan",
  "rajasthani-wedding": "rajasthani din ghoomar london", "chooda-ceremony": "mehendi laung lehanga din mehndi", "cocktail-night": "party chashma mundian party morni gallan", "cradle-ceremony": "musicbox maa", mundan: "musicbox - bum", "ear-piercing": "musicbox -", aqeeqah: "oud -", baptism: "strings -", "first-holy-communion": "carol -",
  "half-saree-function": "nadaswaram sama", shashtipoorthi: "nadaswaram - sama", "bhajan-sandhya": "krishna -", "bhagwat-katha": "krishna -", rudrabhishek: "shiva namo bolo", "ayyappa-puja": "kerala -", "akhand-path": "shabad -", "quran-khwani": "none -", "dhoti-ceremony": "nadaswaram -", "bhoomi-puja": "aarti -",
  "annual-day": "pop bum badal", "freshers-party": "party party chashma", "bon-voyage": "lofi ilahi kabira", "house-party": "party mauja party chashma tunak gallan", "office-party": "lounge gallan party", picnic: "pop dosti ilahi",
};

export type Sounds = { music: Music; songs: Tube[] };
function read(line: Line): Sounds {
  const [music, ...songs] = line.split(" ");
  const list = songs.filter((s) => s !== "-").map((s): Tube => SONGS[s as SongId]);
  // those whose main line is known come first
  list.sort((a, b) => +(a.at === undefined) - +(b.at === undefined));
  return { music: music as Music, songs: list };
}
export const soundsOfDesign = (id: string): Sounds | undefined => (Object.hasOwn(DESIGN, id) ? read(DESIGN[id]) : undefined);
/** `first` is the template made for the occasion, which speaks for it unless the occasion has its own line. */
export const soundsOfOccasion = (id: string, first: string): Sounds => read(OCCASION[id] ?? DESIGN[first]);

