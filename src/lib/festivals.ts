/**
 * Every occasion people look for, by all the names they look for it under, and the
 * templates that suit it. The search, the "coming up" list and the built-in designer
 * all read this one list.
 *
 * Dates are for 2027, checked against Drik Panchang and national holiday lists. Those set
 * by the moon can fall a day either side from place to place.
 */
import { monogramOf, type Card } from "./card";
import { rules } from "./fill";
import { soundsOfDesign, soundsOfOccasion, type Sounds } from "./sounds";
import { TEMPLATES, templateById, type Template } from "./templates";

export const KINDS = { festival: "Festivals", special: "Special days", wedding: "Weddings", puja: "Pujas & ceremonies", family: "Family", birthday: "Birthdays", party: "Work & parties" } as const;
export type Kind = keyof typeof KINDS;
/** Kicker, headline, line under it, message, sign-off, and the headline once a name is given ("%" is the name). */
type Say = [string, string, string, string, string, string?];
export type Festival = {
  id: string; name: string; kind: Kind;
  /** Other names, spellings and scripts. */
  also: string[];
  where?: string;
  /** Month and day in 2027, "MM-DD". */
  on?: string;
  use: string[];
  say?: Say;
};

const list: Festival[] = [];
const add = (kind: Kind) => (name: string, also: string, where: string, on: string, use: string, say?: Say) =>
  list.push({ id: name.toLowerCase().normalize("NFD").replace(/['’\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-"), name, kind, also: also.split("|").filter(Boolean), ...(where && { where }), ...(on && { on }), use: use.split(" "), ...(say && { say }) });

/* ---------- festivals, through the year ---------- */
const f = add("festival");
f("New Year", "new years|new year's eve|nye|31st night|31 december|naya saal|नया साल|नव वर्ष", "", "01-01", "midnight-mile velvet-hour");
f("Bhogi", "bhogi pongal|bhogi mantalu|భోగి|போகி", "Andhra, Telangana, Tamil Nadu", "01-14", "lohri-night pongal-o-pongal", ["Bhogi Mantalu", "Happy Bhogi", "out with the old", "May everything worn out go into the fire, and everything good stay by the door.", "Warm wishes"]);
f("Lohri", "first lohri|lohadi|pehli lohri|लोहड़ी|ਲੋਹੜੀ", "Punjab, Haryana, Delhi", "01-13", "lohri-night");
f("Makar Sankranti", "sankranti|uttarayan|uttarayana|sankranthi|kite festival|khichdi parv|til sankrant|ghughuti|मकर संक्रांति|उत्तरायण|ઉત્તરાયણ|సంక్రాంతి|ಸಂಕ್ರಾಂತಿ", "All India", "01-15", "patang pongal-o-pongal");
f("Pongal", "thai pongal|surya pongal|tamil harvest festival|attukal pongala|பொங்கல்", "Tamil Nadu", "01-15", "pongal-o-pongal ugadi");
f("Mattu Pongal", "kanuma|cattle pongal|jallikattu|kaanum pongal|மாட்டுப் பொங்கல்|కనుమ", "Tamil Nadu, Andhra", "01-16", "pongal-o-pongal", ["Thank you, farmer", "Happy Mattu Pongal", "a garland for every horn", "For the animals who carry the harvest and the people who care for them. A day of rest well earned.", "With gratitude"]);
f("Magh Bihu", "bhogali bihu|uruka|মাঘ বিহু", "Assam", "01-15", "bihu-rang lohri-night", ["Bhogali Bihu", "Happy Magh Bihu", "meji, pitha and a full granary", "May the meji burn bright and the pitha plate never come back empty.", "With love from Assam"]);
f("Guru Gobind Singh Jayanti", "guru gobind singh gurpurab|dasam guru|prakash utsav|ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ", "Punjab", "01-15", "gurpurab", ["Dhan Guru Gobind Singh Ji", "Prakash Parv", "courage, service, humility", "May the Guru's courage walk with your family through the whole year.", "Waheguru ji ki fateh"]);
f("Thaipusam", "thai poosam|murugan|kavadi|தைப்பூசம்", "Tamil Nadu, Kerala", "01-22", "thrissur-pooram ram-navami", ["Vetrivel Muruganukku", "Thaipusam", "every step a prayer", "May Lord Murugan clear the road ahead and steady every foot that walks it.", "Arohara"]);
f("Shab-e-Barat", "shab e barat|shabe barat|mid shaban|shab e meraj|शब-ए-बारात|شب برات", "", "01-24", "milad iftar", ["A night of mercy", "Shab-e-Barat", "forgive, and be forgiven", "If I have hurt you this year, please forgive me. May your prayers tonight be heard.", "Remember me in your duas"]);
f("Losar", "ladakhi losar|tibetan new year|monlam|ལོ་གསར", "Ladakh, Sikkim, Arunachal", "02-07", "losar");
f("Vasant Panchami", "basant panchami|saraswati puja|saraswati pooja|sri panchami|hatey khori|वसंत पंचमी|बसंत पंचमी|সরস্বতী পূজা", "All India", "02-11", "basant");
f("Ratha Saptami", "rath saptami|surya jayanti|रथ सप्तमी", "All India", "02-13", "chhath pongal-o-pongal", ["Om Suryaya Namah", "Ratha Saptami", "the sun turns north", "May the sun's seven horses bring you health, light and a warm start to spring.", "With prayers"]);
f("Lui-Ngai-Ni", "lui ngai ni|naga seed sowing", "Manipur, Nagaland", "02-15", "hornbill", ["Seeds and songs", "Lui-Ngai-Ni", "the year's first sowing", "May every seed you put down this spring come up twice as strong.", "Warm wishes"]);
f("Guru Ravidas Jayanti", "ravidas jayanti|raidas|magha purnima|रविदास जयंती", "Punjab, UP, Haryana", "02-20", "guru-purnima gurpurab", ["Man changa to kathauti mein Ganga", "Ravidas Jayanti", "a clean heart is holy water", "Remembering the saint who found the sacred in honest work. Warm wishes to you and yours.", "With respect"]);
f("Iftar", "ramzan|ramadan|ramazan|roza iftar|dawat e iftar|sehri|iftar party|रमज़ान|रमजान|इफ्तार|رمضان|افطار", "", "02-09", "iftar milad");
f("Maha Shivratri", "mahashivratri|maha shivaratri|shivaratri|shivratri|mahadev|herath|महाशिवरात्रि|शिवरात्रि|மகா சிவராத்திரி|శివరాత్రి", "All India", "03-06", "mahadev");
f("Eid", "eid ul fitr|eid al fitr|eid mubarak|meethi eid|chand raat|ramzan eid|ईद|عید|عيد", "", "03-10", "eid-moon iftar");
f("Holika Dahan", "choti holi|chhoti holi|holika|kama dahanam|होलिका दहन", "North and West India", "03-21", "lohri-night gulaal", ["The night before colour", "Holika Dahan", "let it all go up in sparks", "May the fire take the year's bitterness and leave room for tomorrow's gulaal.", "Holi ki shubhkamnayein"]);
f("Navroz", "nowruz|navroze|jamshedi navroz|persian new year|irani new year|નવરોઝ", "Mumbai, Gujarat", "03-21", "navroz");
f("Palm Sunday", "", "Kerala, Goa", "03-21", "easter-light", ["Hosanna in the highest", "Palm Sunday", "a green branch at the door", "May the week ahead be a quiet and blessed one for your family.", "Peace be with you"]);
f("Holi", "dhulandi|dhuleti|rangwali holi|phagwah|lathmar holi|holi party|होली|হোলি|હોળી", "All India", "03-22", "gulaal janmashtami");
f("Dol Jatra", "dol purnima|basanta utsav|dola purnima|দোলযাত্রা", "Bengal, Odisha", "03-22", "gulaal", ["Basanta Utsav", "Shubho Dol Jatra", "abir first, questions later", "May spring find you with pink on your cheeks and a song half remembered.", "Bhalobasha"]);
f("Good Friday", "holy week|way of the cross|गुड फ्राइडे", "", "03-26", "good-friday");
f("Rang Panchami", "rangpanchami|रंग पंचमी", "Maharashtra, MP", "03-26", "gulaal", ["One more round", "Rang Panchami", "because once wasn't enough", "Five days later and there's still pink behind your ears. Come and add some more.", "Rangeen wishes"]);
f("Easter", "easter sunday|resurrection sunday|ईस्टर", "", "03-28", "easter-light");
f("Gudi Padwa", "gudhi padwa|gudi padva|marathi new year|samvatsar padvo|गुढी पाडवा|गुड़ी पड़वा", "Maharashtra, Goa", "04-07", "gudi-padwa ugadi");
f("Ugadi", "yugadi|telugu new year|kannada new year|ఉగాది|ಯುಗಾದಿ", "Andhra, Telangana, Karnataka", "04-07", "ugadi gudi-padwa");
f("Chaitra Navratri", "chaitra navaratri|ram navratri|vasant navratri|चैत्र नवरात्रि", "North India", "04-07", "jagran garba-raat", ["Jai Mata Di", "Chaitra Navratri", "nine days, nine forms", "May Maa bring your home strength, sweetness and a lamp that stays lit for all nine nights.", "Jai Mata Di"]);
f("Cheti Chand", "sindhi new year|jhulelal jayanti|चेटी चंड|چيٽي چنڊ", "Sindhi community", "04-07", "cheti-chand");
f("Sajibu Cheiraoba", "sajibu nongma panba|manipuri new year|meitei new year|cheiraoba", "Manipur", "04-07", "ugadi", ["Sajibu Nongma Panba", "Happy Cheiraoba", "climb high, begin well", "May you start the year with a shared meal and end it higher up the hill than you began.", "With warm wishes"]);
f("Navreh", "kashmiri new year|nav reh|नवरेह", "Kashmir", "04-07", "gudi-padwa losar", ["Navreh Mubarak", "Happy Navreh", "the thaal at first light", "Rice, walnuts, a pen and a flower. May the first thing you see bring you all of it.", "Navreh Poshte"]);
f("Gangaur", "gauri tritiya|गणगौर", "Rajasthan", "04-09", "teej", ["Gor gor gomti", "Gangaur", "sixteen days of Gauri", "May Isar and Gauri bless your home with love, colour and plenty of ghevar.", "Gangaur ri shubhkamnayein"]);
f("Sarhul", "sarna|सरहुल", "Jharkhand, Odisha", "04-09", "hornbill", ["The sal is in flower", "Happy Sarhul", "forest, rain and song", "May the sal blossom bring good rain, and may the forest outlive us all.", "Johar"]);
f("Baisakhi", "vaisakhi|khalsa sajna diwas|बैसाखी|ਵਿਸਾਖੀ", "Punjab, Haryana", "04-14", "baisakhi-mela");
f("Bihu", "bohag bihu|rongali bihu|assamese new year|kati bihu|বিহু|ৰঙালী বিহু", "Assam", "04-14", "bihu-rang");
f("Puthandu", "tamil new year|varusha pirappu|puthuvarudam|தமிழ் புத்தாண்டு|புத்தாண்டு", "Tamil Nadu", "04-14", "ugadi vishu-kani", ["Iniya Puthandu Vazthukal", "Happy Puthandu", "mango, neem and a fresh kolam", "May the first tray you see be full, and the year that follows it fuller.", "Vazthukal"]);
f("Pana Sankranti", "maha bishuba|odia new year|pana sankranti|ପଣା ସଂକ୍ରାନ୍ତି", "Odisha", "04-14", "rath-yatra pongal-o-pongal", ["Maha Bishuba Sankranti", "Happy Odia New Year", "bel pana for everyone", "May the new year be as cool as the first glass of pana and as sweet as the second.", "Nua barsara subhechha"]);
f("Vishu", "vishukkani|kerala new year|malayalam new year|വിഷു", "Kerala", "04-15", "vishu-kani onam");
f("Poila Boishakh", "pohela boishakh|bengali new year|naba barsha|noboborsho|shubho noboborsho|পয়লা বৈশাখ|নববর্ষ", "Bengal, Tripura", "04-15", "noboborsho");
f("Ram Navami", "rama navami|sri rama navami|ramnavmi|राम नवमी|శ్రీరామనవమి", "All India", "04-15", "ram-navami");
f("Mahavir Jayanti", "mahaveer jayanti|mahavir janma kalyanak|महावीर जयंती", "Jain community", "04-19", "mahavir");
f("Hanuman Jayanti", "hanuman janmotsav|hanuman jayanthi|हनुमान जयंती", "All India", "04-20", "hanuman");
f("Temple festival", "thrissur pooram|pooram|utsavam|ulsavam|temple utsav|jatra|theyyam|chithirai thiruvizha|തൃശ്ശൂർ പൂരം", "Kerala, South India", "", "thrissur-pooram ram-navami");
f("Akshaya Tritiya", "akha teej|akshay tritiya|parashurama jayanti|अक्षय तृतीया", "All India", "05-09", "dhanteras", ["A day without an end", "Akshaya Tritiya", "begin it today", "May whatever you start today keep growing, and whatever you give come back to you.", "Shubh Akshaya Tritiya"]);
f("Rabindra Jayanti", "rabindranath tagore jayanti|pochishe boishakh|tagore birthday|রবীন্দ্র জয়ন্তী", "Bengal", "05-09", "noboborsho music-night", ["Pochishe Boishakh", "Rabindra Jayanti", "songs, poems and white flowers", "Join us for an evening of Rabindrasangeet. Bring a poem, or just bring your ears.", "With love"]);
f("Basava Jayanti", "basaveshwara jayanti|ಬಸವ ಜಯಂತಿ", "Karnataka", "05-09", "mahavir guru-purnima", ["Kayakave Kailasa", "Basava Jayanti", "work is worship", "Remembering the one who told us that honest work is the shortest road to heaven.", "With respect"]);
f("Eid al-Adha", "bakrid|bakra eid|eid ul adha|eid ul zuha|bakr id|qurbani|hajj mubarak|बकरीद|عيد الأضحى|عید الاضحی", "", "05-17", "bakrid eid-moon");
f("Buddha Purnima", "buddha jayanti|vesak|vaisakha purnima|बुद्ध पूर्णिमा", "All India", "05-20", "buddha-purnima");
f("Raja Parba", "raja sankranti|mithuna sankranti|ରଜ ପର୍ବ", "Odisha", "06-14", "teej", ["Banaste dakila gaja", "Happy Raja", "swings up, work down", "Three days of swings, poda pitha and not lifting a finger. The earth is resting and so should you.", "Raja parba subhechha"]);
f("Vat Savitri", "vat purnima|vat savitri vrat|savitri brata|वट सावित्री", "Maharashtra, Bihar, Odisha", "", "teej karwa-chauth", ["Under the old banyan", "Vat Purnima", "seven rounds of white thread", "May your bond be as deep-rooted as the tree we tie it to.", "With love"]);
f("Muharram", "ashura|majlis|azadari|karbala|islamic new year|hijri new year|मुहर्रम|محرم", "", "06-15", "muharram");
f("Kabir Jayanti", "sant kabir|कबीर जयंती", "North India", "06-18", "guru-purnima", ["Dhai aakhar prem ka", "Kabir Jayanti", "two and a half letters of love", "May we read less into each other, and read that one word properly.", "With respect"]);
f("Rath Yatra", "jagannath rath yatra|ratha yatra|chariot festival|car festival|रथ यात्रा|ରଥଯାତ୍ରା", "Odisha, Gujarat, Bengal", "07-05", "rath-yatra");
f("Behdienkhlam", "", "Meghalaya", "07-12", "hornbill", ["Drive the dark away", "Behdienkhlam", "logs, mud and drums", "May sickness stay out, good rain come in, and your side win the mud football.", "Khublei"]);
f("Ashadhi Ekadashi", "ashadhi wari|pandharpur wari|vitthal|devshayani ekadashi|आषाढी एकादशी", "Maharashtra", "07-14", "ram-navami katha", ["Jai Hari Vitthal", "Ashadhi Ekadashi", "every road leads to Pandharpur", "May your feet stay strong, your voice stay loud and Vithoba stay close.", "Ram Krishna Hari"]);
f("Harela", "हरेला", "Uttarakhand", "07-16", "teej", ["Jee rayan, jaagi rayan", "Happy Harela", "plant one, then another", "Live long, stay green, and put at least one sapling in the ground today.", "With love from the hills"]);
f("Guru Purnima", "vyasa purnima|गुरु पूर्णिमा", "All India", "07-18", "guru-purnima");
f("Bonalu", "bonalu jatara|mahankali|బోనాలు", "Telangana", "08-01", "bathukamma thrissur-pooram", ["Amma bailellinado", "Happy Bonalu", "a pot for Mahankali", "May Amma accept the bonam, bless the house and keep the whole street safe.", "With devotion"]);
f("Teej", "hariyali teej|haryali teej|sawan|kajari teej|हरियाली तीज|तीज", "Rajasthan, UP, Haryana", "08-04", "teej mehendi");
f("Nag Panchami", "nagula panchami|naga panchami|नाग पंचमी", "All India", "08-06", "mahadev", ["Om Nagaya Namah", "Nag Panchami", "milk, turmeric and respect", "May every creature that shares our fields stay safe, and keep us safe in return.", "With prayers"]);
f("Varalakshmi Vratam", "varalakshmi pooja|varamahalakshmi|వరలక్ష్మీ వ్రతం|ವರಮಹಾಲಕ್ಷ್ಮಿ|வரலட்சுமி", "South India", "08-13", "lakshmi-puja ugadi", ["Vara Lakshmi, please come in", "Varalakshmi Vratam", "pasupu, kumkuma and a full plate", "Please come home for tamboolam and prasadam. The goddess is dressed and waiting.", "With folded hands"]);
f("Parsi New Year", "pateti|shahenshahi navroz|parsi navroz|પતેતી", "Mumbai, Gujarat", "08-15", "navroz", ["Navroz Mubarak", "Parsi New Year", "sali boti and second chances", "May your sev be sweet, your doorway be chalked and your year be a generous one.", "Sal Mubarak"]);
f("Milad-un-Nabi", "eid e milad|eid milad un nabi|mawlid|barawafat|12 rabi ul awwal|naat mehfil|मिलाद उन नबी|عید میلاد النبی", "", "08-15", "milad");
f("Raksha Bandhan", "rakhi|rakshabandhan|rakhee|rakhri|raksha bandan|narali purnima|avani avittam|jhulan purnima|राखी|रक्षाबंधन|रक्षा बंधन|રક્ષાબંધન", "All India", "08-17", "raksha-bandhan bhai-dooj");
f("Janmashtami", "krishna janmashtami|gokulashtami|sri krishna jayanti|janmastami|जन्माष्टमी|శ్రీకృష్ణ జన్మాష్టమి|ಕೃಷ್ಣ ಜನ್ಮಾಷ್ಟಮಿ", "All India", "08-25", "janmashtami");
f("Dahi Handi", "govinda|gopalkala|दही हंडी", "Maharashtra", "08-26", "janmashtami", ["Govinda ala re", "Dahi Handi", "seven tiers and one pot", "Come and shout for our pathak. Bring a towel. You will be standing under the water.", "Jai Shri Krishna"]);
f("Hartalika Teej", "gowri habba|gauri habba|hartalika|हरतालिका तीज|ಗೌರಿ ಹಬ್ಬ", "Maharashtra, Karnataka, Bihar", "09-03", "teej lakshmi-puja", ["For Gauri", "Hartalika Teej", "one fast, one long night of songs", "May Gauri and Shankar bless your home with patience, love and good company.", "With love"]);
f("Ganesh Chaturthi", "ganpati|ganeshotsav|vinayaka chaturthi|vinayaka chavithi|ganesh puja|ganesh utsav|गणेश चतुर्थी|गणपति|வினாயகர் சதுர்த்தி|వినాయక చవితి|ಗಣೇಶ ಚತುರ್ಥಿ", "All India", "09-04", "ganpati");
f("Samvatsari", "paryushan|michhami dukkadam|micchami dukkadam|das lakshan|kshamavani|संवत्सरी|मिच्छामि दुक्कडम्", "Jain community", "09-04", "mahavir", ["Michhami Dukkadam", "Forgive Me", "in thought, in word, in deed", "If I have hurt you, knowingly or not, I ask your forgiveness with folded hands.", "Michhami Dukkadam"]);
f("Nuakhai", "nuakhai juhar|navakhai|ନୂଆଖାଇ", "Western Odisha", "09-05", "pongal-o-pongal", ["Nuakhai Juhar", "Happy Nuakhai", "the first grain of the year", "First to Maa Samaleswari, then to the elders, then to everyone who can find a seat.", "Nuakhai Juhar"]);
f("Karam Puja", "karma puja|karam parab|करम पूजा", "Jharkhand, Chhattisgarh", "09-11", "hornbill", ["Karam Parab", "Happy Karam", "a branch, a drum, a whole night", "May the karam branch bring your family strength and your fields a good year.", "Johar"]);
f("Onam", "thiruvonam|ponnonam|onam sadhya|malayali festival|ഓണം|തിരുവോണം", "Kerala", "09-12", "onam vishu-kani");
f("Ganesh Visarjan", "anant chaturdashi|ananta chaturdashi|visarjan|गणेश विसर्जन|अनंत चतुर्दशी", "Maharashtra", "09-14", "ganpati", ["Pudhchya varshi lavkar ya", "Ganpati Visarjan", "see you next year, Bappa", "Walk with us to the water. Bring your voice, your dhol and something dry to wear after.", "Ganpati Bappa Morya"]);
f("Vishwakarma Puja", "vishwakarma jayanti|biswakarma puja|विश्वकर्मा पूजा", "Bengal, Bihar, Odisha", "09-17", "shop-opening katha", ["For the hands that build", "Vishwakarma Puja", "tools down, kites up", "Machines off, marigolds on. Please join the whole workshop for puja and lunch.", "With folded hands"]);
f("Mahalaya", "mahalaya amavasya|mahishasura mardini|debipaksha|মহালয়া", "Bengal", "09-29", "durga-puja", ["Ya devi sarvabhuteshu", "Shubho Mahalaya", "four in the morning, radio on", "The shiuli is falling and the clock has started. Maa is on her way home.", "Shubho Mahalaya"]);
f("Navratri", "navaratri|garba|garba night|dandiya|dandiya night|raas garba|sharad navratri|नवरात्रि|નવરાત્રી|ગરબા|நவராத்திரி", "All India", "09-30", "garba-raat durga-puja");
f("Navaratri Golu", "golu|kolu|bommai kolu|bommala koluvu|gombe habba|கொலு|బొమ్మల కొలువు", "Tamil Nadu, Andhra, Karnataka", "09-30", "lakshmi-puja arangetram", ["Nine steps of dolls", "Golu at Ours", "sundal, songs and small gods", "The dolls are out of their boxes and up on their steps. Come for a song and a cone of sundal.", "With love"]);
f("Durga Puja", "durga pujo|durgotsav|maha ashtami|saptami|sharodiya|pujo|sindoor khela|দুর্গা পূজা|दुर्गा पूजा", "Bengal, Assam, Odisha", "10-06", "durga-puja");
f("Bathukamma", "saddula bathukamma|engili pula|బతుకమ్మ", "Telangana", "10-07", "bathukamma");
f("Ayudha Puja", "ayudha pooja|saraswati pooja south|shastra puja|ஆயுத பூஜை|ಆಯುಧ ಪೂಜೆ|ఆయుధ పూజ", "South India", "10-08", "shop-opening", ["Polished and garlanded", "Ayudha Puja", "every tool gets a day off", "Books shut, engines washed, lemons under the tyres. Please join us for puja and sundal.", "With folded hands"]);
f("Dussehra", "dasara|dasera|vijayadashami|vijaya dashami|ravan dahan|ramlila|mysore dasara|kullu dussehra|दशहरा|विजयादशमी|ದಸರಾ|దసరా", "All India", "10-09", "dussehra");
f("Valmiki Jayanti", "pargat diwas|maharishi valmiki|वाल्मीकि जयंती", "North India", "10-15", "ram-navami", ["The first poet", "Valmiki Jayanti", "a life can turn its page", "Remembering the one who gave us the Ramayana, and proof that anyone can begin again.", "With respect"]);
f("Sharad Purnima", "kojagari|kojagiri|kojagari lakshmi puja|lokkhi pujo|raas purnima|শরৎ পূর্ণিমা|कोजागिरी|शरद पूर्णिमा", "Bengal, Maharashtra", "10-15", "lakshmi-puja karwa-chauth", ["Who is awake?", "Kojagari Purnima", "kheer under a full moon", "Keep a lamp at the window and a bowl on the terrace. She only visits those who stay up.", "With love"]);
f("Karwa Chauth", "karva chauth|karwachauth|करवा चौथ", "North India", "10-18", "karwa-chauth");
f("Ahoi Ashtami", "अहोई अष्टमी", "North India", "10-22", "karwa-chauth", ["For our children", "Ahoi Ashtami", "until the first star", "May every mother's fast be answered and every child's laughter fill the house.", "With love"]);
f("Dhanteras", "dhantrayodashi|dhanatrayodashi|dhanvantari jayanti|धनतेरस", "All India", "10-27", "dhanteras lakshmi-puja");
f("Kali Puja", "shyama puja|kali pujo|কালী পূজা|काली पूजा", "Bengal, Assam, Odisha", "10-28", "durga-puja deep-utsav", ["Jai Maa Kali", "Kali Puja", "a hundred and eight hibiscus", "May Maa take away every fear and leave the lamps burning. Join us through the night for puja and bhog.", "Joy Maa Kali"]);
f("Choti Diwali", "naraka chaturdashi|narak chaturdashi|roop chaudas|chhoti diwali|नरक चतुर्दशी|छोटी दिवाली", "All India", "10-28", "deep-utsav", ["Shubh Naraka Chaturdashi", "Choti Diwali", "the first of the lamps", "An early bath, a little oil and the first row of lamps. May tonight sweep the dark out of every corner.", "With love"]);
f("Diwali", "deepavali|deepawali|divali|dipawali|shubh deepavali|festival of lights|दिवाली|दीपावली|தீபாவளி|దీపావళి|ದೀಪಾವಳಿ|দীপাবলি|દિવાળી", "All India", "10-29", "deep-utsav lakshmi-puja dhanteras diwali-soiree");
f("Diwali party", "diwali card party|taash party|teen patti|diwali bash|diwali dinner|card night|poker night", "", "10-28", "diwali-soiree deep-utsav");
f("Lakshmi Puja", "laxmi puja|lakshmi pujan|laxmi pujan|diwali puja|chopda pujan|लक्ष्मी पूजा|लक्ष्मी पूजन", "All India", "10-29", "lakshmi-puja dhanteras");
f("Govardhan Puja", "annakut|annakoot|bali pratipada|padwa diwali|गोवर्धन पूजा|अन्नकूट", "North and West India", "10-30", "katha janmashtami", ["Shri Govardhan Maharaj", "Annakut", "fifty-six dishes, one hill", "Please join us for darshan of the chappan bhog. Yes, there is a queue. Yes, it is worth it.", "Jai Shri Krishna"]);
f("Gujarati New Year", "bestu varas|nutan varsh|saal mubarak|vikram samvat|બેસતું વર્ષ|નૂતન વર્ષ", "Gujarat", "10-30", "dhanteras navroz", ["Nutan Varshabhinandan", "Saal Mubarak", "new books, old blessings", "May the new ledger open with shubh labh and close with more of the same.", "Saal Mubarak"]);
f("Bhai Dooj", "bhaidooj|bhaiya dooj|bhau beej|bhaubij|bhai phonta|bhai tika|भाई दूज|भाऊबीज|ভাইফোঁটা", "All India", "10-31", "bhai-dooj raksha-bandhan");
f("Ningol Chakkouba", "ningol chakouba", "Manipur", "10-31", "bhai-dooj", ["Sisters, come home", "Ningol Chakkouba", "your plate is waiting", "The fish is bought, your old room is swept and the brothers are cooking. Come home for lunch.", "With love, your brothers"]);
f("Chavang Kut", "kut festival|kuki chin", "Manipur, Mizoram", "11-01", "hornbill", ["Thanks for the harvest", "Chavang Kut", "gongs, dance and new rice", "The rice is in and the gongs are out. Come and give thanks with us the loud way.", "Warm wishes"]);
f("Chhath Puja", "chhat puja|chhath parva|surya shashthi|dala chhath|chaiti chhath|छठ पूजा|छठ", "Bihar, Jharkhand, UP", "11-04", "chhath");
f("Tulsi Vivah", "dev uthani ekadashi|devutthana|तुलसी विवाह", "North and West India", "11-11", "katha", ["The first wedding of the season", "Tulsi Vivah", "sugarcane mandap, tiny bride", "The tulsi is in red and the groom is a shaligram. Please come and throw some akshata.", "With folded hands"]);
f("Wangala", "hundred drums", "Meghalaya", "11-12", "hornbill bihu-rang", ["A hundred drums", "Wangala", "for Misi Saljong", "The harvest is home. May the drums carry our thanks up and bring good sun back down.", "Warm wishes"]);
f("Dev Deepawali", "dev diwali|kartik purnima|boita bandana|tripuri purnima|देव दीपावली|ବୋଇତ ବନ୍ଦାଣ", "Varanasi, Odisha", "11-13", "deep-utsav chhath", ["The gods come down to bathe", "Dev Deepawali", "a lamp for every step of the ghat", "May the river carry your lamp a long way, and your worries even further.", "Har Har Gange"]);
f("Gurpurab", "guru nanak jayanti|guru nanak gurpurab|gurupurab|prakash parv|nanak jayanti|गुरु नानक जयंती|गुरुपर्व|ਗੁਰਪੁਰਬ|ਗੁਰੂ ਨਾਨਕ", "Punjab", "11-14", "gurpurab");
f("Seng Kut Snem", "khasi new year", "Meghalaya", "11-23", "hornbill", ["Seng Kut Snem", "Khasi New Year", "turban, drum and open ground", "May the new year keep our songs, our hills and our stories standing tall.", "Khublei"]);
f("Hill festival", "hornbill festival|nagaland|sekrenyi|moatsu|chapchar kut|ziro|dree|nyokum|solung|north east festival", "Nagaland and the North East", "12-01", "hornbill");
f("Feast of St Francis Xavier", "goa feast|old goa feast|novena|parish feast|church feast|feast day", "Goa", "12-03", "easter-light star-street", ["Viva São Francisco", "Parish Feast", "mass, procession, sorpotel", "High Mass first, then the brass band, then lunch that lasts till evening. All are welcome.", "Peace be with you"]);
f("Gita Jayanti", "geeta jayanti|mokshada ekadashi|गीता जयंती", "All India", "", "ram-navami katha", ["Karmanye vadhikaraste", "Gita Jayanti", "do the work, let go of the rest", "Join us to read the eighteen chapters together, a few lines each.", "Jai Shri Krishna"]);
f("Guru Ghasidas Jayanti", "satnami|गुरु घासीदास जयंती", "Chhattisgarh", "12-18", "guru-purnima", ["Manke manke ek saman", "Guru Ghasidas Jayanti", "all people are one", "May truth stay simple and people stay equal. Warm wishes to your family.", "Satnam"]);
f("Christmas", "merry christmas|xmas|bada din|santa|yuletide|क्रिसमस|ക്രിസ്മസ്", "", "12-25", "snowed-in star-street");
f("Christmas party", "christmas eve|christmas dinner|carol night|carol singing|secret santa|midnight mass|office christmas", "", "12-24", "star-street snowed-in");
f("Losoong", "namsoong|sikkimese new year|bhutia new year|ladakh losar", "Sikkim", "12-28", "losar", ["Tashi Delek", "Happy Losoong", "the harvest is in", "May the dancers chase off the old year and the chhang keep the new one warm.", "Tashi Delek"]);

/* ---------- national and special days ---------- */
const d = add("special");
d("National Youth Day", "vivekananda jayanti|swami vivekananda|yuva diwas|युवा दिवस", "", "01-12", "guru-purnima", ["Arise, awake", "Vivekananda Jayanti", "and stop not", "To everyone young enough to try and stubborn enough to keep at it.", "With respect"]);
d("Netaji Jayanti", "subhas chandra bose|parakram diwas|नेताजी जयंती", "", "01-23", "tiranga", ["Parakram Diwas", "Netaji Jayanti", "courage has a birthday", "Remembering the man who asked a country to stand up, and watched it do so.", "Jai Hind"]);
d("Republic Day", "26 january|26th january|gantantra diwas|flag hoisting january|गणतंत्र दिवस", "", "01-26", "tiranga azaadi");
d("Valentine's Day", "valentine|valentines|valentine day|date night|14 february|propose day|be my valentine", "", "02-14", "valentine heart-letter");
d("Shivaji Jayanti", "shiv jayanti|chhatrapati shivaji maharaj|शिव जयंती|शिवाजी जयंती", "Maharashtra", "02-19", "azaadi", ["Jai Bhavani, Jai Shivaji", "Shiv Jayanti", "three hundred forts of courage", "Join the morning procession with the dhol tasha, then the powada in the square.", "Jai Maharashtra"]);
d("Women's Day", "womens day|international womens day|mahila diwas|8 march|महिला दिवस", "", "03-08", "nari");
d("Ambedkar Jayanti", "babasaheb|bhim jayanti|14 april|आंबेडकर जयंती|अंबेडकर जयंती", "", "04-14", "tiranga", ["Educate, agitate, organise", "Ambedkar Jayanti", "the pen that wrote us equal", "Remembering Babasaheb, and the work he left for the rest of us to finish.", "Jai Bhim"]);
d("Maharashtra Day", "labour day|may day|gujarat day|maharashtra din|kamgar din|महाराष्ट्र दिन", "", "05-01", "gudi-padwa", ["1 May", "Maharashtra Day", "to those who built it by hand", "For the state that works, and for the people who do the work. Enjoy the day off.", "Jai Maharashtra"]);
d("Mother's Day", "mothers day|mom day|maa|mummy|amma|aai|मातृ दिवस|मदर्स डे", "", "05-09", "mothers-day heart-letter");
d("Father's Day", "fathers day|papa|daddy|dad day|appa|baba|पिता दिवस|फादर्स डे", "", "06-20", "fathers-day");
d("Yoga Day", "international yoga day|yog diwas|21 june|योग दिवस", "", "06-21", "buddha-purnima sports-day", ["21 June", "Yoga Day", "roll it out, breathe in", "Come before the sun does. Bring a mat and an empty stomach. Beginners in the front.", "Breathe easy"]);
d("Kargil Vijay Diwas", "vijay diwas|armed forces day|army day|martyrs day|कारगिल विजय दिवस", "", "07-26", "tiranga", ["For those on the ridge", "Vijay Diwas", "so that we could sleep", "Two minutes of silence, and a lifetime of thanks.", "Jai Hind"]);
d("Friendship Day", "happy friendship day|best friend|dosti|bff|मित्रता दिवस|फ्रेंडशिप डे", "", "08-01", "friendship-day");
d("Independence Day", "15 august|15th august|swatantrata diwas|azadi|flag hoisting|स्वतंत्रता दिवस|सुतंत्रता", "", "08-15", "azaadi tiranga");
d("Teachers' Day", "teachers day|teacher's day|shikshak diwas|5 september|thank you teacher|शिक्षक दिवस", "", "09-05", "teachers-day guru-purnima");
d("Hindi Diwas", "hindi day|हिंदी दिवस|हिन्दी दिवस", "", "09-14", "teachers-day", ["चौदह सितंबर", "हिंदी दिवस", "अपनी भाषा, अपनी बात", "कविता, कहानी और एक प्याला चाय। आइए, आज मन की बात मन की भाषा में करें।", "सादर"]);
d("Daughters' Day", "daughters day|beti|girl child day|बेटी दिवस", "", "09-26", "nari mothers-day", ["For our girl", "Daughters' Day", "louder, please", "You asked why a hundred times a day. Never stop. We are still looking up the answers.", "Your biggest fans"]);
d("Gandhi Jayanti", "2 october|bapu|mahatma gandhi|गांधी जयंती", "", "10-02", "tiranga guru-purnima", ["2 October", "Gandhi Jayanti", "be the change, then keep at it", "One small honest thing today. He would have called that plenty.", "With respect"]);
d("Karnataka Rajyotsava", "kannada rajyotsava|kerala piravi|state day|statehood day|ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ|കേരളപ്പിറവി", "", "11-01", "ugadi", ["1 November", "Happy Rajyotsava", "one language, a hundred accents", "For the songs, the coffee and the words that have no translation.", "With pride"]);
d("Children's Day", "childrens day|bal diwas|14 november|kids day|बाल दिवस", "", "11-14", "childrens-day balloon-room");
d("Men's Day", "mens day|international mens day", "", "11-19", "fathers-day", ["Special edition", "Local Men Appreciated", "sources confirm they needed it", "For the quiet ones who fix it, carry it and say it's nothing. It isn't nothing.", "With thanks"]);
d("Constitution Day", "samvidhan diwas|26 november|national law day|संविधान दिवस", "", "11-26", "tiranga", ["26 November", "Constitution Day", "we, the people", "Read the Preamble aloud today. It takes one minute and it still gives goosebumps.", "Jai Hind"]);
d("Love note", "love letter|i love you|missing you|miss you|sorry|propose|for my wife|for my husband|girlfriend|boyfriend|पिया|प्यार", "", "", "heart-letter valentine");
d("Thank you", "thanks|gratitude|thank you card|shukriya|dhanyavaad|धन्यवाद", "", "", "mothers-day heart-letter", ["A small note", "Thank You", "from the bottom of our hearts", "For your time, your warmth and your kindness. It meant more than a few words can say.", "With gratitude"]);
d("Get well soon", "get well|speedy recovery|feel better", "", "", "mothers-day", ["Thinking of you", "Get Well Soon", "take all the time you need", "Sending soup, sunshine and a very large hug. Everything else can wait.", "With love"]);
d("Congratulations", "congrats|well done|promotion|new job|result|badhai|बधाई", "", "", "caps-off midnight-mile", ["Take a bow", "Congratulations!", "you earned every bit of it", "Your hard work showed up for you today. We are so proud and not even slightly surprised.", "Onwards and upwards"]);

/* ---------- weddings and their functions ---------- */
const w = add("wedding");
w("Wedding", "marriage|shaadi|shadi|vivah|weds|wedding invitation|hindu wedding|lagna patrika|shubh vivah|शादी|विवाह|திருமணம்|పెళ్లి|ಮದುವೆ|বিয়ে|લગ્ન", "", "", "rang-mahal kalyanam shubh-lagna shubho-bibaho anand-karaj vow-window salt-air velvet-hour");
w("South Indian wedding", "kalyanam|muhurtham|tamil wedding|telugu wedding|pelli|kannada wedding|maduve|malayali wedding|kerala wedding|iyer wedding|iyengar wedding|கல்யாணம்|పెళ్లి పత్రిక|വിവാഹം", "", "", "kalyanam rang-mahal");
w("Rajasthani wedding", "royal wedding|marwari wedding|rajput wedding|palace wedding|haveli wedding|sindhi wedding|north indian wedding", "", "", "rang-mahal velvet-hour");
w("Marathi wedding", "maharashtrian wedding|lagna|gujarati wedding|lagan|konkani wedding|लग्न|लग्नपत्रिका", "", "", "shubh-lagna rang-mahal");
w("Bengali wedding", "biye|bibaho|boubhat|odia wedding|assamese wedding|bahaghara|শুভ বিবাহ|বৌভাত", "", "", "shubho-bibaho rang-mahal");
w("Anand Karaj", "sikh wedding|punjabi wedding|gurdwara wedding|laavan|ਆਨੰਦ ਕਾਰਜ", "", "", "anand-karaj");
w("Nikah", "nikaah|muslim wedding|nikkah|shaadi khana|निकाह|نکاح", "", "", "noor walima");
w("Walima", "valima|dawat e walima|muslim reception|वलीमा|ولیمہ", "", "", "walima noor");
w("Church wedding", "christian wedding|catholic wedding|white wedding|holy matrimony|goan wedding|roce", "", "", "vow-window silver-thread");
w("Destination wedding", "beach wedding|goa wedding|sea wedding|island wedding", "", "", "salt-air vow-window");
w("Engagement", "ring ceremony|sagai|mangni|nischitartham|nichayathartham|nischaya|sakharpuda|engaged|सगाई|நிச்சயதார்த்தம்|నిశ్చితార్థం", "", "", "rose-gate roka");
w("Roka", "tilak|rokka|shagun|chunni ceremony|thaka|vagdan|gol dhana|misri|रोका|तिलक", "", "", "roka rose-gate");
w("Haldi", "pithi|ubtan|gaye holud|mangala snanam|pellikuthuru|halad|haldi ceremony|हल्दी|హల్దీ|গায়ে হলুদ", "", "", "haldi");
w("Mehendi", "mehndi|mehandi|henna|mehendi night|मेहंदी|مہندی", "", "", "mehendi teej");
w("Chooda ceremony", "choora|chura|bangle ceremony|kangan|चूड़ा", "", "", "mehendi", ["Red, white and eyes shut", "Chooda for Simran", "no peeking till the veil goes on", "Milk, petals and twenty-one bangles from her mama. Come and bless her wrists.", "With love, the family", "Chooda for %"]);
w("Sangeet", "sangeet night|ladies sangeet|musical night|संगीत|సంగీత్", "", "", "sangeet garba-raat");
w("Cocktail night", "cocktail party|cocktails|bachelor party|bachelorette|hen party|stag night|after party", "", "", "reunion velvet-hour", ["Dress code: trouble", "Cocktail Night", "one drink, then the dance floor", "No speeches, no schedule, no excuses. Wear something that moves.", "See you at the bar", "Cocktails with %"]);
w("Reception", "wedding reception|reception party|swagat samaroh|रिसेप्शन|स्वागत समारोह", "", "", "velvet-hour walima");
w("Save the date", "save our date", "", "", "rose-gate salt-air");

/* ---------- family ---------- */
const m = add("family");
m("Baby shower", "gender reveal|mom to be|mum to be|baby on the way", "", "", "little-cloud godh-bharai");
m("Godh bharai", "godbharai|seemantham|seemantam|shrimant|simantham|valaikappu|valaikaapu|dohale jevan|shaadh|sreemantham|गोद भराई|सीमंत|வளைகாப்பு|శ్రీమంతం", "", "", "godh-bharai little-cloud");
m("Naming ceremony", "namkaran|naamkaran|namakarana|barsala|noolukettu|baby naming|baby announcement|newborn|नामकरण|బారసాల", "", "", "hello-world little-cloud");
m("Cradle ceremony", "cradle function|thottil|oonjal|uyyala|palna|झूला|పారాణి|ఊయల", "", "", "little-cloud hello-world", ["Rock me gently", "Advika's Cradle Ceremony", "one tiny person, one new swing", "The cradle is up and the lullabies are ready. Come and give it the first push.", "With love, the family", "%'s Cradle Ceremony"]);
m("Annaprashan", "annaprasana|annaprasanam|choroonu|mukhe bhaat|rice ceremony|pasni|first rice|अन्नप्राशन|অন্নপ্রাশন|ചോറൂണ്", "", "", "annaprashan");
m("Mundan", "mundan ceremony|tonsure|chudakarana|first haircut|chaul|mottai|मुंडन|जावळ", "", "", "annaprashan", ["Short back and sides", "Reyansh's Mundan", "off with the baby curls", "Come and hold the sweets, the towel and your nerve. Lunch follows the brave part.", "With love, the family", "%'s Mundan"]);
m("Ear piercing", "karnavedha|karnavedh|kathukuthu|ear boring|कर्णवेध|காது குத்து", "", "", "annaprashan", ["Two tiny dots of gold", "Aadhya's Ear Piercing", "ten seconds of noise, years of earrings", "Mama has the gold, thatha has the toffee. Please come and bless the little ears.", "With love, the family", "%'s Ear Piercing"]);
m("Aqeeqah", "aqiqah|aqiqa|bismillah ceremony|ameen|अक़ीक़ा|عقیقہ", "", "", "hello-world milad", ["Alhamdulillah", "Aqeeqah of Ayaan", "please keep him in your duas", "With thanks to Allah for our little one. Please join us for a meal and a prayer.", "With warm regards", "Aqeeqah of %"]);
m("Baptism", "christening|dedication|baptism ceremony|ज्ञानस्नान|മാമോദീസ", "", "", "hello-world easter-light", ["God's newest child", "Mia's Christening", "water, a candle, a promise", "Please join us at church as we give thanks and make our promises. Cake in the hall after.", "With love, the family", "%'s Christening"]);
m("First Holy Communion", "first communion|holy communion|confirmation", "", "", "easter-light", ["With grateful hearts", "First Communion", "a white dress and a steady candle", "Please pray with us at Mass, and then come home for lunch.", "Peace be with you", "%'s First Communion"]);
m("Half saree function", "half saree|langa voni|ritu kala samskaram|ritushuddhi|puberty ceremony|manjal neerattu vizha|pattu pavadai|ఓణీల పండుగ|மஞ்சள் நீராட்டு", "", "", "teej", ["Her first half saree", "Sahasra's Langa Voni", "silk, jasmine and a full twirl", "She has grown taller than the doorway mark. Please come with your family and bless her.", "With respectful regards", "%'s Langa Voni"]);
m("Anniversary", "wedding anniversary|silver jubilee|golden jubilee|25th anniversary|50th anniversary|shaadi ki salgirah|सालगिरह", "", "", "silver-thread velvet-hour");
m("Shashtipoorthi", "shashti poorthi|60th birthday south|sadabhishekam|bheemaratha shanti|sashtiapthapoorthi|ஷஷ்டியப்த பூர்த்தி|షష్టిపూర్తి", "", "", "kalyanam silver-thread", ["Sixty, and married again", "Lakshmi & Raman", "the same two, the same mandapam", "Our parents tie the knot once more, and this time we get to watch. Please come and bless us all.", "With love, the children"]);
m("Housewarming", "griha pravesh|grihapravesh|gruhapravesam|gruha pravesha|gruhapravesha|new home|new house|house warming|vastu puja|गृह प्रवेश|గృహప్రవేశం|ಗೃಹಪ್ರವೇಶ|கிரகப்பிரவேசம்", "", "", "new-keys katha");
m("Arangetram", "dance recital|bharatanatyam|kathak|kuchipudi|rangapravesham|classical dance|அரங்கேற்றம்", "", "", "arangetram music-night");
m("Memorial", "prayer meet|condolence|funeral|remembrance|shradh|shraddhanjali|shok sabha|tehravin|terahvin|uthamna|besna|antim ardas|chautha|death anniversary|punyatithi|barsi|श्रद्धांजलि|शोक सभा", "", "", "in-loving-memory");

/* ---------- pujas and ceremonies ---------- */
const p = add("puja");
p("Satyanarayan Katha", "satyanarayan puja|satyanarayana pooja|satyanarayana vratam|havan|hawan|home puja|puja at home|griha shanti|puja invitation|सत्यनारायण कथा|सत्यनारायण पूजा|సత్యనారాయణ వ్రతం", "", "", "katha");
p("Jagran", "mata ki chowki|mata ka jagrata|jagrata|devi jagran|sai sandhya|khatu shyam|shyam kirtan|माता की चौकी|जागरण", "", "", "jagran");
p("Bhajan Sandhya", "bhajan|bhajan evening|satsang|devotional evening|भजन संध्या|सत्संग", "", "", "jagran katha", ["Come and sing", "Bhajan Sandhya", "harmonium, dholak and you", "An evening of old bhajans everybody knows the chorus to. Prasad for all after the aarti.", "With folded hands"]);
p("Sunderkand Path", "sundarkand|sunderkand|hanuman chalisa path|ramayan path|akhand ramayan|सुंदरकांड", "", "", "hanuman ram-navami", ["Jai Bajrangbali", "Sunderkand Path", "sixty dohas, one voice", "Please join our family for the path and aarti. Books will be kept for everyone.", "Jai Shri Ram"]);
p("Bhagwat Katha", "bhagavat saptah|shrimad bhagwat|ram katha|भागवत कथा", "", "", "katha janmashtami", ["Shrimad Bhagwat", "Bhagwat Katha", "seven days of listening", "Come for one evening or for all seven. Bhandara on the last day, for everyone.", "Radhe Radhe"]);
p("Rudrabhishek", "rudrabhishekam|shiv puja|pradosh|sawan somwar|रुद्राभिषेक", "", "", "mahadev", ["Om Namah Shivaya", "Rudrabhishek", "water, milk and bel", "Please join us for the abhishek and aarti, and carry some prasad home.", "With prayers"]);
p("Ayyappa Puja", "ayyappa pooja|mandala puja|makaravilakku|sabarimala|irumudi|അയ്യപ്പ|అయ్యప్ప పూజ", "", "", "thrissur-pooram jagran", ["Swamiye Saranam Ayyappa", "Ayyappa Puja", "eighteen steps, one saranam", "Please join our swamis for the padi puja and annadanam.", "Saranam Ayyappa"]);
p("Akhand Path", "sukhmani sahib|kirtan|kirtan darbar|ardas|langar|ਅਖੰਡ ਪਾਠ|ਕੀਰਤਨ", "", "", "gurpurab", ["Waheguru ji ka Khalsa", "Sukhmani Sahib Path", "path, kirtan and langar", "Please join our family for the path and ardas. Langar will be served after.", "Waheguru ji ki fateh"]);
p("Quran Khwani", "quran khani|khatm|ameen ceremony|dua|قرآن خوانی", "", "", "milad muharram", ["Assalamu alaikum", "Quran Khwani", "a siparah each, and a dua together", "Please join us at home for the recitation and collective dua. Tea will be served.", "Jazakallah khair"]);
p("Upanayanam", "thread ceremony|janeu|munj|mounji bandhan|yagnopavit|yajnopavita|poonal|upanayana|brahmopadesam|poita|उपनयन|जनेऊ|मुंज|உபநயனம்|ఉపనయనం|ಉಪನಯನ", "", "", "upanayanam");
p("Dhoti ceremony", "panche kattu|dhoti function|pancha ceremony|పంచెకట్టు", "", "", "upanayanam", ["His first pancha", "Karthik's Dhoti Ceremony", "six yards and a very straight back", "He has practised walking in it all week. Please come and bless our young man.", "With respectful regards", "%'s Dhoti Ceremony"]);
p("Bhoomi Puja", "bhumi pujan|bhoomi pooja|foundation stone|groundbreaking|shilanyas|भूमि पूजन|శంకుస్థాపన", "", "", "katha shop-opening", ["The first brick", "Bhoomi Puja", "a little milk, a lot of hope", "There is nothing here yet but grass and a good feeling. Come and help us bless the ground.", "With folded hands"]);

/* ---------- birthdays ---------- */
const b = add("birthday");
b("Birthday", "birthday party|bday|b'day|janamdin|janmadin|kids birthday|children birthday|happy birthday|जन्मदिन|பிறந்தநாள்|పుట్టినరోజు|জন্মদিন", "", "", "balloon-room thirty-something first-birthday");
b("First birthday", "1st birthday|one year old|first bday|pehla janamdin|turning one|turns one|पहला जन्मदिन", "", "", "first-birthday balloon-room");
b("Grown-up birthday", "30th birthday|40th birthday|50th birthday|21st birthday|18th birthday|sweet sixteen|adult birthday|milestone birthday|surprise birthday|birthday bash", "", "", "thirty-something velvet-hour");
b("Pet party", "dog birthday|cat birthday|puppy party|puppy|gotcha day|pet birthday|dog party", "", "", "pet-party");

/* ---------- work and parties ---------- */
const o = add("party");
o("Launch event", "product launch|launch|conference|summit|seminar|workshop|exhibition|corporate event|trade show|award night|awards", "", "", "opening-night shop-opening");
o("Shop opening", "grand opening|store opening|inauguration|showroom opening|office opening|udghatan|restaurant opening|cafe opening|clinic opening|ribbon cutting|new office|उद्घाटन|ప్రారంభోత్సవం|திறப்பு விழா", "", "", "shop-opening opening-night");
o("Annual day", "annual function|school annual day|annual day celebration|college fest|school function|talent show|वार्षिकोत्सव", "", "", "opening-night sports-day", ["Lights, costumes, action", "Annual Day", "three months of rehearsal, one night", "Come and watch them forget one line and remember the rest forever. Seats fill up quickly.", "See you in the front row", "%"]);
o("Sports day", "tournament|annual sports|marathon|race day|cricket tournament|football tournament|kabaddi|खेल दिवस", "", "", "sports-day match-night");
o("Match screening", "match night|cricket match|ipl|ipl final|world cup|cricket party|football screening|cricket", "", "", "match-night sports-day");
o("Graduation", "convocation|graduation party|degree|class of 2027|passing out", "", "", "caps-off farewell");
o("Farewell", "farewell party|goodbye|send off|sendoff|leaving party|last working day|school farewell|विदाई|विदाई समारोह", "", "", "farewell retirement");
o("Fresher's party", "freshers party|freshers|fresher party|welcome party|orientation|onboarding", "", "", "reunion opening-night", ["New faces, old tricks", "Freshers' Night", "introduce yourself, then dance", "You survived week one. Come and meet the seniors when they are being nice.", "Your seniors", "%"]);
o("Bon voyage", "safe travels|moving abroad|going abroad|happy journey|trip|शुभ यात्रा", "", "", "farewell friendship-day", ["Window seat, always", "Bon Voyage", "photos, please, not souvenirs", "Go and see all of it. We'll keep the kettle warm and want every story.", "Come back soon", "Bon Voyage, %"]);
o("Retirement", "retirement party|superannuation|retiring|सेवानिवृत्ति", "", "", "retirement farewell");
o("Reunion", "alumni meet|school reunion|college reunion|batch reunion|get together|family get together|milan samaroh|पुनर्मिलन", "", "", "reunion friendship-day");
o("Kitty party", "kitty|tambola|housie|ladies lunch|girls lunch|किटी पार्टी", "", "", "kitty");
o("Music night", "open mic|ghazal night|karaoke|karaoke night|jam session|concert|gig|qawwali|sufi night|antakshari|poetry night|mushaira", "", "", "music-night sangeet");
o("House party", "party|weekend party|terrace party|dinner party|potluck|brunch|saturday night", "", "", "thirty-something velvet-hour", ["No occasion needed", "House Party", "our place, your playlist", "Good food, loud songs and a balcony for the quiet ones. Bring yourself and one story.", "See you there", "%'s Party"]);
o("Office party", "team party|team dinner|team lunch|annual party|success party|corporate party|team outing|offsite", "", "", "velvet-hour midnight-mile", ["Laptops shut", "Team Night", "no agenda, no minutes", "You hit the number. Now come and eat, drink and never once say circle back.", "See you there", "%"]);
o("Picnic", "barbecue|bbq|camping|bonfire night|cook out|outing", "", "", "friendship-day lohri-night", ["Blankets down", "Come for a Picnic", "good food, no walls", "Bring a blanket and something to share. We'll bring the rest.", "Rain or shine", "%'s Picnic"]);

export const FESTIVALS_INDEX: readonly Festival[] = list;
export const festivalById = (id: string | null | undefined) => list.find((x) => x.id === id);

/** Designs made for another day that suit these too, in these days' words. Only looks that belong: same faith, same mood. */
const SUITS: [days: string, designs: string][] = [
  ["eid eid-al-adha shab-e-barat milad-un-nabi iftar", "eid-moon iftar bakrid milad"],
  ["quran-khwani", "iftar"],
  ["christmas", "easter-light mothers-day"], ["christmas-party", "midnight-mile velvet-hour"],
  ["easter palm-sunday", "vow-window mothers-day"], ["feast-of-st-francis-xavier", "vow-window"],
  ["gurpurab guru-gobind-singh-jayanti akhand-path guru-ravidas-jayanti valmiki-jayanti kabir-jayanti guru-ghasidas-jayanti", "guru-purnima gurpurab"],
  ["losar losoong", "buddha-purnima"], ["buddha-purnima", "guru-purnima losar"], ["mahavir-jayanti samvatsari basava-jayanti", "guru-purnima"],
  ["hill-festival lui-ngai-ni sarhul behdienkhlam karam-puja chavang-kut wangala seng-kut-snem", "bihu-rang"],
  ["lohri baisakhi", "patang bihu-rang jagran"], ["holika-dahan bhogi", "jagran"], ["bihu magh-bihu", "baisakhi-mela basant"],
  ["navroz parsi-new-year", "basant"], ["new-year", "opening-night reunion"], ["rabindra-jayanti", "guru-purnima"],
  ["holi dol-jatra rang-panchami", "janmashtami baisakhi-mela basant mehendi"],
  ["karwa-chauth teej hartalika-teej vat-savitri gangaur raja-parba", "teej karwa-chauth nari mehendi lakshmi-puja"],
  ["raksha-bandhan bhai-dooj ningol-chakkouba", "raksha-bandhan bhai-dooj heart-letter teej"],
  ["navratri chaitra-navratri", "teej sangeet jagran"], ["navaratri-golu", "bathukamma ugadi"], ["durga-puja mahalaya kali-puja", "noboborsho jagran lakshmi-puja"],
  ["diwali diwali-party choti-diwali", "midnight-mile velvet-hour lakshmi-puja dhanteras"], ["dev-deepawali", "jagran gurpurab"], ["dussehra", "durga-puja jagran"], ["poila-boishakh", "gudi-padwa ugadi"],
  ["vasant-panchami", "noboborsho gudi-padwa"], ["ganesh-chaturthi ganesh-visarjan", "gudi-padwa katha jagran"],
  ["republic-day independence-day netaji-jayanti ambedkar-jayanti kargil-vijay-diwas constitution-day gandhi-jayanti", "tiranga azaadi"],
  ["shivaji-jayanti", "gudi-padwa"], ["maharashtra-day", "ugadi azaadi"], ["karnataka-rajyotsava", "gudi-padwa vishu-kani"],
  ["valentines-day love-note", "rose-gate mothers-day"], ["womens-day daughters-day mothers-day", "nari mothers-day heart-letter friendship-day"],
  ["fathers-day mens-day", "friendship-day thirty-something heart-letter"], ["friendship-day", "heart-letter reunion"], ["yoga-day", "basant"],
  ["teachers-day hindi-diwas national-youth-day", "teachers-day guru-purnima friendship-day"], ["childrens-day", "first-birthday hello-world friendship-day"],
  ["thank-you get-well-soon", "friendship-day basant heart-letter"], ["congratulations", "friendship-day heart-letter"],
  ["south-indian-wedding", "shubh-lagna velvet-hour salt-air"], ["rajasthani-wedding", "kalyanam shubh-lagna salt-air"], ["marathi-wedding bengali-wedding", "kalyanam velvet-hour salt-air"],
  ["anand-karaj", "velvet-hour salt-air"], ["nikah walima", "bakrid milad velvet-hour"], ["church-wedding", "easter-light velvet-hour salt-air"],
  ["destination-wedding", "velvet-hour rose-gate"], ["engagement roka", "velvet-hour heart-letter friendship-day"], ["haldi", "basant gudi-padwa ugadi"],
  ["mehendi chooda-ceremony", "teej nari karwa-chauth"], ["sangeet", "baisakhi-mela music-night"], ["cocktail-night", "midnight-mile opening-night"],
  ["reception", "rang-mahal opening-night"], ["save-the-date", "vow-window friendship-day"],
  ["baby-shower godh-bharai", "hello-world balloon-room heart-letter"], ["naming-ceremony cradle-ceremony", "godh-bharai balloon-room"], ["annaprashan mundan ear-piercing", "little-cloud ugadi godh-bharai"],
  ["aqeeqah", "little-cloud"], ["baptism first-holy-communion", "vow-window hello-world little-cloud"], ["half-saree-function", "nari shubh-lagna upanayanam"],
  ["anniversary", "rose-gate friendship-day"], ["shashtipoorthi", "shubh-lagna katha"], ["housewarming", "gudi-padwa ugadi vishu-kani"], ["arangetram", "kalyanam upanayanam"],
  ["memorial", "good-friday"], ["upanayanam dhoti-ceremony", "katha ugadi vishu-kani"], ["bhoomi-puja", "gudi-padwa vishu-kani"],
  ["birthday", "midnight-mile friendship-day"], ["first-birthday", "hello-world friendship-day"], ["grown-up-birthday", "midnight-mile balloon-room"], ["pet-party", "balloon-room childrens-day"],
  ["launch-event", "midnight-mile velvet-hour"], ["shop-opening", "gudi-padwa midnight-mile"], ["annual-day", "music-night childrens-day"], ["match-screening sports-day", "thirty-something"],
  ["graduation", "midnight-mile opening-night"], ["farewell retirement bon-voyage", "retirement friendship-day reunion"], ["freshers-party", "midnight-mile friendship-day"],
  ["reunion", "farewell caps-off"], ["kitty-party", "nari velvet-hour thirty-something"], ["music-night", "opening-night midnight-mile"], ["house-party", "midnight-mile opening-night"],
  ["office-party", "opening-night reunion"], ["picnic", "basant teachers-day"],
];
/** For the Hindu festivals and pujas not named above: what people there dress a doorway with. */
const LOCAL: [RegExp, string][] = [
  [/tamil|kerala|andhra|telangana|karnataka|south/i, "ugadi vishu-kani katha lakshmi-puja basant deep-utsav"],
  [/bengal|odisha|assam|bihar|jharkhand|manipur/i, "noboborsho lakshmi-puja katha gudi-padwa deep-utsav"],
  [/maharashtra|gujarat|goa/i, "gudi-padwa lakshmi-puja katha ugadi deep-utsav"],
  [/./, "katha lakshmi-puja gudi-padwa deep-utsav basant"],
];
/** Days kept quietly, which only their own design should speak for. */
const QUIET = new Set(["muharram", "good-friday"]);
const MORE = new Map<string, string[]>();
for (const x of list) {
  const named = SUITS.filter(([days]) => days.split(" ").includes(x.id)).flatMap(([, designs]) => designs.split(" "));
  const local = named.length || QUIET.has(x.id) || !["festival", "puja"].includes(x.kind) ? [] : LOCAL.find(([re]) => re.test(x.where || "all India"))![1].split(" ");
  // a choice is only a choice when they look different
  const seen = new Set<string>();
  const fresh = (id: string) => {
    const { design, opener } = templateById(id)!.card;
    const first = !seen.has(design) && !seen.has(opener);
    if (first || x.use.includes(id)) seen.add(design).add(opener);
    return first;
  };
  x.use.forEach(fresh);
  const from = [...new Set([...named, ...local])];
  const more = from.filter(fresh).slice(0, Math.max(0, 6 - x.use.length));
  // where few designs belong, one that opens the same way is better than no choice
  const looks = new Set([...x.use, ...more].map((id) => templateById(id)!.card.design));
  for (const id of from) if (x.use.length + more.length < 3 && !looks.has(templateById(id)!.card.design)) {
    more.push(id);
    looks.add(templateById(id)!.card.design);
  }
  MORE.set(x.id, more);
}

/** Any couple's card does for "wedding". Ask for a Bengali one, and it speaks Bengali. */
const COUPLES = new Set(["Wedding", "Nikah", "Destination wedding", "Anand Karaj", "Bengali wedding", "Marathi wedding"]);
/** Does this design need the occasion's own words, or does it already speak for it? */
function borrows(t: Template, x: Festival): boolean {
  if (x.say) return true;
  const first = templateById(x.use[0])!;
  return t !== first && t.card.occasion !== first.card.occasion && !(x.id === "wedding" && COUPLES.has(t.card.occasion));
}
/** A festival card asks for a reply only when its words invite people over. */
const INVITING = /\b(join|come (home|and|for|with)|you('ll| will) be standing|walk with us|then lunch|come and)\b/i;
const DRESSED = new Map<string, Template>();
const PICTURES = new WeakMap<Card, string>();
/** The finished picture of an unedited design, if this card is one: public/stills/<name>.webp. */
export const stillOf = (id: string, card: Card) => (templateById(id)?.card === card ? id : PICTURES.get(card));
/** A template in an occasion's own words, when it was designed for another. The same pair is always the same object. */
export function dressed(t: Template, x?: Festival): Template {
  if (!x || !borrows(t, x)) return t;
  const key = `${t.id} ${x.id}`;
  const had = DRESSED.get(key);
  if (had) return had;
  const sounds = soundsOfOccasion(x.id, x.use[0]);
  const wear = (words: Partial<Card["text"]> & { title: string }, own: Pick<Template, "sign" | "about" | "ask">): Template => {
    const { sign, about, ask } = own;
    return {
      id: t.id, name: t.name, group: t.group, tags: t.tags, for: x.id, ...(sign && { sign }), ...(about && { about }), ...(ask && { ask }),
      card: { ...t.card, occasion: x.name, music: sounds.music, tube: sounds.song, rsvp: !["special", "festival"].includes(x.kind) || INVITING.test(words.message ?? ""), events: [], text: { ...t.card.text, ...words, monogram: words.title.includes("&") ? monogramOf(words.title) : Array.from(x.name)[0], ...(x.on && { date: longDate(x.on) }) } },
    };
  };
  let made: Template;
  if (x.say) {
    const [kicker, title, subtitle, message, signoff, named] = x.say;
    const [before, after] = named?.split("%") ?? [];
    // "Reyansh's Mundan" needs a name of their own; "House Party" is complete without one
    const sample = named && named !== "%" && title.startsWith(before) && title.endsWith(after) ? title.slice(before.length, title.length - after.length) : "";
    made = wear({ kicker, title, subtitle, message, signoff }, named
      ? { about: (n) => ({ title: named.replace("%", n) }), ask: named === "%" ? { label: "Name of the event (optional)", hint: title } : sample ? { label: "Name", hint: sample, needed: true } : { label: "Name (optional)", hint: "Priya" } }
      : title.includes(" & ") ? {} : { sign: signoff });
  } else {
    const first = templateById(x.use[0])!;
    const { kicker, title, subtitle, message, signoff } = first.card.text;
    made = wear({ kicker, title, subtitle, message, signoff }, rules(first));
    made.card = { ...made.card, rsvp: first.card.rsvp, occasion: first.card.occasion, text: { ...made.card.text, monogram: first.card.text.monogram } };
  }
  DRESSED.set(key, made);
  PICTURES.set(made.card, `for/${t.id}--${x.id}`);
  return made;
}
const HEARD = new Map<string, Sounds[]>();
/** The tune and the songs that suit a card, whichever design it wears. */
export function soundsFor(card: Pick<Card, "occasion" | "template" | "music">): Sounds | undefined {
  const own = card.template ? templateById(card.template) : undefined;
  if (own?.card.occasion === card.occasion) return soundsOfDesign(own.id);
  if (!HEARD.size) {
    const hear = (name: string, s: Sounds) => HEARD.set(name, [...(HEARD.get(name) ?? []), s]);
    for (const x of FESTIVALS_INDEX) hear(x.say ? x.name : templateById(x.use[0])!.card.occasion, soundsOfOccasion(x.id, x.use[0]));
    for (const t of TEMPLATES) hear(t.card.occasion, soundsOfDesign(t.id)!);
  }
  // "Wedding" is said of more than one kind: the tune tells a southern one from a northern one
  const all = HEARD.get(card.occasion);
  return all ? all.find((s) => s.music === card.music) ?? all[0] : own && soundsOfDesign(own.id);
}
/** The designs for an occasion, in its own words, best first. */
export const designsOf = (x: Festival): Template[] => [...x.use, ...MORE.get(x.id)!].map((id) => dressed(templateById(id)!, x));
/** Just the ones chosen first for it. */
export const bestOf = (x: Festival): Template[] => x.use.map((id) => dressed(templateById(id)!, x));
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const longDate = (on: string) => `${+on.slice(3)} ${MONTHS[+on.slice(0, 2) - 1]} 2027`;
export const shortDate = (on: string) => `${+on.slice(3)} ${MONTHS[+on.slice(0, 2) - 1].slice(0, 3)}`;

/** The next festivals after today, soonest first. Empty once the year we have dates for is over. */
export function comingUp(today: Date, n: number): Festival[] {
  const now = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return list.filter((x) => x.on && !x.say && `2027-${x.on}` >= now && templateById(x.use[0])).sort((a, c) => a.on!.localeCompare(c.on!)).slice(0, n);
}
