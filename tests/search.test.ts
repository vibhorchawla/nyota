import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TEXT_LIMITS, type TextKey } from "@/lib/card";
import { comingUp, designsOf, dressed, festivalById, FESTIVALS_INDEX, stillOf } from "@/lib/festivals";
import { fill, nameFor } from "@/lib/fill";
import { album } from "@/lib/photos";
import { search } from "@/lib/search";
import { templateById, TEMPLATES } from "@/lib/templates";

const first = (q: string) => search(q).hits[0]?.day?.name ?? search(q).hits[0]?.cards[0]?.name;

describe("the occasions", () => {
  it("each have an id of their own and designs that exist", () => {
    expect(FESTIVALS_INDEX.length).toBeGreaterThan(190);
    expect(new Set(FESTIVALS_INDEX.map((x) => x.id)).size).toBe(FESTIVALS_INDEX.length);
    for (const x of FESTIVALS_INDEX) for (const id of x.use) expect(templateById(id), `${x.name}: ${id}`).toBeTruthy();
  });
  it("offer a choice, and no two that look alike", () => {
    for (const x of FESTIVALS_INDEX) {
      const looks = designsOf(x).map((t) => t.card.design);
      if (!["muharram", "good-friday"].includes(x.id)) expect(looks.length, x.name).toBeGreaterThan(1);
      if (x.id !== "wedding") expect(new Set(looks).size, `${x.name}: ${looks}`).toBe(looks.length);
    }
  });
  it("have a finished picture for every design, so results show at once", () => {
    const want = FESTIVALS_INDEX.flatMap((x) => designsOf(x).map((t) => stillOf(t.id, t.card)!));
    expect(want.filter((n) => !existsSync(`public/stills/${n}.webp`))).toEqual([]);
    expect(readdirSync("public/stills/for").filter((n) => !want.includes(`for/${n.replace(".webp", "")}`))).toEqual([]);
  });
  it("keep the dog on the cover for dogs", () => {
    expect(FESTIVALS_INDEX.filter((x) => designsOf(x).some((t) => t.id === "pet-party")).map((x) => x.id)).toEqual(["pet-party"]);
  });
  it("lead to every template", () => {
    const led = new Set(FESTIVALS_INDEX.flatMap((x) => x.use));
    expect(TEMPLATES.filter((t) => !led.has(t.id)).map((t) => t.id)).toEqual([]);
  });
  it("read as that occasion on every design offered, within the space there is", () => {
    for (const x of FESTIVALS_INDEX) for (const t of designsOf(x)) {
      for (const k of Object.keys(TEXT_LIMITS) as TextKey[]) expect([...t.card.text[k]].length, `${x.name} ${t.id} ${k}`).toBeLessThanOrEqual(TEXT_LIMITS[k]);
      if (x.kind === "festival" && t.id !== x.use[0]) expect(t.card.occasion, `${x.name} ${t.id}`).toBe(templateById(x.use[0])!.card.occasion === designsOf(x)[0].card.occasion ? designsOf(x)[0].card.occasion : x.name);
    }
  });
  it("take a name without keeping the sample one", () => {
    const facts = { about: "", names: "Leela", date: "", time: "", venue: "", address: "" };
    for (const x of FESTIVALS_INDEX) for (const t of designsOf(x)) {
      const all = JSON.stringify(fill(t, facts, []).text);
      expect(all, `${x.name} ${t.id}`).toContain("Leela");
      expect(all, `${x.name} ${t.id}`).not.toMatch(/\b(Simran|Advika|Reyansh|Aadhya|Ayaan|Mia|Sahasra|Karthik|Raman|Ananya|Vihaan|Meher|Tara|Naina|Ritwika|Gauri & Ameya|Sana|Mr Rao)\b/);
      const { hint, needed } = nameFor(t);
      expect(hint && typeof needed).toBe("boolean");
    }
  });
  it("keep to pictures of their own faith", () => {
    const keys = (id: string) => designsOf(festivalById(id)!).flatMap((t) => { const a = album({ ...t.card, backdrop: undefined }); return [a.message, a.date, a.close, ...a.events, ...a.moments].map((s) => s.key); }).join(" ");
    for (const id of ["iftar", "milad-un-nabi", "muharram", "aqeeqah", "quran-khwani"]) expect(keys(id), id).not.toMatch(/ganesh|durga|temple|mandap|diya|rangoli|church|champagne|cocktail|bauble/);
    for (const id of ["gurpurab", "guru-gobind-singh-jayanti", "akhand-path", "anand-karaj"]) expect(keys(id), id).not.toMatch(/ganesh|durga|temple|rangoli|church|mosque|minaret|champagne|cocktail/);
    for (const id of ["easter", "good-friday", "first-holy-communion", "baptism"]) expect(keys(id), id).not.toMatch(/ganesh|durga|temple|diya|rangoli|mosque|minaret/);
    expect(keys("good-friday")).not.toMatch(/cake/);
    for (const id of ["maha-shivratri", "karwa-chauth", "buddha-purnima", "losar", "mahavir-jayanti"]) expect(keys(id), id).not.toMatch(/church|mosque|minaret|bauble|bigtree|champagne|cocktail|teddy|kebab/);
  });
  it("come up in order, and only once their day is ahead", () => {
    const from = comingUp(new Date(2027, 0, 2), 8);
    expect(from[0].name).toBe("Lohri");
    expect(from.map((x) => x.on)).toEqual([...from.map((x) => x.on)].sort());
    expect(comingUp(new Date(2027, 9, 20), 3).map((x) => x.name)).toContain("Diwali");
    expect(comingUp(new Date(2028, 5, 1), 8)).toEqual([]);
  });
  it("hand back the same card each time, so a gallery never redraws it", () => {
    const x = festivalById("puthandu")!;
    expect(dressed(templateById("ugadi")!, x)).toBe(dressed(templateById("ugadi")!, x));
  });
});

