/**
 * The built-in designer: reads a brief with plain rules, no model and no key.
 * It is the fallback when no AI provider is set up or all of them fail, and it
 * also supplies the starting point that a model's answer is checked against.
 *
 * It only uses facts found in the brief. A template's sample names, dates and
 * places never leak into someone's real card; what is missing is left blank.
 */
import {
  luminance, mix, monogramOf, parseDate, readable, sanitizeCard,
  type Card, type CardEvent, type DateBy, type Design, type FontSet, type Format, type Music, type Note, type Opener, type Palette, type Particle, type Show, type TextKey, type World,
} from "./card";
import { designsFor, newDesign, newJourney } from "./journey";
import { isPhoto } from "./photos";
import { newSeed, rngFrom, shuffled } from "./rng";
import { templateById } from "./templates";

/* ---------- occasions ---------- */

type Facts = { a: string; b: string; age: string };
type Occasion = {
  name: string;
  match: RegExp;
  base: string;
  look?: Partial<Pick<Card, "design" | "world" | "opener" | "particle" | "frame" | "font" | "music">>;
  rsvp: boolean;
  kicker: string;
  title: (f: Facts) => string;
  subtitle: string | ((f: Facts) => string);
  messages: string[];
  signoff: string;
};

const couple = (f: Facts, alone: string) => (f.a && f.b ? `${f.a} & ${f.b}` : f.a || alone);
const nth = (n: string) => {
  const v = +n % 100;
  return n + (v > 10 && v < 14 ? "th" : ["th", "st", "nd", "rd"][v % 10] ?? "th");
};

