/** India's festivals and special days, in the order they fall in 2027. Names and places are samples. */
import { ev, make, pal, type Template } from "./template-kit";

export const FESTIVALS: Template[] = [
  make("lohri-night", "Alaav", "Festivals", "Lohri", "lohri bonfire punjabi harvest winter til gur rewri first lohri fire dhol",
    { world: "diya", opener: "embers", design: "truck", particle: "sparks", frame: "scallop", font: "poster", music: "dhol", moment: "drums", journey: ["develop", "lamps", "string", "date"], cover: "bonfire" },
    pal(["#1a0a12", "#5a1a1a", "#c4451c"], "#3a0f16", "#ffc233", ["#ff5a1f", "#ffd23f", "#e8175d"], "#2f9e6e", "#fff4dc", "#4a1410", "#ffeccb"),
    { kicker: "Sunder mundriye, ho!", title: "Lohri Night", subtitle: "one fire, many popcorn casualties", message: "Bring a shawl and a fistful of rewri for the fire. The dhol starts when the first log catches.", date: "13 January 2027", time: "7 pm, till the embers go", venue: "The Gill House", address: "Model Town, Ludhiana", signoff: "Gur, til and a warm corner for you", monogram: "L" }, [], true, { sign: "Happy Lohri" }),

  make("patang", "Patang", "Festivals", "Makar Sankranti", "makar sankranti uttarayan kite festival patang gujarat til laddoo undhiyu sky khichdi",
    { world: "clouds", opener: "kite", design: "papercut", particle: "none", frame: "plate", font: "playful", music: "pop", moment: "kites", journey: ["lens", "flaps", "deck", "note"], cover: "kite" },
    pal(["#2f86d6", "#8cc8f2", "#fff0cf"], "#12406e", "#ffb703", ["#e63946", "#ffb703", "#2a9d8f"], "#3a9d5d", "#fffaf0", "#12385e", "#ffffff"),
    { kicker: "Kai po che!", title: "Happy Uttarayan", subtitle: "til, gud and a very blue sky", message: "Terrace from sunrise, undhiyu by noon. Bring sunglasses and your loudest victory shout.", date: "15 January 2027", time: "7 am onwards", venue: "Terrace, Shanti Kunj", address: "Navrangpura, Ahmedabad", signoff: "Manjha is on us", monogram: "♦" }, [], true, { sign: "Happy Uttarayan" }),

  make("pongal-o-pongal", "Pongalo Pongal", "Festivals", "Pongal", "pongal thai pongal tamil harvest sun kolam sugarcane bhogi mattu pongal",
    { world: "mandap", opener: "bananaleaf", design: "rangoli", particle: "marigold", frame: "cusp", font: "heritage", music: "santoor", moment: "pots", journey: ["unfold", "petals", "windows", "note"], cover: "sunface" },
    pal(["#ff9d2e", "#ffc95c", "#fff0c4"], "#7a2506", "#f2b21c", ["#e4572e", "#ffc914", "#f7f0e0"], "#2e8b3d", "#fff8e6", "#5c1f08", "#4a1a06"),
    { kicker: "Thai pirandhal vazhi pirakkum", title: "Happy Pongal", subtitle: "may your pot always boil over", message: "For the sun, the soil and the hands that feed us. Wishing your home a sweet start and a full store.", date: "15 January 2027", signoff: "With love from our kitchen", monogram: "ௐ" }, [], false, { sign: "With love" }),

  make("bihu-rang", "Rongali", "Festivals", "Bihu", "bihu bohag rongali magh assam assamese new year gamosa pitha dance",
    { world: "mandap", opener: "drum", design: "stitch", particle: "petals", frame: "scallop", font: "playful", music: "dhol", moment: "garlands", journey: ["words", "petals", "string", "date"], cover: "marigoldsky" },
    pal(["#3f9bd8", "#a7d8f0", "#fff3dc"], "#8c1020", "#d9a441", ["#c8102e", "#ffb000", "#fff6ea"], "#2f8f3f", "#fffdf7", "#8c1020", "#ffffff"),
    { kicker: "Bohag Bihu", title: "Happy Bihu", subtitle: "pepa, dhol and a new year", message: "The kopou is in bloom and the dhol has started. Wishing you dance, pitha and a green year ahead.", date: "14 April 2027", signoff: "With love from Assam", monogram: "B" }, [], false, { sign: "With love" }),

  make("tiranga", "Tiranga", "Special days", "Republic Day", "republic day 26 january tricolour tiranga india national flag parade constitution",
    { world: "skyline", opener: "flag", design: "press", particle: "none", frame: "plate", font: "poster", music: "strings", moment: "planes", journey: ["hold", "flaps", "reel", "note"], cover: "tricolour" },
    pal(["#8fb6d9", "#dfe9f2", "#ffffff"], "#0b2e5c", "#d8a23a", ["#ff8a1f", "#ffffff", "#138a3c"], "#138a3c", "#fffdf8", "#0b2e5c", "#0b2e5c"),
    { kicker: "26 January", title: "Happy Republic Day", subtitle: "we, the people", message: "To everyone who wrote it, guards it and lives by it. Happy to share this country with you.", date: "26 January 2027", signoff: "Jai Hind", monogram: "✶" }, [], false, { sign: "Jai Hind" }),

  make("basant", "Basant", "Festivals", "Vasant Panchami", "vasant panchami basant saraswati puja yellow mustard spring books veena hatey khori bengal",
    { world: "garden", opener: "palmleaf", design: "petals", particle: "petals", frame: "arch", font: "romance", music: "santoor", moment: "leaves", journey: ["lamps", "petals", "deck", "note"], cover: "sunflowers" },
    pal(["#ffe38a", "#fff1b8", "#fffbe8"], "#6b4a00", "#d9a514", ["#ffc300", "#ffffff", "#ff9f1c"], "#5d8f2f", "#fffdf0", "#5a3d00", "#4f3700"),
    { kicker: "Ya kundendu tushara hara dhavala", title: "Saraswati Puja", subtitle: "for books, music and new beginnings", message: "Come in yellow. Keep your books by the veena, take the anjali, and stay for khichuri.", date: "11 February 2027", time: "Anjali at 9 am", venue: "Community Hall", address: "Salt Lake, Kolkata", signoff: "With folded hands", monogram: "ॐ" }, [], true, { sign: "With folded hands" }),

  make("mahadev", "Mahadev", "Festivals", "Maha Shivratri", "maha shivratri shiva shankar mahadev bholenath kailash night vigil temple bhang",
    { world: "snow", opener: "bell", design: "still", particle: "stars", frame: "gothic", font: "regal", music: "strings", moment: "lotus", journey: ["hold", "lamps", "full", "note"], cover: "himalaya" },
    pal(["#0c1f3f", "#2c5a8c", "#a9c6dd"], "#0a1830", "#d9dee6", ["#5b8bb5", "#e8eef4", "#8a6fb0"], "#4c7a63", "#f6f9fc", "#12284a", "#ffffff"),
    { kicker: "Om Namah Shivaya", title: "Maha Shivratri", subtitle: "a night to sit still", message: "May the night bring you quiet, and the morning bring you strength. Har Har Mahadev.", date: "6 March 2027", signoff: "With prayers", monogram: "ॐ" }, [], false, { sign: "With prayers" }),

  make("losar", "Losar", "Festivals", "Losar", "losar tibetan buddhist new year ladakh sikkim arunachal prayer flags losoong mountains",
    { world: "snow", opener: "scroll", design: "blockprint", particle: "snow", frame: "plate", font: "heritage", music: "bells", moment: "pennants", journey: ["mist", "tear", "reel", "date"], cover: "peaks" },
    pal(["#16264f", "#3a5a96", "#d8e2f0"], "#14306e", "#e0b04a", ["#1f5fb0", "#d8232a", "#f2b705"], "#1f8a4c", "#fff9ec", "#172d60", "#f4f6ff"),
    { kicker: "Tashi Delek", title: "Happy Losar", subtitle: "a clear sky and a warm stove", message: "May the wind carry every good wish you have tied to it. Happy New Year from our home to yours.", date: "7 February 2027", signoff: "Tashi Delek", monogram: "L" }, [], false, { sign: "Tashi Delek" }),

  make("nari", "Nari", "Special days", "Women's Day", "womens day women's day 8 march nari shakti her office team",
    { world: "garden", opener: "bangles", design: "magazine", particle: "petals", frame: "arch", font: "modern", music: "lounge", moment: "silk", journey: ["lens", "scratch", "windows", "note"], cover: "rosesbreath" },
    pal(["#5a1036", "#b8326a", "#ffd0dc"], "#3d0a26", "#e6b566", ["#d81e5b", "#ff9fb2", "#fff0f3"], "#4b8f6b", "#fff7f6", "#4a0d2e", "#fff2ee"),
    { kicker: "8 March", title: "To Her", subtitle: "who does it all, and then some", message: "For every room you walked into first, and every door you held open after. Today is for you.", date: "8 March 2027", signoff: "With admiration", monogram: "♀" }, [], false, { sign: "With admiration" }),

  make("navroz", "Navroz", "Festivals", "Navroz", "navroz nowruz parsi new year persian haft sin spring equinox jamshedi irani",
    { world: "garden", opener: "bloom", design: "tiles", particle: "petals", frame: "cusp", font: "romance", music: "oud", moment: "carpet", journey: ["develop", "petals", "reel", "date"], cover: "pinkbouquet" },
    pal(["#0f5a66", "#4fa6a8", "#f6e3d4"], "#0c3c48", "#e0b866", ["#e0447c", "#f7c6d4", "#f2a541"], "#3d8f5c", "#fffaf2", "#0f4450", "#fff6e9"),
    { kicker: "Navroz Mubarak", title: "A New Spring", subtitle: "health, sweetness and green shoots", message: "The table is laid, the mirror is set and the wheat has sprouted. May this year be kind to your whole house.", date: "21 March 2027", signoff: "With love", monogram: "N" }, [], false, { sign: "With love" }),

  make("good-friday", "Good Friday", "Festivals", "Good Friday", "good friday holy week christian prayer service cross quiet",
    { world: "chapel", opener: "mist", design: "press", particle: "none", frame: "gothic", font: "regal", music: "strings", moment: "water", journey: ["words", "tear", "full", "note"], cover: "onecandle" },
    pal(["#101114", "#2b2d33", "#6b6e77"], "#0e0f12", "#c9c3b4", ["#8a8f99", "#d9d6cf", "#6e5a66"], "#6b7a6b", "#f7f5f0", "#25262b", "#f4f1ea"),
    { kicker: "Good Friday", title: "In Quiet Prayer", subtitle: "three hours, one candle", message: "Join us for the stations and the reading of the Passion. Come in silence and leave in hope.", date: "26 March 2027", time: "3 pm", venue: "St Mary's Church", address: "Fort Kochi", signoff: "Peace be with you", monogram: "✝" }, [], true, { sign: "Peace be with you" }),

  make("easter-light", "First Light", "Festivals", "Easter", "easter sunday resurrection christian church eggs spring mass",
    { world: "chapel", opener: "panes", design: "window", particle: "petals", frame: "gothic", font: "romance", music: "piano", moment: "popup", journey: ["develop", "petals", "windows", "date"], cover: "glass" },
    pal(["#c9b6e4", "#f6d6e0", "#fff6e0"], "#4a3b6b", "#d9b45b", ["#b79ce0", "#ffd97d", "#f7a8b8"], "#7fae7a", "#fffdf8", "#473768", "#3d3158"),
    { kicker: "He is risen", title: "Happy Easter", subtitle: "light through every window", message: "Wishing you a bright morning, a full table and at least one chocolate egg nobody else finds.", date: "28 March 2027", signoff: "With joy", monogram: "✝" }, [], false, { sign: "With joy" }),

  make("gudi-padwa", "Gudi Padwa", "Festivals", "Gudi Padwa", "gudi padwa marathi new year maharashtra shobha yatra shrikhand puran poli navreh",
    { world: "mandap", opener: "garland", design: "rangoli", particle: "marigold", frame: "cusp", font: "heritage", music: "dhol", moment: "bells", journey: ["lens", "flaps", "deck", "note"], cover: "starrangoli" },
    pal(["#f28c28", "#ffc46b", "#fff2d6"], "#6a1b4d", "#f0b429", ["#e4362c", "#ffc914", "#8e2a8b"], "#2e8b57", "#fffaf0", "#5a1642", "#4a1236"),
    { kicker: "Nutan varshabhinandan", title: "Gudi Padwa", subtitle: "a new silk, a new year", message: "The gudi is up, the rangoli is down and the shrikhand is cold. Wishing you a year worth raising.", date: "7 April 2027", signoff: "Gudi Padwyachya shubhechha", monogram: "श्री" }, [], false, { sign: "Gudi Padwyachya shubhechha" }),

  make("ugadi", "Ugadi", "Festivals", "Ugadi", "ugadi yugadi telugu kannada new year pachadi mango neem andhra telangana karnataka",
    { world: "mandap", opener: "bananaleaf", design: "zari", particle: "leaves", frame: "arch", font: "regal", music: "santoor", moment: "carpet", journey: ["lamps", "tear", "windows", "note"], cover: "squarerangoli" },
    pal(["#2e7d4f", "#8fc48a", "#fff3cf"], "#0f4a2c", "#e8b93b", ["#f2b705", "#e4572e", "#fff6e0"], "#3aa856", "#fffbee", "#143f28", "#fffbe9"),
    { kicker: "Ugadi Subhakankshalu", title: "Happy Ugadi", subtitle: "sweet, sour, and all six tastes", message: "May the neem be little and the jaggery be plenty. A bright new year to everyone at home.", date: "7 April 2027", signoff: "With warm wishes", monogram: "ఉ" }, [], false, { sign: "With warm wishes" }),

  make("baisakhi-mela", "Baisakhi Mela", "Festivals", "Baisakhi", "baisakhi vaisakhi punjab harvest khalsa bhangra mela fair wheat",
    { world: "party", opener: "drum", design: "truck", particle: "confetti", frame: "scallop", font: "poster", music: "dhol", moment: "sticks", journey: ["hold", "ticket", "reel", "date"], cover: "ferris" },
    pal(["#0d1f4f", "#4a2a8c", "#ff8f3f"], "#0b4a33", "#ffc928", ["#ff3d6e", "#ffc928", "#18b5a0"], "#2fa35b", "#fff8e4", "#1a2456", "#fff4d4"),
    { kicker: "Jatta aayi Baisakhi", title: "Baisakhi Mela", subtitle: "bhangra, kulfi and a giant wheel", message: "The wheat is in and so are we. Come for the dhol, stay for the jalebis, leave when your feet say so.", date: "14 April 2027", time: "4 pm to 10 pm", venue: "Village Ground", address: "Anandpur Sahib Road, Ropar", signoff: "Balle balle", monogram: "B" }, [], true, { sign: "Happy Baisakhi" }),

  make("vishu-kani", "Vishukkani", "Festivals", "Vishu", "vishu kerala malayalam new year kani konna vishukkaineettam sadya",
    { world: "mandap", opener: "eyes", design: "brass", particle: "petals", frame: "arch", font: "heritage", music: "raag", moment: "coins", journey: ["words", "lamps", "windows", "note"], cover: "marigoldone" },
    pal(["#4a2a06", "#b87512", "#ffe08a"], "#3a1f04", "#f2c14e", ["#ffcf33", "#fff3c4", "#e07a1f"], "#3f8f45", "#fffaea", "#4a2c08", "#fff3cf"),
    { kicker: "Open your eyes slowly", title: "Happy Vishu", subtitle: "first sight, best sight", message: "May the first thing you see this year be golden, and the last thing you lose be your appetite for sadya.", date: "15 April 2027", signoff: "Vishu ashamsakal", monogram: "വി" }, [], false, { sign: "Vishu ashamsakal" }),

  make("noboborsho", "Noboborsho", "Festivals", "Poila Boishakh", "poila boishakh pohela baisakh bengali new year nobo borsho haal khata bengal mishti",
    { world: "garden", opener: "scroll", design: "zari", particle: "petals", frame: "plate", font: "romance", music: "raag", moment: "drums", journey: ["unfold", "tear", "string", "date"], cover: "redwhitebouquet" },
    pal(["#f7ead8", "#fff6ea", "#ffffff"], "#8e0f1f", "#c9962e", ["#c8102e", "#ffffff", "#f0a830"], "#3c7f4a", "#fffdf8", "#7a0d1b", "#7a0d1b"),
    { kicker: "Esho he Boishakh", title: "Shubho Noboborsho", subtitle: "a clean khata and a red border", message: "New clothes, old songs and too much mishti. Wishing you a year that reads well from page one.", date: "15 April 2027", signoff: "Bhalobasha roilo", monogram: "শু" }, [], false, { sign: "Bhalobasha roilo" }),

  make("ram-navami", "Ram Navami", "Festivals", "Ram Navami", "ram navami rama ayodhya sita ramayana bhajan temple",
    { world: "palace", opener: "palmleaf", design: "marble", particle: "marigold", frame: "cusp", font: "regal", music: "raag", moment: "wheel", journey: ["unfold", "petals", "deck", "note"], cover: "bell" },
    pal(["#e07a1f", "#ffb65c", "#ffeccb"], "#6b1f0a", "#edb93a", ["#f26a1b", "#ffc53a", "#fff1d6"], "#3b8a4a", "#fff9ec", "#5c1d0a", "#4a1807"),
    { kicker: "Jai Shri Ram", title: "Ram Navami", subtitle: "bhajans, aarti and panakam", message: "Please join our family for the birth hour aarti, followed by prasad for everyone.", date: "15 April 2027", time: "11 am, aarti at noon", venue: "Ram Mandir Hall", address: "Ashok Nagar, Nashik", signoff: "With folded hands", monogram: "ॐ" }, [], true, { sign: "With folded hands" }),

  make("mahavir", "Ahimsa", "Festivals", "Mahavir Jayanti", "mahavir jayanti jain janma kalyanak ahimsa paryushan samvatsari michhami dukkadam",
    { world: "palace", opener: "clouds", design: "marble", particle: "none", frame: "arch", font: "modern", music: "santoor", moment: "jaali", journey: ["words", "petals", "full", "date"], cover: "marblearch" },
    pal(["#cfd8e6", "#eef1f6", "#ffffff"], "#3d3f5c", "#c9a24a", ["#f2c14e", "#ffffff", "#e9724c"], "#5c9c74", "#fffefb", "#34365a", "#34365a"),
    { kicker: "Live and let live", title: "Mahavir Jayanti", subtitle: "gentle thought, gentle word, gentle act", message: "May we harm no one today, and find it a little easier tomorrow. Jai Jinendra.", date: "19 April 2027", signoff: "Jai Jinendra", monogram: "श्री" }, [], false, { sign: "Jai Jinendra" }),

  make("hanuman", "Bajrangbali", "Festivals", "Hanuman Jayanti", "hanuman jayanti bajrangbali chalisa sankat mochan sunderkand",
    { world: "mandap", opener: "sunrise", design: "petals", particle: "sparks", frame: "cusp", font: "heritage", music: "dhol", moment: "burst", journey: ["hold", "lamps", "reel", "note"], cover: "oldtree" },
    pal(["#7a1b06", "#e0521b", "#ffc56b"], "#4f1004", "#ffb52e", ["#ff5a1f", "#ffb52e", "#c8201f"], "#4b7f3a", "#fff5e4", "#5a1606", "#fff1d8"),
    { kicker: "Jai Bajrangbali", title: "Hanuman Jayanti", subtitle: "strength, courage and boondi", message: "Sunderkand path in the morning and prasad for all. Bring your voice. The chalisa needs a loud room.", date: "20 April 2027", time: "6.30 am", venue: "Hanuman Temple", address: "Civil Lines, Kanpur", signoff: "Jai Shri Ram", monogram: "ॐ" }, [], true, { sign: "Jai Shri Ram" }),

  make("mothers-day", "Maa", "Special days", "Mother's Day", "mothers day mother's day maa mummy amma mom mum ammi aai",
    { world: "garden", opener: "envelope", design: "stitch", particle: "petals", frame: "scallop", font: "romance", music: "musicbox", moment: "heart", journey: ["words", "scratch", "string", "note"], cover: "bouquet" },
    pal(["#f4d9d6", "#fbeee6", "#ffffff"], "#6b3a4a", "#cf9f58", ["#e58a9b", "#ffffff", "#f2c6a0"], "#7fa37a", "#fffaf6", "#5c3040", "#5c3040"),
    { kicker: "For the first home I knew", title: "To Maa", subtitle: "who still asks if I have eaten", message: "For the tiffins, the lectures and the light left on. I noticed all of it, even when I didn't say so.", date: "9 May 2027", signoff: "Your favourite child", monogram: "♥" }, [], false, { ask: { label: "To (optional)", hint: "Maa" }, about: (n) => ({ title: `To ${n}` }) }),

  make("bakrid", "Eid al-Adha", "Festivals", "Eid al-Adha", "eid al adha bakrid bakra eid eid ul zuha qurbani islamic muslim hajj",
    { world: "mehfil", opener: "doors", design: "tiles", particle: "stars", frame: "gothic", font: "regal", music: "oud", moment: "jaali", journey: ["lens", "scratch", "reel", "date"], cover: "mosquehall" },
    pal(["#0e3b3a", "#3f8480", "#f3e6cc"], "#0c4023", "#e3bd6b", ["#2f8f83", "#f6e7c8", "#d98b4a"], "#3a8f5f", "#fffaf0", "#0f3a3a", "#fff6e4"),
    { kicker: "Eid al-Adha Mubarak", title: "A Blessed Eid", subtitle: "faith, sharing and open doors", message: "May your prayers be accepted and your table reach further than your own walls. Eid Mubarak to you and yours.", date: "17 May 2027", signoff: "Remember us in your duas", monogram: "☾" }, [], false, { sign: "Remember us in your duas" }),

  make("buddha-purnima", "Purnima", "Festivals", "Buddha Purnima", "buddha purnima jayanti vesak bodh gaya sarnath peace buddhist full moon",
    { world: "clouds", opener: "bloom", design: "leaf", particle: "none", frame: "arch", font: "modern", music: "santoor", moment: "lotus", journey: ["words", "petals", "windows", "note"], cover: "whitelotus" },
    pal(["#9fb8ad", "#dfe8dd", "#fffdf4"], "#33503f", "#cfa64f", ["#f5d0dc", "#ffffff", "#f0b64a"], "#5f9169", "#fffdf6", "#2f4a3b", "#2f4a3b"),
    { kicker: "Buddham sharanam gacchami", title: "Buddha Purnima", subtitle: "breathe in, breathe out", message: "May you be well, may you be at ease, and may the full moon find you sitting quietly somewhere.", date: "20 May 2027", signoff: "With peace", monogram: "☸" }, [], false, { sign: "With peace" }),

  make("muharram", "Ashura", "Festivals", "Muharram", "muharram ashura karbala majlis imam hussain azadari islamic new year shia",
    { world: "mehfil", opener: "flame", design: "window", particle: "none", frame: "gothic", font: "regal", music: "strings", moment: "arches", journey: ["words", "tear", "full", "note"], cover: "minaret" },
    pal(["#0b0c10", "#1d2129", "#4a4f58"], "#08090c", "#c8b98f", ["#7a2a2a", "#c9c3b4", "#4f6b5c"], "#4f6b5c", "#f6f3ec", "#1c1e24", "#f0eadc"),
    { kicker: "Assalamu alaikum", title: "Majlis", subtitle: "in remembrance of Imam Hussain", message: "You are requested to join the majlis and the noha that follows. Your presence honours the house.", date: "15 June 2027", time: "After Maghrib", venue: "Imambargah", address: "Chowk, Lucknow", signoff: "Iltemas-e-dua", monogram: "☾" }, [], true, { sign: "Iltemas-e-dua" }),

  make("fathers-day", "Front Page Papa", "Special days", "Father's Day", "fathers day father's day papa dad baba appa abbu pitaji",
    { world: "deco", opener: "spotlight", design: "news", particle: "none", frame: "plate", font: "heritage", music: "lounge", moment: "vinyl", journey: ["unfold", "flaps", "deck", "note"], cover: "guitar" },
    pal(["#2a1a10", "#6b4426", "#d9b98a"], "#21140c", "#d9a441", ["#b5522b", "#e8c48a", "#3f6f7a"], "#5f7f4a", "#faf4e6", "#2b1c12", "#fff3de"),
    { kicker: "Special edition", title: "Papa Was Right", subtitle: "local man correct about everything, again", message: "You taught me how to check the tyres and how to keep a promise. Thank you for both, and for the old songs.", date: "20 June 2027", signoff: "With love, your unpaid tech support", monogram: "P" }, [], false, { sign: "With love" }),

  make("rath-yatra", "Rath Yatra", "Festivals", "Rath Yatra", "rath yatra jagannath puri odisha chariot snana balabhadra subhadra iskcon",
    { world: "mandap", opener: "wheel", design: "papercut", particle: "marigold", frame: "cusp", font: "heritage", music: "dhol", moment: "parasols", journey: ["develop", "petals", "deck", "date"], cover: "templespire" },
    pal(["#4f95c8", "#bcdcea", "#fff2d4"], "#54101c", "#f2b92e", ["#d8231f", "#f7c21a", "#17181c"], "#238a4d", "#fffaf0", "#3a0f14", "#3a1214"),
    { kicker: "Jai Jagannath", title: "Rath Yatra", subtitle: "every hand on the rope", message: "The Lord comes out to meet everyone. Walk with us, pull the rope, and share the mahaprasad after.", date: "5 July 2027", time: "Chhera pahara at 2 pm", venue: "Jagannath Temple", address: "Bada Danda, Puri", signoff: "Jai Jagannath", monogram: "ଜ" }, [], true, { sign: "Jai Jagannath" }),

  make("guru-purnima", "Guru Purnima", "Festivals", "Guru Purnima", "guru purnima vyasa teacher guru gratitude ashram satsang",
    { world: "diya", opener: "flame", design: "leaf", particle: "sparks", frame: "arch", font: "romance", music: "raag", moment: "lamptower", journey: ["words", "scratch", "windows", "date"], cover: "pillarcandle" },
    pal(["#1c1206", "#5a3512", "#e0a85a"], "#1a0f05", "#edbe58", ["#f08a24", "#ffd98a", "#fff3dc"], "#5c8a4a", "#fff8e8", "#3f2710", "#fff1d6"),
    { kicker: "Gurur Brahma, Gurur Vishnu", title: "To My Guru", subtitle: "one lamp lights another", message: "You never gave me the answer, only a better question. Thank you for every hour you spent on me.", date: "18 July 2027", signoff: "With respect, always", monogram: "ॐ" }, [], false, { ask: { label: "To (optional)", hint: "Guruji" }, about: (n) => ({ title: `To ${n}` }) }),

  make("friendship-day", "Yaari", "Special days", "Friendship Day", "friendship day friends dosti yaari best friend bff august band",
    { world: "party", opener: "sparkler", design: "print", particle: "confetti", frame: "scallop", font: "playful", music: "pop", moment: "planes", journey: ["develop", "cards", "deck", "note"], cover: "hotair" },
    pal(["#2b7bd1", "#8fd0f2", "#fff2c9"], "#173a73", "#ffb524", ["#ff5d8f", "#ffb524", "#3ec6a8"], "#3aa76d", "#fffdf6", "#17356a", "#ffffff"),
    { kicker: "Happy Friendship Day", title: "Same Bench, Still", subtitle: "different cities, one group chat", message: "For the proxies, the last momo and the 2 am calls. I would pick you again in every school.", date: "1 August 2027", signoff: "Your partner in crime", monogram: "☺" }, [], false, { sign: "Your partner in crime" }),

  make("teej", "Teej", "Festivals", "Teej", "teej hariyali hartalika kajari sawan jhula swing lehariya ghevar rajasthan green",
    { world: "garden", opener: "twirl", design: "blockprint", particle: "leaves", frame: "cusp", font: "romance", music: "raag", moment: "bangles", journey: ["mist", "petals", "string", "date"], cover: "bougain2" },
    pal(["#1f6f4a", "#6fb585", "#f6f2d8"], "#0e4630", "#e6b545", ["#d81e78", "#f7c948", "#ff7f50"], "#2f9e5b", "#fdfbee", "#0f4630", "#fdfbe8"),
    { kicker: "Sawan aayo re", title: "Teej Mahotsav", subtitle: "swings, mehendi and ghevar", message: "Wear your greenest lehariya. There is a swing on the old neem and a long line for it already.", date: "4 August 2027", time: "4 pm", venue: "Garden Terrace", address: "C-Scheme, Jaipur", signoff: "Jhoola jhulne aaiye", monogram: "T" }, [], true, { sign: "Happy Teej" }),

  make("azaadi", "Azaadi", "Special days", "Independence Day", "independence day 15 august azadi swatantrata diwas flag hoisting india fort kites",
    { world: "palace", opener: "flag", design: "marble", particle: "none", frame: "arch", font: "poster", music: "strings", moment: "kites", journey: ["hold", "tear", "windows", "date"], cover: "stepgate" },
    pal(["#6fa8dc", "#cfe2f3", "#fff4e0"], "#6b2a12", "#d8a13a", ["#ff8a1f", "#ffffff", "#138a3c"], "#138a3c", "#fffaf0", "#5a2410", "#3f1a0c"),
    { kicker: "15 August", title: "Happy Independence Day", subtitle: "eighty years, one sky", message: "Flag hoisting, then samosas, then kites on the terrace until somebody runs out of string.", date: "15 August 2027", time: "8 am", venue: "Society Lawn", address: "Sector 21, Dwarka", signoff: "Jai Hind", monogram: "✶" }, [], true, { sign: "Jai Hind" }),

  make("milad", "Milad", "Festivals", "Milad-un-Nabi", "milad un nabi eid e milad mawlid prophet islamic barawafat shab e barat naat",
    { world: "mehfil", opener: "tiles", design: "gilt", particle: "stars", frame: "cusp", font: "regal", music: "oud", moment: "arches", journey: ["unfold", "scratch", "reel", "note"], cover: "mosquedome" },
    pal(["#083c2c", "#2a8060", "#f2e8c8"], "#06291f", "#e7c25e", ["#1f9d6b", "#f4ead0", "#e7c25e"], "#1f9d6b", "#fffbf0", "#0a3a2b", "#fff7e2"),
    { kicker: "Milad-un-Nabi Mubarak", title: "Mehfil-e-Milad", subtitle: "naat, salaam and niyaz", message: "You are warmly invited to an evening of naat and salaam. Please stay and eat with us after.", date: "15 August 2027", time: "After Isha", venue: "Noor Manzil", address: "Nampally, Hyderabad", signoff: "Wassalam", monogram: "☾" }, [], true, { sign: "Wassalam" }),

  make("raksha-bandhan", "Dor", "Festivals", "Raksha Bandhan", "raksha bandhan rakhi brother sister bhai behen thread rakshabandhan",
    { world: "party", opener: "rakhi", design: "stitch", particle: "petals", frame: "scallop", font: "heritage", music: "santoor", moment: "thread", journey: ["develop", "scratch", "deck", "note"], cover: "gifts" },
    pal(["#7a1240", "#d13f6a", "#ffd6b8"], "#4f0b2a", "#f0b840", ["#e3174f", "#ffb52e", "#ff8fa3"], "#2f8f6b", "#fff8f0", "#4f0b2a", "#fff1e2"),
    { kicker: "A thread that holds", title: "Happy Rakhi", subtitle: "to my first friend and worst rival", message: "Thank you for every secret kept and every last slice you (sometimes) shared. Your gift is in the post. Probably.", date: "17 August 2027", signoff: "Your favourite sibling", monogram: "R" }, [], false, { sign: "With love" }),

  make("janmashtami", "Makhan Chor", "Festivals", "Janmashtami", "janmashtami krishna gokulashtami dahi handi makhan radha kanha govinda flute peacock",
    { world: "diya", opener: "pot", design: "papercut", particle: "sparks", frame: "cusp", font: "heritage", music: "raag", moment: "garlands", journey: ["hold", "balloons", "string", "date"], cover: "peacockrangoli" },
    pal(["#0a1f5c", "#1f56a8", "#f0b64a"], "#06404a", "#f5c542", ["#1e88c7", "#f5c542", "#1fa37a"], "#1fa37a", "#fffaec", "#0c1f57", "#fff4d8"),
    { kicker: "Nand ghar anand bhayo", title: "Janmashtami", subtitle: "the butter never stood a chance", message: "Jhanki, dahi handi in the lane, and aarti at the stroke of midnight. Little Kanhas most welcome.", date: "25 August 2027", time: "8 pm to midnight", venue: "Radha Krishna Mandir", address: "Vile Parle East, Mumbai", signoff: "Jai Shri Krishna", monogram: "ॐ" }, [], true, { sign: "Jai Shri Krishna" }),

  make("teachers-day", "Blackboard", "Special days", "Teachers' Day", "teachers day teacher's day sir madam school 5 september guru class",
    { world: "garden", opener: "duster", design: "chalk", particle: "none", frame: "plate", font: "playful", music: "piano", moment: "planes", journey: ["words", "tear", "reel", "note"], cover: "library" },
    pal(["#1c2b2a", "#3b5a55", "#cfe0d6"], "#13211f", "#e0b869", ["#f2c14e", "#f78154", "#7cc6b8"], "#5fa777", "#fbfaf2", "#1f3330", "#f4f7ee"),
    { kicker: "Present, ma'am!", title: "Thank You, Teacher", subtitle: "from the noisy back bench", message: "You said it would all make sense one day. It took a while. Thank you for not giving up on any of us.", date: "5 September 2027", signoff: "Your students", monogram: "A+" }, [], false, { ask: { label: "To (optional)", hint: "Mrs Rao" }, about: (n) => ({ title: `Thank You, ${n}` }) }),

  make("onam", "Ponnonam", "Festivals", "Onam", "onam thiruvonam kerala malayali pookalam sadya mahabali vallam kali boat",
    { world: "mandap", opener: "pookalam", design: "zari", particle: "petals", frame: "plate", font: "regal", music: "raag", moment: "lotus", journey: ["lamps", "petals", "deck", "note"], cover: "pookalam" },
    pal(["#f4ead2", "#fff9ea", "#ffffff"], "#5a3a0a", "#cf9d2e", ["#f4a300", "#e4472b", "#fff3d6"], "#2e8b45", "#fffdf5", "#4f340a", "#4f340a"),
    { kicker: "Maveli naadu vaaneedum kaalam", title: "Happy Onam", subtitle: "one leaf, twenty-six dishes", message: "Come in kasavu and come hungry. Sadya is served on the floor and nobody leaves before the third payasam.", date: "12 September 2027", time: "Sadya at 12.30 pm", venue: "Tharavad", address: "Thrissur", signoff: "Onashamsakal", monogram: "ഓ" }, [], true, { sign: "Onashamsakal" }),

  make("thrissur-pooram", "Pooram", "Festivals", "Temple festival", "pooram thrissur temple festival utsavam ulsavam jatra elephants parasols kudamattom kerala melam",
    { world: "diya", opener: "bell", design: "leaf", particle: "marigold", frame: "arch", font: "heritage", music: "dhol", moment: "parasols", journey: ["hold", "petals", "windows", "date"], cover: "umbrellasgreen" },
    pal(["#3a0d1c", "#8c1f3a", "#f2a65a"], "#2c0913", "#f0b93a", ["#e01e5a", "#f0b93a", "#1f9d8a"], "#2f8f52", "#fff8e8", "#430f1e", "#fff1d8"),
    { kicker: "Temple Utsavam", title: "Pooram", subtitle: "thirty parasols, one heartbeat", message: "Melam from the afternoon, kudamattom at dusk and lamps till late. Come with family and comfortable shoes.", date: "3 April 2027", time: "3 pm onwards", venue: "Temple Grounds", address: "Near Palakkad", signoff: "The temple committee", monogram: "ॐ" }, [], true, { sign: "With folded hands" }),

  make("garba-raat", "Garba Raat", "Festivals", "Navratri", "navratri garba dandiya raas gujarati nine nights ambe maa chaniya choli",
    { world: "deco", opener: "twirl", design: "papercut", particle: "confetti", frame: "cusp", font: "poster", music: "dhol", moment: "sticks", journey: ["lens", "ticket", "reel", "note"], cover: "canopy" },
    pal(["#2a0845", "#8a1c7c", "#ff8a3d"], "#200634", "#ffc53a", ["#ff2d78", "#ffc53a", "#19c3b2"], "#22b07d", "#fff8ec", "#37094f", "#fff3dc"),
    { kicker: "Nine nights, one circle", title: "Garba Raat", subtitle: "dandiya, chaniya and sore feet", message: "Live dhol, a proper floor and water at every corner. Best dressed wins. Best dancer already knows who they are.", date: "2 October 2027", time: "8 pm to midnight", venue: "Sports Club Lawn", address: "Alkapuri, Vadodara", signoff: "Jai Ambe", monogram: "G" }, [], true, { sign: "Jai Ambe" }),

  make("durga-puja", "Maa Aschen", "Festivals", "Durga Puja", "durga puja pujo bengal mahalaya ashtami dhunuchi sindoor khela pandal dhak maa durga saptami navami",
    { world: "diya", opener: "aarti", design: "gilt", particle: "sparks", frame: "cusp", font: "regal", music: "dhol", moment: "drums", journey: ["lamps", "flaps", "windows", "note"], cover: "durga" },
    pal(["#2a0608", "#8a1414", "#f08c2e"], "#220507", "#f5bf45", ["#d1121f", "#ffffff", "#f5a11c"], "#3f8f4a", "#fff7ea", "#4a0a0d", "#fff0d8"),
    { kicker: "Maa aschen", title: "Durga Puja", subtitle: "dhak, dhunuchi and four days of you", message: "Anjali every morning, bhog every noon and adda every night. Please come with the whole family.", date: "6 October 2027", time: "Anjali at 8.30 am", venue: "Sarbojanin Puja Pandal", address: "CR Park, New Delhi", signoff: "The puja committee", monogram: "ॐ" }, [ev("Maha Ashtami anjali", "7 Oct, 8.30 am", "Main pandal"), ev("Dhunuchi naach", "8 Oct, 7 pm", "Main pandal"), ev("Sindoor khela", "9 Oct, 11 am", "Main pandal")], true, { sign: "Shubho Pujo" }),

  make("bathukamma", "Bathukamma", "Festivals", "Bathukamma", "bathukamma telangana flowers gauri saddula bonalu women songs tangedu",
    { world: "mandap", opener: "garland", design: "blockprint", particle: "marigold", frame: "scallop", font: "heritage", music: "raag", moment: "carpet", journey: ["words", "petals", "string", "date"], cover: "petalbowl" },
    pal(["#4a1a6b", "#a0418c", "#ffc46b"], "#330f4d", "#f2b632", ["#ffb300", "#e0287a", "#fff2c9"], "#3a9a4f", "#fffaee", "#3d1259", "#fff3dc"),
    { kicker: "Bathukamma bathukamma uyyalo", title: "Saddula Bathukamma", subtitle: "flowers, songs and the lake at dusk", message: "Bring tangedu, gunugu and your best voice. We stack the flowers together, then walk them to the water at dusk.", date: "7 October 2027", time: "4 pm", venue: "Colony Ground", address: "Hanamkonda, Warangal", signoff: "See you in silk", monogram: "బ" }, [], true, { sign: "Happy Bathukamma" }),

  make("dussehra", "Vijayadashami", "Festivals", "Dussehra", "dussehra dasara vijayadashami ravan dahan ramlila mysuru good over evil ayudha",
    { world: "skyline", opener: "embers", design: "flames", particle: "sparks", frame: "plate", font: "poster", music: "strings", moment: "burst", journey: ["hold", "rocket", "deck", "date"], cover: "fireworks" },
    pal(["#14060a", "#6b1410", "#f26a1b"], "#16060a", "#ffb52e", ["#ff4d1f", "#ffc233", "#c8141f"], "#4b8f3a", "#fff6e6", "#4a0f0a", "#fff1da"),
    { kicker: "Satyameva Jayate", title: "Ravan Dahan", subtitle: "ten heads, one very big bang", message: "The Ramlila finale first, then the effigy. Come early, stand upwind and hold on to the little ones.", date: "9 October 2027", time: "6 pm", venue: "Ramlila Maidan", address: "Ajmeri Gate, Delhi", signoff: "Shubh Vijayadashami", monogram: "१०" }, [], true, { sign: "Shubh Vijayadashami" }),

  make("karwa-chauth", "Chaand Nikla", "Festivals", "Karwa Chauth", "karwa chauth karva moon fast sargi chalni wife husband ahoi ashtami",
    { world: "mehfil", opener: "sieve", design: "zari", particle: "stars", frame: "cusp", font: "romance", music: "raag", moment: "moon", journey: ["lamps", "scratch", "windows", "note"], cover: "veil" },
    pal(["#1a0d33", "#5a1f4a", "#e0875a"], "#1d0a26", "#f0bf5a", ["#d11a3d", "#f5c76b", "#ffe3d0"], "#4f8f6a", "#fff8ee", "#460f26", "#fff0dc"),
    { kicker: "Waiting for the moon", title: "Karwa Chauth", subtitle: "katha, thali and one late moon", message: "Katha together, all of us in red. Then the terrace, the sieves and a long look at the eastern sky.", date: "18 October 2027", time: "5 pm, till moonrise", venue: "The Malhotras", address: "Punjabi Bagh, Delhi", signoff: "Sada suhagan raho", monogram: "☾" }, [], true, { sign: "With love" }),

  make("dhanteras", "Dhanteras", "Festivals", "Dhanteras", "dhanteras dhanvantari gold coins lakshmi kuber akshaya tritiya wealth jewellery shop",
    { world: "diya", opener: "coins", design: "rangoli", particle: "sparks", frame: "deco", font: "deco", music: "santoor", moment: "lamptower", journey: ["unfold", "scratch", "reel", "date"], cover: "diyacircle" },
    pal(["#2b1204", "#7a3a0a", "#f0b445"], "#241004", "#ffce54", ["#f2a71b", "#fff0b8", "#c8371f"], "#5d8f3a", "#fffaea", "#4a2708", "#fff1cc"),
    { kicker: "Shubh Dhanteras", title: "Happy Dhanteras", subtitle: "health first, then the gold", message: "May your home gain something that shines and keep everyone in it well. One new spoon counts too.", date: "27 October 2027", signoff: "Shubh labh", monogram: "श्री" }, [], false, { sign: "Shubh labh" }),

  make("lakshmi-puja", "Kamala", "Festivals", "Lakshmi Puja", "lakshmi puja laxmi pujan kojagari varalakshmi vratam diwali office puja chopda",
    { world: "diya", opener: "aarti", design: "petals", particle: "petals", frame: "arch", font: "heritage", music: "santoor", moment: "coins", journey: ["words", "lamps", "deck", "note"], cover: "flowerbowl" },
    pal(["#5a0f24", "#b83a3a", "#ffd28a"], "#410a1a", "#f4c04a", ["#e8336d", "#ffc42e", "#fff0e0"], "#3f9458", "#fff9ee", "#4d0d20", "#fff2dc"),
    { kicker: "Shubh muhurat", title: "Lakshmi Puja", subtitle: "footprints at the door, lamps at the sill", message: "Please join us for the puja and aarti at home. Come as you are, and take prasad for the ones who can't.", date: "29 October 2027", time: "6.40 pm", venue: "The Agarwals", address: "Salt Lake, Kolkata", signoff: "With folded hands", monogram: "श्री" }, [], true, { sign: "With folded hands" }),

  make("bhai-dooj", "Bhai Dooj", "Festivals", "Bhai Dooj", "bhai dooj bhaiya bhau beej bhai phonta tika brother sister yama dwitiya ningol chakkouba",
    { world: "diya", opener: "rakhi", design: "print", particle: "sparks", frame: "scallop", font: "romance", music: "musicbox", moment: "book", journey: ["develop", "cards", "deck", "note"], cover: "diyamarigold" },
    pal(["#1f1040", "#6a2a6b", "#f29a5a"], "#1a0c33", "#f2b84a", ["#f2792e", "#ffd166", "#c9356f"], "#4b9a6a", "#fff8ee", "#35164f", "#fff0dc"),
    { kicker: "Tika, sweets, truce", title: "Happy Bhai Dooj", subtitle: "until the remote comes up again", message: "One tika for your long life, one laddoo for your silence, and one old photo you will wish I had lost.", date: "31 October 2027", signoff: "Your sister, always right", monogram: "भ" }, [], false, { sign: "With love" }),

  make("chhath", "Arghya", "Festivals", "Chhath Puja", "chhath puja chhathi maiya surya arghya bihar jharkhand purvanchal thekua ghat sun",
    { world: "coast", opener: "sunrise", design: "sand", particle: "sparks", frame: "plate", font: "heritage", music: "raag", moment: "water", journey: ["hold", "petals", "windows", "date"], cover: "goldensea" },
    pal(["#3a1420", "#c44f1c", "#ffc04a"], "#2e0f18", "#ffbf3f", ["#ff7a1f", "#ffd45c", "#c8242f"], "#4f8f3f", "#fff8ea", "#4a1a10", "#fff1d4"),
    { kicker: "Chhathi Maiya ki jai", title: "Chhath Puja", subtitle: "the setting sun first, then the rising", message: "Walk with us to the ghat for sandhya arghya, and again before dawn. Thekua for everyone who wakes up.", date: "4 November 2027", time: "Sandhya arghya at 5 pm", venue: "Digha Ghat", address: "Patna", signoff: "Jai Chhathi Maiya", monogram: "☀" }, [ev("Sandhya arghya", "4 Nov, 5 pm", "Digha Ghat"), ev("Usha arghya", "5 Nov, 5.30 am", "Digha Ghat")], true, { sign: "Jai Chhathi Maiya" }),

  make("gurpurab", "Gurpurab", "Festivals", "Gurpurab", "gurpurab guru nanak jayanti prakash parv sikh langar kirtan gurdwara guru gobind singh waheguru",
    { world: "diya", opener: "ripple", design: "gilt", particle: "sparks", frame: "arch", font: "regal", music: "santoor", moment: "skylamps", journey: ["hold", "lamps", "reel", "note"], cover: "diya1" },
    pal(["#0c1a3f", "#2f3f7a", "#f2b457"], "#0a1433", "#f6c453", ["#f29325", "#ffe09a", "#2f6fc0"], "#3f8f6a", "#fffaef", "#142350", "#fff3da"),
    { kicker: "Dhan Guru Nanak", title: "Happy Gurpurab", subtitle: "nirbhau, nirvair", message: "Prabhat pheri before dawn, kirtan through the morning and langar for all. Come, sit, eat, serve.", date: "14 November 2027", time: "Kirtan from 9 am", venue: "Gurdwara Sahib", address: "Sector 34, Chandigarh", signoff: "Waheguru ji ka Khalsa", monogram: "ੴ" }, [], true, { sign: "Waheguru ji ki fateh" }),

  make("childrens-day", "Tiffin Box", "Special days", "Children's Day", "childrens day children's day bal diwas 14 november kids school chacha nehru",
    { world: "party", opener: "kite", design: "blocks", particle: "bubbles", frame: "scallop", font: "playful", music: "pop", moment: "balloons", journey: ["lens", "balloons", "string", "date"], cover: "balloons" },
    pal(["#39b0e0", "#a9e2f2", "#fff6d2"], "#1f4f86", "#ffb01f", ["#ff5a5f", "#ffb01f", "#3fc380"], "#3fc380", "#fffdf4", "#1f4a7c", "#ffffff"),
    { kicker: "Happy Children's Day", title: "Play All Day", subtitle: "grown-ups, please sit down", message: "Games, a magic show and ice cream before lunch. For one day, the small people make the rules.", date: "14 November 2027", time: "10 am to 1 pm", venue: "School Ground", address: "Koramangala, Bengaluru", signoff: "Uniform not allowed", monogram: "☺" }, [], true, { sign: "With love" }),

  make("cheti-chand", "Jhulelal", "Festivals", "Cheti Chand", "cheti chand sindhi new year jhulelal bahrana sahib water lamp",
    { world: "coast", opener: "bell", design: "brass", particle: "bubbles", frame: "arch", font: "heritage", music: "dhol", moment: "skylamps", journey: ["develop", "lamps", "deck", "date"], cover: "blueboat" },
    pal(["#1f4f74", "#6fa8c4", "#f3ead2"], "#12334f", "#e8b84a", ["#e8532e", "#f4c542", "#3aa6a0"], "#3a9a6a", "#fffaf0", "#143a58", "#fff8e8"),
    { kicker: "Ayo Lal, Jhulelal", title: "Cheti Chand", subtitle: "a boat, a lamp, a new year", message: "Chhej, bahrana sahib and sweet rice by the water. Lakh lakh vadhayun to every Sindhi home.", date: "7 April 2027", time: "5 pm", venue: "Jhulelal Mandir", address: "Ulhasnagar", signoff: "Jhulelal bera paar", monogram: "ॐ" }, [], true, { sign: "Lakh lakh vadhayun" }),

  make("hornbill", "Hill Festival", "Festivals", "Hill festival", "hornbill nagaland wangala sekrenyi moatsu chapchar kut ningol sarhul karam tribal north east music harvest lui ngai ni",
    { world: "skyline", opener: "drum", design: "mask", particle: "leaves", frame: "plate", font: "poster", music: "dhol", moment: "vinyl", journey: ["develop", "ticket", "reel", "note"], cover: "tents" },
    pal(["#0e1620", "#2c3a44", "#c2541f"], "#0d1116", "#e9b44c", ["#c8201f", "#f2f0e6", "#e9a11c"], "#3f7f4f", "#faf6ec", "#1a1c20", "#f8f1e0"),
    { kicker: "Festival of the hills", title: "Hill Festival", subtitle: "log drums by day, rock by night", message: "Warrior dances, smoked everything, and a stage that faces the valley. Carry a jacket and an appetite.", date: "4 December 2027", time: "9 am till late", venue: "Heritage Village", address: "Kisama, Kohima", signoff: "See you at the morung", monogram: "▲" }, [], true, { sign: "Warm wishes" }),

  make("star-street", "Star Street", "Festivals", "Christmas party", "christmas party eve goa kerala paper star carol cake plum midnight mass xmas secret santa",
    { world: "snow", opener: "panes", design: "letter", particle: "snow", frame: "gothic", font: "playful", music: "bells", moment: "starlamps", journey: ["mist", "tear", "string", "note"], cover: "bigtree" },
    pal(["#0f2f24", "#2f6b4a", "#f6dfb0"], "#0b2219", "#e7b94f", ["#d22630", "#f6e3b4", "#2f8f5b"], "#2f8f5b", "#fffaf0", "#123626", "#fff6e2"),
    { kicker: "Carols at our gate", title: "Christmas Eve", subtitle: "plum cake, paper stars, off-key carols", message: "Midnight mass first, cake after. Secret Santa is on, and the budget is not a suggestion.", date: "24 December 2027", time: "8 pm onwards", venue: "The Fernandes Home", address: "Fontainhas, Panjim", signoff: "Merry everything", monogram: "✶" }, [], true, { sign: "Merry Christmas" }),

  make("iftar", "Dastarkhwan", "Festivals", "Iftar", "iftar ramzan ramadan roza sehri dates dawat dastarkhwan muslim",
    { world: "mehfil", opener: "tiles", design: "window", particle: "stars", frame: "gothic", font: "romance", music: "oud", moment: "moon", journey: ["unfold", "lamps", "windows", "note"], cover: "lantern" },
    pal(["#101a45", "#35417f", "#f0b36a"], "#0c1233", "#eec06a", ["#3b7dd8", "#f7e0b0", "#e08a4a"], "#3f8f7a", "#fffaf0", "#16204f", "#fff3dc"),
    { kicker: "Ramzan Mubarak", title: "Iftar at Ours", subtitle: "dates first, everything after", message: "Break your fast with us. There will be haleem, sherbet and a place on the dastarkhwan with your name on it.", date: "27 February 2027", time: "At Maghrib, 6.30 pm", venue: "The Siddiqui Home", address: "Frazer Town, Bengaluru", signoff: "Waiting for you, and the azaan", monogram: "☾" }, [], true, { sign: "Ramzan Mubarak" }),

  make("valentine", "Dil Se", "Special days", "Valentine's Day", "valentine valentines day love date night dil girlfriend boyfriend wife husband propose",
    { world: "skyline", opener: "balloons", design: "neon", particle: "hearts", frame: "scallop", font: "romance", music: "lounge", moment: "heart", journey: ["lens", "scratch", "deck", "date"], cover: "roseheart" },
    pal(["#2b0618", "#8a0f3c", "#ff6f91"], "#22040f", "#ffb3c1", ["#ff1f5a", "#ff8fab", "#ffe5ec"], "#4f9a7a", "#fff5f6", "#4d0820", "#fff0f2"),
    { kicker: "Table for two", title: "Be Mine, Again", subtitle: "same you, better dessert", message: "You, me, a corner table and no phones until the cake arrives. Say yes before I lose my nerve.", date: "14 February 2027", time: "8 pm", venue: "Our usual place", address: "Hauz Khas, Delhi", signoff: "Yours, still", monogram: "♥" }, [], true, { sign: "Yours, still" }),
];