describe("search", () => {
  it.each([
    ["diwali", "Diwali"], ["deepawali", "Diwali"], ["dipavali", "Diwali"], ["diwlai", "Diwali"], ["दिवाली", "Diwali"], ["தீபாவளி", "Diwali"],
    ["rakhi", "Raksha Bandhan"], ["rakshabandhan", "Raksha Bandhan"], ["raksha bandan", "Raksha Bandhan"], ["राखी", "Raksha Bandhan"],
    ["holi", "Holi"], ["eid", "Eid"], ["bakrid", "Eid al-Adha"], ["bakri eid", "Eid al-Adha"], ["ramzan", "Iftar"], ["muharram", "Muharram"],
    ["pongal", "Pongal"], ["பொங்கல்", "Pongal"], ["onam", "Onam"], ["ഓണം", "Onam"], ["vishu", "Vishu"], ["ugadi", "Ugadi"], ["yugadi", "Ugadi"], ["gudi padwa", "Gudi Padwa"],
    ["garba", "Navratri"], ["navratri garba night invitation", "Navratri"], ["durga pooja", "Durga Puja"], ["dasara", "Dussehra"], ["dushera", "Dussehra"],
    ["ganpati", "Ganesh Chaturthi"], ["ganesh chaturti", "Ganesh Chaturthi"], ["janmastmi", "Janmashtami"], ["dahi handi", "Dahi Handi"], ["chhat puja", "Chhath Puja"], ["chatth", "Chhath Puja"],
    ["karva chauth", "Karwa Chauth"], ["bhai duj", "Bhai Dooj"], ["bhau beej", "Bhai Dooj"], ["lohri", "Lohri"], ["uttarayan", "Makar Sankranti"], ["kite festival", "Makar Sankranti"],
    ["gurupurab", "Gurpurab"], ["guru nanak jayanti", "Gurpurab"], ["christmas", "Christmas"], ["xmas", "Christmas"], ["new year", "New Year"], ["easter", "Easter"],
    ["womens day", "Women's Day"], ["women's day", "Women's Day"], ["mothers day card", "Mother's Day"], ["teachers day", "Teachers' Day"], ["childrens day", "Children's Day"], ["15 august", "Independence Day"], ["26 january", "Republic Day"], ["valentines", "Valentine's Day"],
    ["wedding", "Wedding"], ["shaadi", "Wedding"], ["shadi card", "Wedding"], ["nikah", "Nikah"], ["haldi", "Haldi"], ["mehndi", "Mehendi"], ["sangeet night", "Sangeet"], ["ring ceremony", "Engagement"], ["sagai", "Engagement"],
    ["griha pravesh", "Housewarming"], ["grihapravesh", "Housewarming"], ["gruhapravesam", "Housewarming"], ["house warming", "Housewarming"], ["namkaran", "Naming ceremony"], ["godh bharai", "Godh bharai"], ["seemantham", "Godh bharai"], ["baby shower", "Baby shower"],
    ["mundan", "Mundan"], ["thread ceremony", "Upanayanam"], ["janeu", "Upanayanam"], ["annaprashan", "Annaprashan"], ["rice ceremony", "Annaprashan"], ["half saree", "Half saree function"],
    ["birthday", "Birthday"], ["1st birthday", "First birthday"], ["bday party", "Birthday"], ["dog birthday", "Pet party"], ["farewell party", "Farewell"], ["retirement", "Retirement"], ["shop opening", "Shop opening"], ["kitty party", "Kitty party"], ["satyanarayan", "Satyanarayan Katha"],
    ["mata ki chowki", "Jagran"], ["prayer meet", "Memorial"], ["shok sabha", "Memorial"], ["office party", "Office party"], ["sports day", "Sports day"], ["annual day", "Annual day"], ["poila baisakh", "Poila Boishakh"],
  ])("finds %s", (q, name) => expect(first(q)).toBe(name));
  it("finds something from two or three letters", () => {
    for (const [q, name] of [["di", "Diwali"], ["rak", "Raksha Bandhan"], ["nav", "Navratri"], ["gan", "Ganesh Chaturthi"]]) expect(search(q).hits.slice(0, 8).map((h) => h.day?.name), q).toContain(name);
  });
  it("reads names typed in Indian scripts", () => {
    const names = `पोंगल=Pongal|ओणम=Onam|विशु=Vishu|उगादी=Ugadi|बिहू=Bihu|बैसाखी=Baisakhi|लोहड़ी=Lohri|मकर संक्रांति=Makar Sankranti|गणेश चतुर्थी=Ganesh Chaturthi|
कृष्ण जन्माष्टमी=Janmashtami|रक्षाबंधन=Raksha Bandhan|भाई दूज=Bhai Dooj|करवा चौथ=Karwa Chauth|धनतेरस=Dhanteras|छठ पूजा=Chhath Puja|
नवरात्रि=Navratri|दुर्गा पूजा=Durga Puja|दशहरा=Dussehra|होली=Holi|क्रिसमस=Christmas|ईस्टर=Easter|नया साल=New Year|शादी=Wedding|
शादी का निमंत्रण=Wedding|निकाह=Nikah|हल्दी=Haldi|मेहंदी=Mehendi|संगीत=Sangeet|सगाई=Engagement|गृह प्रवेश=Housewarming|नामकरण=Naming ceremony|
मुंडन=Mundan|जन्मदिन=Birthday|सत्यनारायण कथा=Satyanarayan Katha|गोद भराई=Godh bharai|गुरु पूर्णिमा=Guru Purnima|तीज=Teej|
महाशिवरात्रि=Maha Shivratri|गुरु नानक जयंती=Gurpurab|मुहर्रम=Muharram|बकरीद=Eid al-Adha|स्वतंत्रता दिवस=Independence Day|मातृ दिवस=Mother's Day|
हनुमान जयंती=Hanuman Jayanti|राम नवमी=Ram Navami|जगन्नाथ रथ यात्रा=Rath Yatra|अन्नप्राशन=Annaprashan|गुड़ी पाडवा=Gudi Padwa|
बुद्ध पूर्णिमा=Buddha Purnima|अक्षय तृतीया=Akshaya Tritiya|நவராத்திரி=Navratri|தீபாவளி=Diwali|ஓணம்=Onam|திருமணம்=Wedding|హోలీ=Holi|ఉగాది=Ugadi|
వినాయక చవితి=Ganesh Chaturthi|బతుకమ్మ=Bathukamma|ದೀಪಾವಳಿ=Diwali|ಯುಗಾದಿ=Ugadi|ದಸರಾ=Dussehra|വിഷു=Vishu|ഓണം=Onam|ദീപാവലി=Diwali|হোলি=Holi|
দুর্গা পূজা=Durga Puja|দীপাবলি=Diwali|পয়লা বৈশাখ=Poila Boishakh|বিহু=Bihu|નવરાત્રી=Navratri|દિવાળી=Diwali|ઉત્તરાયણ=Makar Sankranti|
ਵਿਸਾਖੀ=Baisakhi|ਲੋਹੜੀ=Lohri|ਦੀਵਾਲੀ=Diwali|ଦୁର୍ଗା ପୂଜା=Durga Puja|ରଥ ଯାତ୍ରା=Rath Yatra|ନୂଆଖାଇ=Nuakhai`;
    for (const [typed, day] of names.split("|").map((x) => x.trim().split("="))) expect(first(typed), typed).toBe(day);
  });
  it("reads places and months", () => {
    const names = (q: string) => search(q).hits.map((h) => h.day?.name);
    expect(names("kerala")).toEqual(expect.arrayContaining(["Onam", "Vishu", "Temple festival"]));
    expect(names("festivals in punjab")).toEqual(expect.arrayContaining(["Lohri", "Baisakhi", "Gurpurab"]));
    expect(names("october")).toEqual(expect.arrayContaining(["Diwali", "Dussehra", "Karwa Chauth"]));
  });
  it("leads with every occasion when its own name is typed, or any other name it has alone", () => {
    for (const x of FESTIVALS_INDEX) {
      const { hits, lead } = search(x.name);
      expect([hits[0].day?.name, lead], x.name).toEqual([x.name, true]);
      for (const name of x.also) expect(search(name).hits.slice(0, 6).map((h) => h.day?.name), `${name} → ${x.name}`).toContain(x.name);
    }
  });
  it("finds a look as well as a day", () => {
    const ids = (q: string) => search(q).hits.flatMap((h) => h.cards.map((c) => c.id));
    expect(ids("neon")).toEqual(expect.arrayContaining(["thirty-something", "music-night", "reunion"]));
    expect(ids("marigold")).toContain("kalyanam");
    expect(search("blue wedding").hits[0].cards.every((c) => c.group === "Weddings")).toBe(true);
    for (const q of ["red", "green", "blue", "pink", "gold"]) expect(ids(q).length, q).toBeGreaterThan(3);
  });
  it("picks the day out of a whole sentence", () => {
    expect(first("naming ceremony for my baby girl myra at home")).toBe("Naming ceremony");
    expect(first("i want to make a card for raksha bandhan for my brother")).toBe("Raksha Bandhan");
  });
  it("offers the nearest when it can't tell, and nothing for nothing", () => {
    expect(search("   ")).toEqual({ hits: [], close: false, lead: false });
    for (const q of ["zzzzqq", "qwrtplk"]) expect(search(q), q).toEqual({ hits: [], close: true, lead: false });
    expect(first("sankrnti")).toBe("Makar Sankranti");
    expect(() => search("((((*?+[")).not.toThrow();
    expect(() => search("x".repeat(500))).not.toThrow();
  });
  it("answers while someone types", () => {
    const at = performance.now();
    for (const q of ["d", "de", "dee", "deep", "deepa", "deepaw", "deepawa", "deepawal", "deepawali", "naming ceremony for my baby girl myra"]) search(q);
    expect((performance.now() - at) / 10).toBeLessThan(40);
  });
});