/** First match wins, so the specific sits above the general. */
const OCCASIONS: Occasion[] = [
  { name: "Memorial", match: /\b(memorial|prayer meet|condolence|funeral|remembrance|shradh|shraddhanjali|in loving memory|passed away|besna|uthamna)/i, base: "in-loving-memory", rsvp: false,
    kicker: "In loving memory", title: (f) => f.a || "In Loving Memory", subtitle: "forever in our hearts",
    messages: ["Please join us in remembering a life full of kindness. Your presence and prayers will mean a great deal to us."], signoff: "With gratitude, the family" },
  { name: "Get well soon", match: /\bget well|speedy recovery|feel better\b/i, base: "rose-gate", look: { opener: "envelope", particle: "petals", music: "lofi" }, rsvp: false,
    kicker: "Thinking of you", title: (f) => (f.a ? `Get Well Soon, ${f.a}` : "Get Well Soon"), subtitle: "take all the time you need",
    messages: ["Sending you soup, sunshine and a very large hug. Rest up. Everything else can wait."], signoff: "With love" },
  { name: "Thank you", match: /\bthank(s| you)\b|\bgratitude\b/i, base: "rose-gate", look: { opener: "envelope" }, rsvp: false,
    kicker: "A small note", title: (f) => (f.a ? `Thank You, ${f.a}` : "Thank You"), subtitle: "from the bottom of our hearts",
    messages: ["For your time, your warmth and your kindness. It meant more than a few words can say."], signoff: "With gratitude" },
  { name: "Nikah", match: /\b(nikah|nikaah|walima|valima)\b|निकाह|نکاح/i, base: "noor", rsvp: true,
    kicker: "With the blessings of Allah", title: (f) => couple(f, "Our Nikah"), subtitle: "request the honour of your presence at their nikah",
    messages: ["With grateful hearts we invite you to join us, bless the couple and share in our happiness."], signoff: "Remember us in your duas" },
  { name: "Engagement", match: /\b(engagement|engaged|sagai|roka|ring ceremony|nichayathartham|nischitartham)\b|सगाई/i, base: "rose-gate", rsvp: true,
    kicker: "Two rings, one yes", title: (f) => couple(f, "We're Engaged"), subtitle: (f) => (f.a && f.b ? "are getting engaged" : "come celebrate with us"),
    messages: ["It would not be the same without you. Join us for the rings, the food and the first of many celebrations."], signoff: "With love, both families" },
  { name: "Reception", match: /\breception\b(?!.*\b(mehendi|mehndi|haldi|sangeet|pheras|ceremony|nikah)\b)(?<!\b(mehendi|mehndi|haldi|sangeet|pheras|ceremony|nikah)\b.*)/i, base: "velvet-hour", rsvp: true,
    kicker: "Dinner, music, dancing", title: (f) => couple(f, "Wedding Reception"), subtitle: "invite you to their wedding reception",
    messages: ["Join us for an evening of good food, old songs and new beginnings."], signoff: "We look forward to seeing you" },
  { name: "Anniversary", match: /\banniversary\b|\bjubilee\b|सालगिरह/i, base: "silver-thread", rsvp: true,
    kicker: "Still choosing each other", title: (f) => couple(f, "Happy Anniversary"), subtitle: (f) => (f.age ? `celebrating ${f.age} years together` : "celebrating their years together"),
    messages: ["Thank you for being part of the story so far. Come and celebrate the next chapter with us."], signoff: "With love" },
  { name: "Church wedding", match: /\b(church|chapel|christian|catholic|cathedral)\b/i, base: "vow-window", rsvp: true,
    kicker: "Together with their families", title: (f) => couple(f, "Our Wedding Day"), subtitle: "invite you to share their wedding day",
    messages: ["We would be so glad to have you beside us when we say our vows."], signoff: "With love and gratitude" },
  { name: "South Indian wedding", match: /\b(kalyanam|muhurtham|muhurtam|tamil|telugu|kannada|malayali|south indian)\b/i, base: "kalyanam", rsvp: true,
    kicker: "With the blessings of our elders", title: (f) => couple(f, "Our Kalyanam"), subtitle: "cordially invite you to their wedding",
    messages: ["Please come with your family and bless the couple as they tie the sacred knot."], signoff: "Your blessings are our gift" },
  { name: "Destination wedding", match: /\b(destination|beach|seaside|sea side)\b.*\b(wedding|marriage|shaadi|marry)|\b(wedding|marriage|shaadi)\b.*\b(beach|sea|ocean|goa|island)\b/i, base: "salt-air", rsvp: true,
    kicker: "Save the dates", title: (f) => couple(f, "By the Sea"), subtitle: "are getting married by the sea",
    messages: ["Sand between our toes, salt in the air and all our favourite people in one place. Please be one of them."], signoff: "See you on the sand" },
  { name: "Wedding", match: /\b(wedding|marriage|marry|married|marrying|shaadi|shadi|vivah|lagna|bride|groom|weds|save the date)\b|शादी|विवाह/i, base: "rang-mahal", rsvp: true,
    kicker: "With the blessings of our families", title: (f) => couple(f, "Our Wedding"), subtitle: "invite you to celebrate their wedding",
    messages: ["Two families, one celebration and a promise for life. Come and be part of it."], signoff: "Awaiting your presence" },
  { name: "Baby shower", match: /\b(baby shower|godh ?bharai|seemantham|dohale jevan|mom to be|mum to be)\b/i, base: "little-cloud", rsvp: true,
    kicker: "A little someone is on the way", title: (f) => (f.a ? `Baby Shower for ${f.a}` : "Baby Shower"), subtitle: "games, cake and tiny socks",
    messages: ["Join us for an afternoon of love, laughter and unsolicited advice before the little one arrives."], signoff: "Can't wait to see you" },
  { name: "Naming ceremony", match: /\b(naming ceremony|nam?a?karan|cradle ceremony|aqeeqah|christening|baptism|newborn|new baby|baby (boy|girl|announcement)|annaprashan)\b|नामकरण/i, base: "hello-world", rsvp: true,
    kicker: "Ten fingers, ten toes", title: (f) => (f.a ? `Welcome, ${f.a}` : "Welcome, Little One"), subtitle: "come and meet our new arrival",
    messages: ["Our hearts and our laundry basket are full. Please join us and bless the newest member of the family."], signoff: "With love, the new parents" },
  { name: "Birthday", match: /\b(birthday|b'?day|bday|turning \w+|turns \w+|sweet sixteen)\b|जन्मदिन/i, base: "balloon-room", rsvp: true,
    kicker: "You're invited", title: (f) => (f.a ? (f.age ? `${f.a} Turns ${f.age}` : `${f.a}'s Birthday`) : f.age ? `The Big ${f.age}` : "Birthday Party"), subtitle: "cake, music and good company",
    messages: ["There will be cake. There will be candles. All that's missing is you."], signoff: "See you there" },
  { name: "Housewarming", match: /\b(house ?warming|gr[iu]ha? ?pravesh\w*|gruhapravesh\w*|new (home|house|flat|apartment))\b|गृह प्रवेश/i, base: "new-keys", rsvp: true,
    kicker: "New keys, open door", title: () => "Our New Home", subtitle: "come and warm it with us",
    messages: ["The boxes are mostly unpacked and the kettle is on. Come and make the first memories here with us."], signoff: "Our door is open" },
  { name: "Diwali", match: /\b(diwali|deepavali|deepawali|dhanteras)\b|दिवाली|दीपावली/i, base: "deep-utsav", rsvp: false,
    kicker: "Shubh Deepavali", title: () => "Happy Diwali", subtitle: "light, sweets and good fortune",
    messages: ["May every lamp you light this year bring a little more warmth, luck and laughter through your door."], signoff: "With warm wishes" },
  { name: "Holi", match: /\b(holi|rangpanchami|dhulandi)\b|होली/i, base: "gulaal", rsvp: false,
    kicker: "Bura na mano", title: () => "Happy Holi", subtitle: "may your year be just as colourful",
    messages: ["Here's to loud colours, sticky fingers and laughing until the thandai runs out."], signoff: "Colourful wishes" },
  { name: "Eid", match: /\b(eid|ramadan|ramzan|iftar|bakrid)\b|ईद|عید|عيد/i, base: "eid-moon", rsvp: false,
    kicker: "The moon has been sighted", title: () => "Eid Mubarak", subtitle: "peace, plenty and good company",
    messages: ["May your home be full, your table be generous and your prayers be answered this Eid."], signoff: "Warm wishes to your family" },
  { name: "Christmas", match: /\b(christmas|xmas|x-mas|santa|yuletide)\b|क्रिसमस/i, base: "snowed-in", rsvp: false,
    kicker: "Season's greetings", title: () => "Merry Christmas", subtitle: "peace, joy and second helpings",
    messages: ["Wishing you a warm house, a full table and the people you love around it."], signoff: "With love" },
  { name: "New Year", match: /\b(new year'?s?|nye)\b|नया साल|नव वर्ष/i, base: "midnight-mile", rsvp: false,
    kicker: "Ten, nine, eight", title: () => "Happy New Year", subtitle: "a clean page and a good pen",
    messages: ["May the months ahead be kind, a little surprising and full of reasons to celebrate."], signoff: "Cheers to what's next" },
  { name: "Raksha Bandhan", match: /\b(rakhi|raksha ?bandhan|bhai dooj)\b|राखी|रक्षा/i, base: "ganpati", look: { opener: "ribbon", particle: "petals", music: "santoor" }, rsvp: false,
    kicker: "A thread that holds", title: () => "Happy Raksha Bandhan", subtitle: "to my first friend and worst rival",
    messages: ["Thank you for every secret kept, every fight forgotten and every last slice you (sometimes) shared."], signoff: "With love" },
  { name: "Makar Sankranti", match: /\b(makar sankranti|sankranti|uttarayan|kite (festival|party))\b|संक्रांति/i, base: "gulaal", look: { design: "mask", particle: "none", opener: "clouds" }, rsvp: false,
    kicker: "Kai po che!", title: () => "Happy Makar Sankranti", subtitle: "til, gud and a clear blue sky",
    messages: ["May your kite fly high, your manjha hold and your laddoos never run out."], signoff: "Warm wishes" },
  { name: "Independence Day", match: /\b(independence day|republic day|15(th)? august|26(th)? january)\b|स्वतंत्रता दिवस|गणतंत्र दिवस/i, base: "opening-night", look: { design: "mask", particle: "none", opener: "curtain", music: "patriot", font: "poster" }, rsvp: false,
    kicker: "Jai Hind", title: (f) => f.a || "Jai Hind", subtitle: "saffron, white and green",
    messages: ["To everyone who built it, and everyone who still does. Happy to share this country with you."], signoff: "With pride" },
  { name: "Lohri", match: /\b(lohri|bihu|baisakhi|vaisakhi)\b|लोहड़ी/i, base: "diwali-soiree", look: { opener: "flame", music: "dhol", font: "heritage" }, rsvp: false,
    kicker: "Bonfire, til and dhol", title: (f) => f.a || "Happy Harvest", subtitle: "wishing you warmth and plenty",
    messages: ["May the fire carry away the cold and leave behind sweetness, music and a good harvest."], signoff: "Warm wishes" },
  { name: "Navratri", match: /\b(navratri|navaratri|garba|dandiya|durga puja|dussehra)\b|नवरात्रि/i, base: "ganpati", look: { world: "diya", music: "garba", opener: "curtain", particle: "sparks" }, rsvp: false,
    kicker: "Nine nights, one circle", title: () => "Happy Navratri", subtitle: "dance till the dhol stops",
    messages: ["Wishing you nine nights of colour, courage and garba that never misses a beat."], signoff: "Jai Mata Di" },
  { name: "Puja", match: /\b(ganesh\w*|ganpati|puja|pooja|satyanarayan|katha|havan|onam|pongal|janmashtami|mahashivratri|bhajan|jagran)\b|पूजा|गणेश/i, base: "ganpati", rsvp: true,
    kicker: "With folded hands", title: () => "You're Invited to Our Puja", subtitle: "join us for aarti and prasad",
    messages: ["Please come with your family for darshan, aarti and prasad. Our door is open to you."], signoff: "With warm regards" },
  { name: "Mother's Day", match: /\bmother'?s day\b/i, base: "heart-letter", look: { particle: "petals" }, rsvp: false,
    kicker: "To the first home I knew", title: () => "Happy Mother's Day", subtitle: "thank you for everything, twice",
    messages: ["For the lunches, the lectures and the love. I noticed all of it, even when I didn't say so."], signoff: "Your favourite child" },
  { name: "Father's Day", match: /\bfather'?s day\b/i, base: "salt-air", look: { opener: "envelope", music: "romance" }, rsvp: false,
    kicker: "To the man with the toolkit", title: () => "Happy Father's Day", subtitle: "for every fix, lift and quiet nod",
    messages: ["You taught me how to check the tyres and how to keep a promise. Thank you for both."], signoff: "With love" },
  { name: "Love note", match: /\b(valentine'?s?|propos(e|al)|i love you|girlfriend|boyfriend|love (note|letter|card)|for my (wife|husband|partner))\b/i, base: "heart-letter", rsvp: false,
    kicker: "For you", title: (f) => (f.a ? `To ${f.a}, With Love` : "My Favourite Person"), subtitle: "still you, always you",
    messages: ["Thank you for the ordinary Tuesdays. They turned out to be the best part."], signoff: "Yours, always" },
  { name: "Graduation", match: /\b(graduat\w+|convocation|class of)\b/i, base: "caps-off", rsvp: true,
    kicker: "Caps in the air", title: (f) => (f.a ? `${f.a} Did It!` : "We Did It!"), subtitle: "a graduation celebration",
    messages: ["The late nights paid off. Come and help us celebrate a very proud day."], signoff: "See you there" },
  { name: "Farewell", match: /\b(farewell|goodbye|send ?off|leaving party|retire\w*)\b/i, base: "salt-air", look: { music: "lofi", particle: "sparks", font: "heritage" }, rsvp: true,
    kicker: "Not goodbye, just see you soon", title: (f) => (f.a ? `Farewell, ${f.a}` : "A Fond Farewell"), subtitle: "one last evening together",
    messages: ["Join us to swap stories, say thank you and send them off in style."], signoff: "With warm wishes" },
  { name: "Congratulations", match: /\b(congrat\w*|well done|promotion|achievement)\b/i, base: "caps-off", rsvp: false,
    kicker: "Take a bow", title: (f) => (f.a ? `Congratulations, ${f.a}!` : "Congratulations!"), subtitle: "you earned every bit of it",
    messages: ["Your hard work showed up for you today. We are so proud and not even slightly surprised."], signoff: "Onwards and upwards" },
  { name: "Launch event", match: /\b(launch\w*|inaugurat\w+|grand opening|opening (night|ceremony)|conference|summit|seminar|webinar|workshop|corporate|office party|annual day|gala|exhibition|product|store|shop|company|business)\b/i, base: "opening-night", rsvp: true,
    kicker: "You're on the list", title: (f) => f.a || "You're Invited", subtitle: "be there when the doors open",
    messages: ["Join us for a first look, a short talk and good conversation. We'd love to have you in the room."], signoff: "Come and see" },
  { name: "Match day", match: /\b(cricket|football|match (day|screening|party)|ipl|world cup|tournament|sports day|screening)\b/i, base: "caps-off", look: { design: "mask", world: "skyline", opener: "spotlight", particle: "confetti" }, rsvp: true,
    kicker: "Seats are filling up", title: (f) => f.a || "Match Day", subtitle: "big screen, bigger opinions",
    messages: ["Wear your colours and bring your lungs. We'll look after the snacks."], signoff: "See you at the toss" },
  { name: "Music night", match: /\b(music night|gig|open mic|jam session|karaoke|acoustic|concert|live music)\b/i, base: "opening-night", look: { design: "neon", opener: "spotlight", font: "deco", music: "qawwali" }, rsvp: true,
    kicker: "Live tonight", title: (f) => f.a || "Music Night", subtitle: "a small room and good songs",
    messages: ["Come early for a good seat and stay for the last song."], signoff: "Doors open early" },
  { name: "Bon voyage", match: /\b(bon voyage|safe travels|trip|moving abroad|going abroad|road ?trip|holiday with)\b/i, base: "salt-air", look: { design: "print", opener: "clouds", music: "lofi" }, rsvp: false,
    kicker: "Window seat, always", title: (f) => (f.a ? `Bon Voyage, ${f.a}` : "Bon Voyage"), subtitle: "send photos, not souvenirs",
    messages: ["Go and see all of it. We'll keep the kettle warm and want every story."], signoff: "Come back soon" },
  { name: "Pet party", match: /\b(pet party|puppy|dog'?s|cat'?s|gotcha day|paw)\b/i, base: "balloon-room", look: { design: "print", opener: "shutter", particle: "bubbles" }, rsvp: true,
    kicker: "Best paw forward", title: (f) => (f.a ? `${f.a}'s Party` : "A Very Good Party"), subtitle: "treats for guests of all sizes",
    messages: ["There will be snacks, belly rubs and at least one zoomie."], signoff: "Tails up" },
  { name: "Picnic", match: /\b(picnic|barbecue|bbq|camping|cook ?out|bonfire night)\b/i, base: "rose-gate", look: { design: "print", opener: "shutter", particle: "leaves" }, rsvp: true,
    kicker: "Blankets down", title: (f) => (f.a ? `${f.a}'s Picnic` : "Come for a Picnic"), subtitle: "good food, no walls",
    messages: ["Bring a blanket and something to share. We'll bring the rest."], signoff: "Rain or shine" },
  { name: "Party", match: /\b(party|get ?together|reunion|dinner|cocktails?|brunch|celebration|kitty|potluck)\b/i, base: "thirty-something", rsvp: true,
    kicker: "You're invited", title: (f) => (f.a ? `${f.a}'s Party` : "Let's Get Together"), subtitle: "good food, better company",
    messages: ["No occasion needed, but we found one anyway. Bring yourself and a good story."], signoff: "Be there" },
];

const GENERAL: Occasion = {
  name: "Celebration", match: /./, base: "rose-gate", rsvp: true,
  kicker: "You're invited", title: (f) => couple(f, "Let's Celebrate"), subtitle: "join us for a special day",
  messages: ["We would love to have you with us. Come as you are and stay as long as you like."], signoff: "With love",
};
/** Other designs that suit an occasion, so two people with the same brief don't get the same card. */
const ALSO: Record<string, string[]> = {
  Wedding: ["velvet-hour", "rose-gate"], Reception: ["rang-mahal", "silver-thread"], Engagement: ["velvet-hour", "heart-letter"], Nikah: ["eid-moon"], Anniversary: ["velvet-hour", "heart-letter", "rose-gate"],
  "Baby shower": ["hello-world"], "Naming ceremony": ["little-cloud"], Diwali: ["diwali-soiree"], Eid: ["noor"], "New Year": ["velvet-hour"], "Love note": ["rose-gate", "silver-thread"], "Mother's Day": ["silver-thread", "rose-gate"],
  "Thank you": ["silver-thread", "heart-letter"], "Get well soon": ["silver-thread", "little-cloud"], Graduation: ["midnight-mile"], Congratulations: ["midnight-mile", "opening-night"], "Launch event": ["velvet-hour", "midnight-mile"],
  Party: ["velvet-hour", "midnight-mile"], Celebration: ["silver-thread", "velvet-hour"], "Adult birthday": ["velvet-hour", "midnight-mile"],
};
const INVITES = /\b(invit\w*|party|join us|rsvp|event|host\w*|celebrat\w+ (at|on)|gathering|get ?together|milan|venue)\b/i;
const GREETS = /\b(greeting|wish(es|ing)?|e-?card for|wish card)\b/i;

/* ---------- vocabulary shared by "make a card" and "change this card" ---------- */

const WORLD_WORDS: [RegExp, World][] = [
  [/\b(beach|sea|ocean|coast|seaside|island|sunset)\b/i, "coast"],
  [/\b(snowy|snow scene|winter\w*|pine|cabin|aurora)\b/i, "snow"],
  [/\b(palace|haveli|mahal|fort|royal|rajasthani|mughal)\b/i, "palace"],
  [/\b(mosque|crescent|lanterns?|moonlit|arabian)\b/i, "mehfil"],
  [/\b(diyas?|lamps?|rangoli)\b/i, "diya"],
  [/\b(temple|mandap|banana lea(f|ves))\b/i, "mandap"],
  [/\b(church|chapel|stained glass|cathedral)\b/i, "chapel"],
  [/\b(balloons?|bunting)\b/i, "party"],
  [/\b(clouds?|dreamy|heaven\w*)\b/i, "clouds"],
  [/\b(art ?deco|gatsby|1920s?|black tie)\b/i, "deco"],
  [/\b(city|skyline|rooftop|fireworks?)\b/i, "skyline"],
  [/\b(gulaal|gulal|colou?r powder)\b/i, "holi"],
  [/\b(garden|floral|flowers|roses|meadow|botanical|greenery)\b/i, "garden"],
];
/** What the names are written on. */
const DESIGN_WORDS: [RegExp, Design][] = [
  [/\b(chalk ?board|black ?board|in chalk|chalk (letters|lettering|writing))\b/i, "chalk"],
  [/\b(rangoli|kolam|muggu|alpona)\b/i, "rangoli"],
  [/\b(zari|silk border|sar[ei]e? border|brocade|kanjivaram|kanchipuram|banarasi)\b/i, "zari"],
  [/\b(truck (art|paint\w*)|horn ok)\b/i, "truck"],
  [/\b((glazed|painted|blue|ceramic) tiles?|azulejos?|tiled wall)\b/i, "tiles"],
  [/\b(paper ?cut\w*|cut paper|layered paper)\b/i, "papercut"],
  [/\b(palm[- ]leaf|manuscript)\b/i, "leaf"],
  [/\b(block[- ]?print\w*|ajrakh|bagru|sanganeri)\b/i, "blockprint"],
  [/\bneon\b/i, "neon"],
  [/\b(newspaper|front page|breaking news)\b/i, "news"],
  [/\bmagazine\b/i, "magazine"],
  [/\bmarble\b/i, "marble"],
  [/\b(balloon letters?|foil balloons?|letter balloons?)\b/i, "balloons"],
  [/\b(embroider\w*|stitched|cross ?stitch|hoop)\b/i, "stitch"],
  [/\b((toy|wooden|building|alphabet|letter) blocks)\b/i, "blocks"],
  [/\b((written|names?|drawn|writing) (in|on) (the )?(wet )?sand)\b/i, "sand"],
  [/\b(marquee|cinema|movie|film night|letter ?board|theatre sign)\b/i, "marquee"],
  [/\b(letterpress|cotton (paper|card)|printed card|stationery)\b/i, "press"],
  [/\bpolaroids?\b/i, "print"],
  [/\b((handwritten|love|paper) (letter|note)|written by hand)\b/i, "letter"],
  [/\b(name ?plate|brass plate|front door)\b/i, "brass"],
  [/\b((flower|petal|marigold) letters|(names?|letters|write (it|them)|written|spelled|title) (in|out of|with|from) (marigolds?|(marigold |flower )?petals|flowers))\b/i, "petals"],
  [/\b((names?|letters|written|title) (in|with|made of) (flames?|fire|lamps|diyas))\b/i, "flames"],
  [/\b(playing cards?|taash|poker|card (night|game|party)|casino)\b/i, "court"],
  [/\b(powder letters|(names?|letters|title) (in|with|made of) (powder|gulaal|gulal|colou?rs?))\b/i, "powder"],
  [/\b((giant|huge|cut[- ]?out) (letters|type)|(photo|picture) inside the (letters|text|title))\b/i, "mask"],
  [/\b((frosted|fogged|foggy|misted|steamy) (glass|window)|written on (the )?(glass|window))\b/i, "frost"],
  [/\b(jaali|carved (screen|window)|arch window)\b/i, "window"],
  [/\b(gold(en)? (letters|lettering)|names? in gold)\b/i, "gilt"],
  [/\b((just|only|mostly) the (photo|picture)|photo untouched|quiet design)\b/i, "still"],
];
const OPENER_WORDS: [RegExp, Opener][] = [
  [/\bkites?\b/i, "kite"], [/\brakhi\b/i, "rakhi"], [/\b(matki|butter pot|clay pot|dahi handi)\b/i, "pot"], [/\b(flag (open\w*|unfurl\w*|hoist\w*)|unfurl\w*)\b/i, "flag"],
  [/\b(pook[ak]alam|flower carpet)\b/i, "pookalam"], [/\b(garlands?|(strings? of |hanging )marigolds?|toran)\b/i, "garland"], [/\b(chaniya|ghagra|lehenga|twirl\w*|spinning skirt)\b/i, "twirl"],
  [/\b(bonfire|embers?|burn(s|ing)? away)\b/i, "embers"], [/\bbanana lea(f|ves)\b/i, "bananaleaf"], [/\bsun ?rise\b/i, "sunrise"], [/\b(sieve|chh?an+i)\b/i, "sieve"],
  [/\bpalm[- ]leaf (book|pages?)\b/i, "palmleaf"], [/\b(dhol|dhak|drums?)\b/i, "drum"], [/\bstained[- ]glass\b/i, "panes"], [/\b(duster|wip(e|ing) the (black)?board)\b/i, "duster"],
  [/\b(aarti|arati|ring of lamps)\b/i, "aarti"], [/\btemple bells?\b/i, "bell"], [/\b(bangles?|chooriy?a+n?)\b/i, "bangles"], [/\bgold coins?\b/i, "coins"], [/\bstar tiles\b/i, "tiles"], [/\bchariot\b/i, "wheel"],
  [/\b(doors?|gates?)\b(?! ?(open )?at\b)/i, "doors"],
  [/\b(envelope|wax seal|(?<!folded )letter)\b/i, "envelope"],
  [/\b(curtains?|stage)\b/i, "curtain"],
  [/\b(ribbon|bow|gift ?(box|wrap)?|present box)\b/i, "ribbon"],
  [/\b(lotus|blooming|flower opens?|opening flower|petal by petal)\b/i, "bloom"],
  [/\b(flame|candle|lamp being lit|light(ing)? (a|the) (lamp|diya))\b/i, "flame"],
  [/\b(scroll|farmaan|unroll\w*|parchment)\b/i, "scroll"],
  [/\b(mist\w*|fog\w*|steamy|rainy) (window|glass)\b/i, "mist"],
  [/\bsparklers?\b/i, "sparkler"],
  [/\b(powder|gulaal|gulal|colou?r) (burst|explosion|cloud)|throw(ing|n)? (the )?colou?r\b/i, "powder"],
  [/\b(balloons (float\w*|fly\w*|ris\w*|lift\w*|let go|releas\w*)|(open\w*|start\w*) with (the )?balloons)\b/i, "balloons"],
  [/\b(shutter|camera|aperture)\b/i, "shutter"],
  [/\b(ripples?|touch the water)\b/i, "ripple"],
  [/\b(clouds (part|open|clear)\w*|part(ing)? (the )?clouds|(open\w*|start\w*) with (the )?clouds)\b/i, "clouds"],
  [/\bspotlights?\b/i, "spotlight"],
];
/** How a guest uncovers things. These phrases are taken out of the brief once read, so "brush the petals aside" doesn't also change what falls through the air. */
const NOTE_WORDS: [RegExp, Note][] = [
  [/\b(polaroid|instant (photo|camera|film))\b/i, "develop"],
  [/\b(folded (letter|note|paper)|unfold\w*)\b/i, "unfold"],
  [/\b(press and hold|hold to (read|reveal)|black and white to colou?r)\b/i, "hold"],
  [/\bword by word\b/i, "words"],
  [/\bwip(e|ing) (the |a )?(glass|window|mirror)\b/i, "mist"],
  [/\b(round window|peephole|porthole)\b/i, "lens"],
  [/\blamps? (for|to read) the (note|message)\b/i, "lamps"],
];
const DATE_WORDS: [RegExp, DateBy][] = [
  [/\b(scratch\w*|gold leaf)\b/i, "scratch"],
  [/\bpop\w* (the |some |three )?balloons?\b/i, "balloons"],
  [/\b(tear[- ]?off|tear(ing)?( the)? pages?|wall calendar|calendar pages?)\b/i, "tear"],
  [/\b(departure board|airport board|station board|split[- ]?flap|flip board)\b/i, "flaps"],
  [/\b(playing cards?|taash|poker|card (night|game|party)|turn (over )?(the )?cards)\b/i, "cards"],
  [/\b(ticket|admit one)\b/i, "ticket"],
  [/\b(rocket|date in fireworks|fireworks? (for|spell\w*) the date)\b/i, "rocket"],
  [/\b(brush\w* (the )?petals( aside| away)?|petals (aside|away|over the date))\b/i, "petals"],
  [/\blamps? for the date\b/i, "lamps"],
];
const SHOW_WORDS: [RegExp, Show][] = [
  [/\b(swipe|swiping|carousel|side ?ways)\b/i, "reel"],
  [/\b(stack of (cards|photos)|card stack)\b/i, "deck"],
  [/\b(pegged|clothes ?line|string of (photos|prints|lights)|fairy lights)\b/i, "string"],
  [/\b(arched windows?|jharokhas?)\b/i, "windows"],
];
function journeyIn(s: string): { rest: string; asked: { note?: Note; date?: DateBy; shows?: Show } } {
  let rest = s;
  const take = <T,>(table: [RegExp, T][]): T | undefined => {
    const hit = table.find(([re]) => re.test(rest));
    if (hit) rest = rest.replace(hit[0], " ");
    return hit?.[1];
  };
  const asked = { note: take(NOTE_WORDS), date: take(DATE_WORDS), shows: take(SHOW_WORDS) };
  return { rest, asked };
}
const MUSIC_WORDS: [RegExp, Music][] = [
  [/\b(no|without|remove|stop)( the| any)? music\b/i, "none"],
  [/\b(shehnai|shahnai)\b/i, "shehnai"],
  [/\b(nadas?waram|thavil|mangala vadyam)\b/i, "nadaswaram"],
  [/\b(veena|carnatic|mridangam)\b/i, "veena"],
  [/\b(chenda|melam)\b/i, "kerala"],
  [/\b(kuthu|parai)\b/i, "kuthu"],
  [/\b(dhak)\b/i, "dhak"],
  [/\b(baul|dotara)\b/i, "baul"],
  [/\b(garba|dandiya) (music|beat|tune)\b/i, "garba"],
  [/\b(dhol tasha|tasha)\b/i, "ganpati"],
  [/\b(choughada|sanai)\b/i, "choughada"],
  [/\b(brass band|baraat (band|music))\b/i, "baraat"],
  [/\b(qawwali)\b/i, "qawwali"],
  [/\b(sufi)\b/i, "sufi"],
  [/\b(kirtan|shabad|gurbani)\b/i, "shabad"],
  [/\b(aarti|temple) (music|bells|tune)\b/i, "aarti"],
  [/\b(lo-?fi|chill)\b/i, "lofi"],
  [/\b(afro|house music)\b/i, "afro"],
  [/\b(bhangra)\b/i, "bhangra"],
  [/\b(edm|club|dance music|dj)\b/i, "party"],
  [/\b(bansuri|flute|raag|raga|indian classical|tabla)\b/i, "raag"],
  [/\b(santoor|devotional)\b/i, "santoor"],
  [/\b(dhol|punjabi)\b/i, "dhol"],
  [/\b(oud|arabic|ghazal)\b/i, "oud"],
  [/\b(strings|violins?|cinematic|orchestra\w*)\b/i, "strings"],
  [/\bpiano\b/i, "piano"],
  [/\b(guitar|love (theme|song))\b/i, "romance"],
  [/\b(music ?box|lullaby)\b/i, "musicbox"],
  [/\b(bells|jingle)\b/i, "bells"],
  [/\b(jazz|lounge|smooth)\b/i, "lounge"],
  [/\b(pop|upbeat|peppy|energetic)\b/i, "pop"],
];
const FONT_WORDS: [RegExp, FontSet][] = [
  [/\b(calligraph\w+|cursive|script|handwritten|romantic font)\b/i, "romance"],
  [/\b(minimal\w*|modern|clean|sleek)\b/i, "modern"],
  [/\b(art ?deco|gatsby|retro|vintage)\b/i, "deco"],
  [/\b(cute|kids|rounded|bubbly)\b/i, "playful"],
  [/\b(bold (font|type|letters|text)|big letters|poster)\b/i, "poster"],
  [/\b(traditional|ethnic)\b/i, "heritage"],
  [/\b(regal|royal|roman capitals)\b/i, "regal"],
];
const PARTICLE_WORDS: [RegExp, Particle][] = [
  [/\b(marigold petals|marigolds?|genda)\b/i, "marigold"],
  [/\bpetals?\b/i, "petals"],
  [/\b(snowfall|falling snow|snowflakes?|add snow)\b/i, "snow"],
  [/\bconfetti\b/i, "confetti"],
  [/\b(sparks?|sparkles?|glitter|sparklers?|golden dust)\b/i, "sparks"],
  [/\bhearts\b/i, "hearts"],
  [/\bstars\b/i, "stars"],
  [/\bfalling leaves|autumn\b/i, "leaves"],
  [/\bbubbles\b/i, "bubbles"],
];
const FORMAT_WORDS: [RegExp, Format][] = [
  [/\b(square|1:1)\b/i, "1:1"],
  [/\b(4:5|portrait|instagram (post|feed)|feed post)\b/i, "4:5"],
  [/\b(9:16|story|vertical|reel|status)\b/i, "9:16"],
];
const find = <T,>(table: [RegExp, T][], s: string): T | undefined => table.find(([re]) => re.test(s))?.[1];

/** What a brief asks for by name, so other ideas for the same brief can respect it. */
export function wishes(brief: string) {
  const s = brief.replace(/["“][^"”]*["”]/g, " ");
  const words = journeyIn(s).rest;
  return { world: find(WORLD_WORDS, words), design: find(DESIGN_WORDS, s), opener: find(OPENER_WORDS, words), font: find(FONT_WORDS, words), colour: coloursIn(words).length > 0 };
}

/* ---------- colour ---------- */

const COLOURS: [RegExp, string][] = [
  [/\brose ?gold\b/i, "#c98a7d"], [/\broyal blue\b/i, "#2546b8"], [/\bnavy\b/i, "#14284f"], [/\bsky ?blue\b/i, "#6db7e8"], [/\bpowder blue\b/i, "#a9cbe0"],
  [/\bmidnight\b/i, "#111a3f"], [/\b(emerald|bottle green)\b/i, "#0f6b4f"], [/\bsage\b/i, "#8ea88a"], [/\bmint\b/i, "#8fd6b9"], [/\bolive\b/i, "#6f7340"],
  [/\b(teal|peacock)\b/i, "#0f6f78"], [/\bturquoise\b/i, "#2bb8b3"], [/\b(maroon|burgundy|wine)\b/i, "#6d1630"], [/\b(blush|baby pink|peach pink)\b/i, "#f2b9bd"],
  [/\b(rani|magenta|fuchsia|hot pink)\b/i, "#d4146b"], [/\b(lavender|lilac)\b/i, "#b7a1e0"], [/\b(plum|aubergine)\b/i, "#4d1d4b"], [/\b(coral)\b/i, "#ff7463"],
  [/\b(peach|apricot)\b/i, "#ffb48f"], [/\b(saffron|kesari)\b/i, "#ff8f1f"], [/\b(ivory|cream|off ?white|beige)\b/i, "#f1e6d2"], [/\bturmeric\b/i, "#f0b323"],
  [/\bred\b/i, "#b3122e"], [/\bpink\b/i, "#ee6f9a"], [/\borange\b/i, "#f57c1f"], [/\byellow\b/i, "#ffc93c"], [/\bgreen\b/i, "#2f8f5b"], [/\bblue\b/i, "#2f6fd0"],
  [/\b(purple|violet)\b/i, "#6b37a8"], [/\bbrown\b/i, "#7a4a2b"], [/\bblack\b/i, "#16131a"], [/\bwhite\b/i, "#f7f4ef"], [/\bgr[ae]y\b/i, "#808794"],
];
const METALS: [RegExp, string][] = [[/\brose ?gold\b/i, "#e0a793"], [/\bgold(en)?\b/i, "#e3b04b"], [/\bsilver\b/i, "#c9d1da"], [/\bcopper|bronze\b/i, "#c98452"]];

/** Colour words in the order they are written. */
function coloursIn(s: string): string[] {
  const hits: { at: number; hex: string }[] = [];
  for (const m of s.matchAll(/#[0-9a-f]{6}\b/gi)) hits.push({ at: m.index, hex: m[0].toLowerCase() });
  // "emerald green" and "navy blue" are one colour each
  let rest = s.replace(/\b(emerald|sage|mint|olive|navy|midnight|teal|peacock|maroon|wine|blush|coral|fuchsia|magenta|rani|saffron)( )(green|blue|red|pink|orange)\b/gi, (_, a: string, sp: string, g: string) => a + sp + " ".repeat(g.length));
  for (const [re, hex] of COLOURS) {
    const m = rest.match(re);
    if (m?.index === undefined) continue;
    hits.push({ at: m.index, hex });
    rest = rest.slice(0, m.index) + " ".repeat(m[0].length) + rest.slice(m.index + m[0].length);
  }
  return hits.sort((a, b) => a.at - b.at).map((h) => h.hex);
}

/** Build a full palette from one or two colours, keeping the scene's day or night mood. */
export function paletteFrom(main: string, accent: string | undefined, foil: string | undefined, dark: boolean, base: Palette): Palette {
  const lum = luminance(main);
  const near = accent ?? (lum > 0.6 ? "#d9a24a" : mix(main, "#ffb27a", 0.6));
  const strong = lum > 0.5 ? mix(main, "#2a1830", 0.72) : mix(main, "#0a0612", 0.5);
  const metal = foil ?? base.foil;
  // one colour named: pair it with cream and the metal, not with muddier versions of itself
  const bloom: Palette["bloom"] = !accent && lum <= 0.6 ? [mix(main, "#ffffff", 0.24), "#fbe6cf", metal] : [lum > 0.75 ? near : lum < 0.05 ? mix(main, near, 0.7) : mix(main, "#ffffff", 0.12), near, mix(near, "#ffffff", 0.72)];
  if (dark) {
    const root = lum > 0.4 ? mix(main, "#1a0f24", 0.7) : main;
    const sky: Palette["sky"] = [mix(root, "#04030a", 0.62), mix(root, "#07040f", 0.24), mix(root, near, 0.3)];
    return { sky, deep: mix(root, "#050308", 0.6), foil: metal, bloom, leaf: base.leaf, paper: "#fdf7ec", paperInk: readable(strong, "#fdf7ec", 7), ink: "#fff5e4" };
  }
  const root = lum < 0.25 ? mix(main, "#ffffff", 0.45) : main;
  const sky: Palette["sky"] = [mix(root, "#ffffff", 0.25), mix(root, "#ffffff", 0.62), mix(root, "#fffaf2", 0.86)];
  return { sky, deep: strong, foil: metal, bloom, leaf: base.leaf, paper: "#fffdf9", paperInk: readable(strong, "#fffdf9", 7), ink: readable(strong, sky[1], 6) };
}
const isDarkSky = (p: Palette) => luminance(mix(p.sky[0], p.sky[1], 0.7)) < 0.3;

/** Returns a new palette if the words ask for one. */
function recolour(s: string, base: Palette): Palette | null {
  const colours = coloursIn(s);
  const foil = find(METALS, s);
  const wantsDark = /\b(dark\w*|midnight|night|moody|black)\b/i.test(s);
  const wantsLight = /\b(light(er)?|bright\w*|pastel|airy|white|ivory|cream|soft)\b/i.test(s);
  if (!colours.length) {
    if (foil) return { ...base, foil };
    return null;
  }
  const dark = wantsDark ? true : wantsLight ? false : isDarkSky(base);
  return paletteFrom(colours[0], colours[1], foil, dark, base);
}
function shade(p: Palette, to: "#000000" | "#ffffff", k: number): Palette {
  const sky = p.sky.map((c) => mix(c, to, k)) as Palette["sky"];
  return { ...p, sky, deep: mix(p.deep, to, k * 0.5), ink: readable(p.ink, mix(sky[0], sky[1], 0.7), 5) };
}

/* ---------- facts ---------- */

const MONTH = "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const DATE_RES = [
  new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?(?: of)? ${MONTH}\\b,?(?: 20\\d{2})?`, "i"),
  new RegExp(`\\b${MONTH} \\d{1,2}(?:st|nd|rd|th)?\\b,?(?: 20\\d{2})?`, "i"),
  /\b20\d{2}-\d{1,2}-\d{1,2}\b/,
  /\b\d{1,2}[/.-]\d{1,2}[/.-]20\d{2}\b/,
];
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const long = (d: Date) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(d);

export function findDate(s: string, today = new Date()): { text: string; raw: string } | null {
  for (const re of DATE_RES) {
    const m = s.match(re);
    if (!m) continue;
    const dmy = m[0].match(/^(\d{1,2})[/.-](\d{1,2})[/.-](20\d{2})$/);
    const d = dmy ? new Date(+dmy[3], +dmy[2] - 1, +dmy[1]) : parseDate(m[0].replace(/ of /i, " "));
    if (d && !Number.isNaN(d.getTime())) return { text: long(d), raw: m[0] };
  }
  const soon = s.match(/\b(tomorrow|(?:this|next|coming) (sunday|monday|tuesday|wednesday|thursday|friday|saturday))\b/i);
  if (!soon) return null;
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (soon[2]) d.setDate(d.getDate() + ((DAYS.indexOf(soon[2].toLowerCase()) - d.getDay() + 7) % 7 || 7));
  else d.setDate(d.getDate() + 1);
  return { text: long(d), raw: soon[0] };
}
const CLOCK = "\\d{1,2}(?:[:.]\\d{2})? ?(?:am|pm|a\\.m\\.|p\\.m\\.)";
const TIME_RE = new RegExp(`\\b${CLOCK}(?: ?(?:to|-|–|till|until) ?(?:${CLOCK}|late|midnight|sunrise))?(?: onwards)?|\\b(?:noon|midnight)\\b(?: onwards)?|\\b\\d{1,2}:\\d{2}\\b`, "i");
export const findTime = (s: string) => s.match(TIME_RE)?.[0].trim() ?? "";

const PLACE_STOP = "(?= on | from | with | for | and | starting| featuring|[.;!?\\n]|$)";
const PLACE_RE = new RegExp(`\\b(?:at|venue(?: is|:)?)\\s+(?!\\d|noon|midnight|night|sunset|sunrise|least|all\\b)(.{3,90}?)${PLACE_STOP}`, "i");
const CITY_RE = /\bin ((?:[A-Z][\p{L}'-]+)(?:,? [A-Z][\p{L}'-]+){0,3})/u;
function findPlace(s: string): { venue: string; address: string } {
  const flat = s.replace(new RegExp(TIME_RE.source, "gi"), "").replace(/ {2,}/g, " ");
  const m = flat.match(PLACE_RE);
  let venue = "";
  let address = "";
  if (m) {
    const [head, ...tail] = m[1].split(/,| in (?=[A-Z])/).map((x) => x.trim()).filter(Boolean);
    venue = titled(head ?? "");
    // keep "Banjara Hills, Hyderabad", stop at ", 3 May" or ", balloons and confetti"
    const end = tail.findIndex((x) => !/^(\d+\S* )?[\p{Lu}\p{Lo}]/u.test(x) || findDate(x));
    address = (end < 0 ? tail : tail.slice(0, end)).join(", ");
  }
  const city = flat.match(CITY_RE)?.[1] ?? "";
  if (city && !address && !venue.includes(city) && !new RegExp(`^${MONTH}`, "i").test(city)) address = city;
  return { venue, address };
}

const NOT_NAMES = new RegExp(
  `^(?:${MONTH}|sunday|monday|tuesday|wednesday|thursday|friday|saturday|the|a|an|my|our|his|her|their|your|me|us|you|i|we|make|create|design|invite|invitation|wedding|marriage|birthday|engagement|party|diwali|holi|eid|christmas|new|year|happy|merry|mehendi|mehndi|haldi|sangeet|reception|nikah|walima|music|gold|golden|red|blue|green|pink|white|black|purple|royal|modern|friends?|family|families|love|dinner|dance|cake|games|food|drinks|traditional|elegant|beautiful|simple|kids|baby|boy|girl|mom|dad|mum|please|with|save|date|animated|video|card|ecard|greeting|save|house|home|flowers|petals|temple|palace|garden|beach|south|north|indian|hindu|muslim|christian|punjabi|tamil|fun|warm|cute)$`, "i");
const titled = (s: string) => (/\p{Lu}/u.test(s) ? s : s.replace(/(^|[\s-])(\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase())).trim();
const NAME = "\\p{Lu}[\\p{L}'’.-]+(?: \\p{Lu}[\\p{L}'’.-]+)?";
const okName = (s?: string) => !!s && s.split(" ").every((w) => !NOT_NAMES.test(w));

function findNames(s: string): { a: string; b: string } {
  for (const m of s.matchAll(new RegExp(`(${NAME})\\s*(?:&|\\+|\\band\\b|\\bweds\\b|\\baur\\b)\\s*(${NAME})`, "gu"))) {
    // "Mehendi and Sangeet" is not a couple; "Wedding of Priya and Rohan" is
    const a = m[1].split(" ").filter((w) => !NOT_NAMES.test(w)).join(" ");
    if (a && okName(m[2])) return { a, b: m[2] };
  }
  const low = s.match(/\b(?:of|for|between|names?:?)\s+(\p{L}{3,})\s+(?:and|&|weds|aur)\s+(\p{L}{3,})/iu);
  if (low && okName(low[1]) && okName(low[2])) return { a: titled(low[1]), b: titled(low[2]) };
  const hindi = s.match(/([\u0900-\u097f]{2,})\s+(?:और|एवं|संग)\s+([\u0900-\u097f]{2,})/);
  if (hindi) return { a: hindi[1], b: hindi[2] };
  const kin = "(?:son|daughter|friend|sister|brother|wife|husband|mother|father|mom|mum|dad|niece|nephew|cousin|boss|colleague|teacher|grandmother|grandfather|baby|dog|cat)";
  const elder = s.match(/\b(dad|mom|mum|papa|mummy|daddy|grandma|grandpa|nani|nana|dadi|dada)['’]s\b/i);
  if (elder) return { a: titled(elder[1].toLowerCase()), b: "" };
  const single =
    s.match(new RegExp(`\\b(?:named|called)\\s+(${NAME})`, "u")) ??
    s.match(new RegExp(`\\b${kin},?\\s+(${NAME})`, "u")) ??
    s.match(new RegExp(`(${NAME})['’]s\\b`, "u")) ??
    s.match(new RegExp(`(${NAME})\\s+(?:is turning|turns|turning|is getting|graduates|did it)`, "u")) ??
    s.match(new RegExp(`\\b(?:for|to|of|wish)\\s+(${NAME})`, "u")) ??
    s.match(new RegExp(`\\b${kin}\\s+(\\p{L}{3,})['’]s\\b`, "iu")) ??
    s.match(/\b(?:named|called)\s+(\p{L}{3,})/iu);
  if (single) {
    const a = single[1].replace(/['’]s$|\.$/, "");
    if (okName(a)) return { a: titled(a), b: "" };
  }
  return { a: "", b: "" };
}
const WORDS: Record<string, string> = { one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", sixteen: "16", eighteen: "18", twenty: "20", thirty: "30", forty: "40", fifty: "50", sixty: "60", first: "1", second: "2", third: "3", fifth: "5" };
function findAge(s: string): string {
  const m =
    s.match(/\b(\d{1,3})(?:st|nd|rd|th)?\s+(?:wedding\s+)?(?:birthday|b'?day|anniversary|years?)\b/i) ??
    s.match(/\bturn(?:s|ing|ed)?\s+(\d{1,3}|[a-z]+)\b/i) ??
    s.match(/\b(first|second|third|fifth|fiftieth|\w+ty)\s+(?:birthday|anniversary)\b/i);
  if (!m) return /\bsilver (jubilee|anniversary)\b/i.test(s) ? "25" : /\bgolden (jubilee|anniversary)\b/i.test(s) ? "50" : "";
  return WORDS[m[1].toLowerCase()] ?? (/^\d+$/.test(m[1]) && +m[1] > 0 && +m[1] < 121 ? m[1] : "");
}

const CEREMONIES: [RegExp, string][] = [
  [/\bmeh?e?ndi\b/i, "Mehendi"], [/\bhaldi\b/i, "Haldi"], [/\bsangeet\b/i, "Sangeet"], [/\bcocktails?\b/i, "Cocktails"], [/\bbaraat\b/i, "Baraat"],
  [/\bphera[s]?\b/i, "Pheras"], [/\bmuhurth?am\b/i, "Muhurtham"], [/\bnikah\b/i, "Nikah"], [/\b(walima|valima)\b/i, "Walima"], [/\bceremony\b/i, "Ceremony"],
  [/\breception\b/i, "Reception"], [/\bdinner\b/i, "Dinner"], [/\b(brunch|lunch)\b/i, "Lunch"], [/\baarti\b/i, "Aarti"], [/\bcake cutting\b/i, "Cake cutting"],
  [/\bkeynote\b/i, "Keynote"], [/\bnetworking\b/i, "Networking"], [/\bafter ?party\b/i, "Afterparty"],
];
function findEvents(s: string): CardEvent[] {
  const hits = CEREMONIES.flatMap(([re, name]) => {
    const m = s.match(re);
    return m?.index === undefined ? [] : [{ at: m.index, end: m.index + m[0].length, name }];
  }).sort((a, b) => a.at - b.at);
  if (hits.length < 2) return [];
  return hits.slice(0, 5).map((h, i) => {
    const part = s.slice(h.end, hits[i + 1]?.at ?? h.end + 90).split(/[;\n]|\. /)[0];
    const date = findDate(part);
    const short = date ? date.text.replace(/ 20\d{2}$/, "").replace(/^(\d+ \p{L}{3})\p{L}*/u, "$1") : "";
    return { name: h.name, when: [short, findTime(part)].filter(Boolean).join(", "), where: findPlace(part).venue };
  });
}
/** A quoted line in the brief is used word for word. */
const quoted = (s: string) => s.match(/["“]([^"”]{4,240})["”]/)?.[1] ?? "";
function hosts(s: string): string {
  const m = s.match(new RegExp(`\\b(?:from|by|hosted by|regards,?)\\s+((?:the\\s+)?${NAME}(?:\\s+(?:family|parivar))?|the \\p{L}+ family)`, "u"));
  return m && okName(m[1].replace(/^the /i, "").replace(/ (family|parivar)$/i, "")) ? `With love, ${m[1]}` : "";
}

/* ---------- make a card ---------- */

/**
 * Make a card from a brief. With a `seed` the design, the way in, the reveals and the
 * photographs are a fresh draw from what suits; without one the result is always the same.
 */
export function compose(prompt: string, seed?: number): { card: Card; note: string } {
  const s = prompt.replace(/\s+/g, " ").trim();
  const occ = OCCASIONS.find((o) => o.match.test(s)) ?? GENERAL;
  const adult = occ.name === "Birthday" && (+findAge(s) >= 14 || /\b(cocktail|drinks|rooftop|wife|husband|father|mother|dad|mom|boss)\b/i.test(s));
  const first = adult ? "thirty-something" : occ.base;
  const suits = [first, ...(ALSO[adult ? "Adult birthday" : occ.name] ?? [])];
  const base = templateById(seed ? shuffled(suits, rngFrom(`design${seed}`))[0] : first)!.card;
  const look = base === templateById(first)!.card ? occ.look : undefined;
  const f: Facts = { ...findNames(s), age: findAge(s) };
  const date = findDate(s);
  const place = findPlace(s);
  const { rest: words, asked } = journeyIn(s.replace(/["“][^"”]*["”]/g, " "));
  const opener = find(OPENER_WORDS, words);
  const design = find(DESIGN_WORDS, s);

  const world = find(WORLD_WORDS, words);
  const events = findEvents(s);
  const title = occ.title(f);
  const invite = INVITES.test(s) || !!(date && (place.venue || findTime(s))) || (occ.rsvp && !GREETS.test(s));
  const partyOf = !occ.rsvp && invite;
  const card: Card = {
    ...base,
    template: undefined,
    ...look,
    occasion: occ.name,
    world: world ?? look?.world ?? base.world,
    opener: opener ?? look?.opener ?? base.opener,
    design: design ?? look?.design ?? base.design,
    particle: find(PARTICLE_WORDS, words) ?? look?.particle ?? base.particle,
    font: find(FONT_WORDS, words) ?? look?.font ?? base.font,
    music: find(MUSIC_WORDS, words) ?? look?.music ?? base.music,
    format: find(FORMAT_WORDS, words) ?? "9:16",
    palette: recolour(words, base.palette) ?? (world && world !== base.world ? worldPalette(world) : base.palette),
    text: {
      kicker: occ.name === "Anniversary" && f.age ? `Their ${nth(f.age)} anniversary` : partyOf ? "You're invited" : occ.kicker,
      title: partyOf && /^happy |^merry |mubarak/i.test(title) ? title.replace(/^(happy|merry) /i, "").replace(/ mubarak/i, "") + " Celebration" : title,
      subtitle: partyOf ? "come and celebrate with us" : typeof occ.subtitle === "function" ? occ.subtitle(f) : occ.subtitle,
      message: quoted(s) || occ.messages[0],
      date: date?.text ?? "",
      time: findTime(events.length ? s.replace(/\b(mehe?ndi|haldi|sangeet|reception|cocktails?)\b.*/i, "") : s),
      venue: place.venue,
      address: place.address,
      signoff: hosts(s) || (partyOf ? "See you there" : occ.signoff),
      monogram: f.a ? monogramOf(f.b ? `${f.a} & ${f.b}` : f.a) : "",
    },
    events,
    rsvp: invite,
    photos: [],
    place: [],
    // the template's own opening picture suits its occasion, unless another scene was asked for
    backdrop: seed || look || (world && world !== base.world) ? undefined : base.backdrop,
    voice: undefined,
    tube: look || first !== base.template ? undefined : base.tube,
    seed: seed ?? base.seed,
  };
  // the material follows the day: names in sand need a sea, and a fresh draw may pick another that suits
  if (!design && (seed || !designsFor(card).includes(card.design))) card.design = seed ? newDesign(card, seed) : look?.design ?? designsFor(card)[0];
  if (seed) Object.assign(card, newJourney(card, seed, { opener, ...asked }));
  else card.journey = { ...base.journey, ...Object.fromEntries(Object.entries(asked).filter(([, v]) => v)) };
  if (!card.text.monogram) card.text.monogram = f.age || monogramOf(card.text.title);
  const missing = invite ? [!card.text.date && "a date", !card.text.venue && "a place", occ.title({ a: "", b: "", age: "" }) === title && /wedding|nikah|engage|birthday/i.test(occ.name) && "names"].filter(Boolean) : [];
  return {
    card: sanitizeCard(card, base),
    note: `Built as ${/^[AEIO]/.test(occ.name) ? "an" : "a"} ${/^(Diwali|Holi|Eid|Christmas|New Year|Raksha|Lohri|Navratri|South|Mother|Father)/.test(occ.name) ? occ.name : occ.name.toLowerCase()} ${invite ? "invitation" : "greeting"}.` + (missing.length ? ` Add ${missing.join(" and ")} in the Words tab or just tell me here.` : ""),
  };
}

/** A palette known to suit a scene, borrowed from the template that uses it. */
export function worldPalette(world: World): Palette {
  const id: Record<World, string> = {
    palace: "rang-mahal", garden: "rose-gate", mehfil: "noor", diya: "deep-utsav", mandap: "kalyanam", chapel: "vow-window", snow: "snowed-in",
    party: "balloon-room", clouds: "little-cloud", deco: "velvet-hour", skyline: "midnight-mile", holi: "gulaal", coast: "salt-air",
  };
  return templateById(id[world])!.card.palette;
}

/* ---------- change a card ---------- */

const FIELD: [RegExp, TextKey][] = [
  [/^(sub ?title|second line)$/i, "subtitle"], [/^(title|heading|headline|names?)$/i, "title"], [/^(kicker|top line|first line)$/i, "kicker"],
  [/^(message|note|text|wording)$/i, "message"], [/^date$/i, "date"], [/^time$/i, "time"], [/^(venue|place|location)$/i, "venue"],
  [/^address$/i, "address"], [/^(sign ?off|ending|closing line)$/i, "signoff"], [/^(monogram|initials)$/i, "monogram"],
];
const FIELD_NAMES = "sub ?title|second line|title|heading|headline|names?|kicker|top line|first line|message|note|text|wording|date|time|venue|place|location|address|sign ?off|ending|closing line|monogram|initials";
const field = (s: string) => FIELD.find(([re]) => re.test(s.trim()))?.[1];

/** Apply a plain-language change. `changed` is empty when nothing was understood. */
export function revise(card: Card, instruction: string, seed = newSeed()): { card: Card; changed: string[] } {
  const next: Card = structuredClone(card);
  const changed: string[] = [];
  let s = instruction.replace(/\s+/g, " ").trim();

  // wording first, and taken out of the text so "message to: blue skies" doesn't recolour the card
  const set = new RegExp(`\\b(${FIELD_NAMES})\\b\\s*(?:to|as|:|=|is|should be|should say|says?|into)\\s*(?:["“]([^"”]+)["”]|(.+?)(?=(?:,? and (?:make|change|set|use|the)\\b)|[;\\n]|$))`, "gi");
  s = s.replace(set, (whole, name: string, q: string | undefined, plain: string | undefined) => {
    const key = field(name);
    const value = (q ?? plain ?? "").trim().replace(/[.]$/, "");
    if (!key || !value) return whole;
    next.text[key] = key === "date" ? (findDate(value)?.text ?? value) : value;
    if (key === "title") next.text.monogram = monogramOf(value);
    changed.push(name.toLowerCase());
    return " ";
  });
  s = s.replace(new RegExp(`\\b(?:remove|delete|hide|drop|no|without)\\s+(?:the\\s+|any\\s+)?(${FIELD_NAMES}|events?|schedule|photos?|pictures?|rsvp|replies|particles|voice|narration|backdrop)\\b`, "gi"), (whole, what: string) => {
    const key = field(what);
    if (key && key !== "title") next.text[key] = "";
    else if (/event|schedule/i.test(what)) next.events = [];
    else if (/photo|picture/i.test(what)) next.photos = [];
    else if (/rsvp|repl/i.test(what)) next.rsvp = false;
    else if (/particle/i.test(what)) next.particle = "none";
    else if (/voice|narration/i.test(what)) next.voice = undefined;
    else if (/backdrop/i.test(what)) next.backdrop = undefined;
    else return whole;
    changed.push(`removed ${what.toLowerCase()}`);
    return " ";
  });

  s = s.replace(/\b(?:shuffle|change|swap|new|different|other|fresh)\s+(?:all\s+)?(?:of\s+)?(?:the\s+|my\s+|these\s+|some\s+)?(?:library\s+|background\s+)?(?:photo(?:graph)?s?|pictures?|images?)\b/gi, () => {
    next.seed = seed;
    if (isPhoto(next.backdrop)) next.backdrop = undefined;
    changed.push("photos");
    return " ";
  });
  s = s.replace(/\b(?:no|remove|without|drop|delete|hide)\s+(?:the\s+|any\s+)?3d(?:\s+(?:moment|scene|animation|part))?\b/gi, () => {
    next.moment = "none";
    changed.push("no 3D moment");
    return " ";
  });
  s = s.replace(/\b(?:surprise me|(?:something|do it|make it) (?:new|different|differently|else|unexpected)|(?:new|different|another) (?:opening|reveals?|way (?:in|to open)|journey|animations?))\b/gi, () => {
    Object.assign(next, newJourney(next, seed, {}, card.opener), { design: newDesign(next, seed, card.design) });
    changed.push("a new design, opening and reveals");
    return " ";
  });
  const design = find(DESIGN_WORDS, s);
  const { rest, asked } = journeyIn(s);
  s = rest;
  for (const [key, label] of [["note", "how the note opens"], ["date", "how the date is found"], ["shows", "how functions are laid out"]] as const) {
    const v = asked[key];
    if (!v || v === next.journey[key]) continue;
    next.journey = { ...next.journey, [key]: v };
    changed.push(label);
  }

  const world = find(WORLD_WORDS, s);
  if (world && world !== next.world) {
    next.world = world;
    next.backdrop = undefined;
    next.palette = worldPalette(world);
    if (!designsFor(next).includes(next.design)) next.design = newDesign(next, seed);
    changed.push("scene");
  }
  const swap = <K extends "design" | "opener" | "music" | "font" | "particle" | "format">(key: K, value: Card[K] | undefined, label: string) => {
    if (value === undefined || value === next[key]) return;
    next[key] = value;
    changed.push(label);
  };
  swap("design", design, "design");
  swap("opener", find(OPENER_WORDS, s), "opening");
  swap("music", find(MUSIC_WORDS, s), "music");
  swap("font", find(FONT_WORDS, s), "lettering");
  swap("particle", find(PARTICLE_WORDS, s), "particles");
  swap("format", find(FORMAT_WORDS, s), "size");
  const palette = recolour(s, next.palette);
  if (palette) {
    next.palette = palette;
    changed.push("colours");
  } else if (/\bdarker|moodier\b/i.test(s)) {
    next.palette = shade(next.palette, "#000000", 0.3);
    changed.push("darker colours");
  } else if (/\b(lighter|brighter|softer)\b/i.test(s)) {
    next.palette = shade(next.palette, "#ffffff", 0.28);
    changed.push("lighter colours");
  }
  const added = findEvents(s);
  const one = s.match(/\badd (?:an? )?(?:event|function|ceremony)?:?\s*(.+)/i);
  if (added.length) {
    next.events = added;
    changed.push("events");
  } else if (one && next.events.length < 5) {
    const hit = CEREMONIES.find(([re]) => re.test(one[1]));
    if (hit) {
      const date = findDate(one[1]);
      next.events.push({ name: hit[1], when: [date?.text.replace(/ 20\d{2}$/, ""), findTime(one[1])].filter(Boolean).join(", "), where: findPlace(one[1]).venue });
      changed.push("events");
    }
  }
  if (!changed.includes("events")) {
    const d = findDate(s);
    if (d && !changed.includes("date")) {
      next.text.date = d.text;
      changed.push("date");
    }
    const t = findTime(s);
    if (t && !changed.includes("time")) {
      next.text.time = t;
      changed.push("time");
    }
  }
  if (/\badd (an? )?(rsvp|repl)/i.test(s) && !next.rsvp) {
    next.rsvp = true;
    changed.push("RSVP");
  }
  return { card: sanitizeCard(next, card), changed };
}
