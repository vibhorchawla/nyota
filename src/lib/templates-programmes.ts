/** Weddings of every region, family ceremonies, parties and work. Names, dates and places are samples. */
import { ev, make, pal, type Template } from "./template-kit";

export const PROGRAMMES: Template[] = [
  make("haldi", "Pithi", "Weddings", "Haldi", "haldi pithi ubtan gaye holud mangala snanam turmeric yellow marigold wedding function",
    { world: "holi", opener: "garland", design: "powder", particle: "marigold", frame: "scallop", font: "playful", music: "dhol", moment: "pots", journey: ["hold", "balloons", "string", "note"], cover: "marigolds" },
    pal(["#ffd34d", "#ffe99a", "#fffbe6"], "#8a4b00", "#e59a12", ["#d9480f", "#c97a00", "#ffb300"], "#4f9a3f", "#fffdf0", "#6b3a00", "#5f3400"),
    { kicker: "Yellow is the dress code", title: "Haldi for Meher", subtitle: "come clean, leave golden", message: "Turmeric, flower showers and aunties with excellent aim. Wear something you never want to see white again.", date: "9 February 2027", time: "10 am", venue: "The Courtyard", address: "Mehrauli, Delhi", signoff: "With love, the bride's side", monogram: "H" }, [], true,
    { about: (n) => ({ title: `Haldi for ${n}` }) }),

  make("mehendi", "Mehendi Raat", "Weddings", "Mehendi", "mehendi mehndi henna mehandi raat green wedding function ladies",
    { world: "garden", opener: "bangles", design: "print", particle: "leaves", frame: "cusp", font: "romance", music: "raag", moment: "parasols", journey: ["unfold", "petals", "reel", "date"], cover: "mehndi" },
    pal(["#14532d", "#4f9a5f", "#f4efc9"], "#0d3a20", "#e9b949", ["#e0397a", "#f7b32b", "#ff8552"], "#2f9e57", "#fffcef", "#113f24", "#fdf9e2"),
    { kicker: "Hands out, phones away", title: "Mehendi for Tara", subtitle: "chai, chaat and a very long queue", message: "Four artists, two hours and one rule. Nobody touches anything until it dries.", date: "10 February 2027", time: "3 pm", venue: "Poolside Lawn", address: "Jubilee Hills, Hyderabad", signoff: "The darker it gets, the more he loves her", monogram: "M" }, [], true,
    { about: (n) => ({ title: `Mehendi for ${n}`, signoff: "With love from the bride's side" }) }),

  make("sangeet", "Sangeet Night", "Weddings", "Sangeet", "sangeet music dance night ladies sangeet dj choreography wedding function",
    { world: "deco", opener: "twirl", design: "truck", particle: "confetti", frame: "cusp", font: "poster", music: "dhol", moment: "frames", journey: ["develop", "ticket", "deck", "note"], cover: "stagewarm" },
    pal(["#240a3f", "#7a1f6b", "#ff7a3d"], "#1c0733", "#ffc53a", ["#ff2f7e", "#ffc53a", "#23c0c9"], "#26b07a", "#fff7ea", "#300c4f", "#fff2da"),
    { kicker: "Team Bride vs Team Groom", title: "Ishaan & Naina", subtitle: "sangeet night, full volume", message: "Two families, eleven performances and one uncle who will not leave the stage. Warm up your shoulders.", date: "11 February 2027", time: "7.30 pm", venue: "Grand Ballroom", address: "Andheri East, Mumbai", signoff: "Dance floor open till it isn't" }, [], true),

  make("anand-karaj", "Anand Karaj", "Weddings", "Anand Karaj", "anand karaj sikh wedding punjabi gurdwara laavan chooda baraat milni",
    { world: "palace", opener: "ribbon", design: "marble", particle: "petals", frame: "arch", font: "regal", music: "santoor", moment: "silk", journey: ["words", "scratch", "windows", "date"], cover: "turban" },
    pal(["#f0b08a", "#ffd9bd", "#fff6ea"], "#6b1f2e", "#d9a441", ["#e8695a", "#ffc9a8", "#f5b63f"], "#5f9a74", "#fffaf2", "#5a1826", "#5a1826"),
    { kicker: "With Waheguru's blessings", title: "Jasleen & Arjan", subtitle: "invite you to their Anand Karaj", message: "Four laavan, two families and one ardaas. Please join us in the Guru's presence and for langar after.", date: "6 March 2027", time: "10 am", venue: "Gurdwara Sahib", address: "Sector 8, Chandigarh", signoff: "With love, both families" },
    [ev("Milni and baraat", "6 Mar, 9 am", "Gurdwara gate"), ev("Anand Karaj", "6 Mar, 10 am", "Darbar hall"), ev("Reception", "6 Mar, 8 pm", "The Lalit lawns")]),

  make("roka", "Roka", "Weddings", "Roka", "roka tilak sagai shagun engagement ring ceremony chunni nischay vagdan",
    { world: "deco", opener: "sparkler", design: "gilt", particle: "petals", frame: "cusp", font: "romance", music: "raag", moment: "ring", journey: ["mist", "scratch", "string", "note"], cover: "ringhands" },
    pal(["#4a0f2e", "#a83a5c", "#ffcfa8"], "#380a22", "#efbf5f", ["#e23b6b", "#ffc46b", "#ffe3d6"], "#4f9a72", "#fff8f0", "#430d29", "#fff1e0"),
    { kicker: "It's official", title: "Kavya & Dev", subtitle: "are stopping their search here", message: "The families have met, the mithai has been approved and the rings fit. Come and bless the two of them.", date: "23 January 2027", time: "12 noon", venue: "The Bansal Home", address: "Civil Lines, Jaipur", signoff: "With love, both families" }, [], true),

  make("shubho-bibaho", "Shubho Bibaho", "Weddings", "Bengali wedding", "bengali wedding biye bibaho shubho drishti topor boubhat gaye holud kolkata",
    { world: "mandap", opener: "eyes", design: "zari", particle: "petals", frame: "plate", font: "heritage", music: "raag", moment: "ring", journey: ["lamps", "petals", "windows", "date"], cover: "couplehands" },
    pal(["#8f1022", "#c9383f", "#ffe3c4"], "#6b0b19", "#e5b54a", ["#d01530", "#ffffff", "#f5b942"], "#3f8a4a", "#fffaf1", "#6b0b19", "#fff3e4"),
    { kicker: "Shubho Bibaho", title: "Ritwika & Arko", subtitle: "one look from behind two betel leaves", message: "Ululu, shankha and the longest look of their lives. We would be honoured to have you there for it.", date: "21 February 2027", time: "Lagna at 8.12 pm", venue: "Rajbari", address: "Shobhabazar, Kolkata", signoff: "Your blessings are awaited" },
    [ev("Gaye holud", "20 Feb, 11 am", "Bride's home"), ev("Bibaho", "21 Feb, 7 pm", "Rajbari"), ev("Bou bhat", "23 Feb, 8 pm", "Garden hall")]),

  make("shubh-lagna", "Shubha Vivah", "Weddings", "Marathi wedding", "marathi wedding lagna shubha vivah antarpat mundavalya paithani maharashtrian gujarati lagan kannada",
    { world: "mandap", opener: "curtain", design: "rangoli", particle: "marigold", frame: "arch", font: "heritage", music: "santoor", moment: "bangles", journey: ["hold", "flaps", "reel", "date"], cover: "mandapsky" },
    pal(["#4f9ad0", "#bfe0ee", "#fff1d2"], "#5c1747", "#efb73a", ["#7a1f6b", "#ffb62e", "#2f9e57"], "#2f9e57", "#fffaee", "#4d123b", "#4d123b"),
    { kicker: "Shubha Vivah", title: "Gauri & Ameya", subtitle: "one cloth between them, not for long", message: "Mangalashtak, akshata and the moment the antarpat comes down. Come early. That part is worth the traffic.", date: "18 April 2027", time: "Muhurta 11.47 am", venue: "Siddhi Lawns", address: "Karve Nagar, Pune", signoff: "Aagrahache nimantran" },
    [ev("Halad", "17 Apr, 5 pm", "Bride's home"), ev("Lagna", "18 Apr, 11 am", "Siddhi Lawns"), ev("Swagat samarambh", "18 Apr, 7 pm", "Main lawn")]),

  make("walima", "Walima", "Weddings", "Walima", "walima valima dawat e walima muslim reception nikah islamic wedding feast",
    { world: "mehfil", opener: "panes", design: "tiles", particle: "stars", frame: "cusp", font: "romance", music: "oud", moment: "crystals", journey: ["unfold", "scratch", "windows", "note"], cover: "darkchandelier" },
    pal(["#07202b", "#1c5666", "#e9c98f"], "#4d1428", "#e9c272", ["#2a8a9a", "#f4dfb4", "#d9775a"], "#3f8f78", "#fffaf1", "#0a2c38", "#fff4e0"),
    { kicker: "Dawat-e-Walima", title: "Sana & Imran", subtitle: "request the pleasure of your company", message: "By the grace of Allah, we are married. Please join our families for dinner and keep us in your duas.", date: "28 March 2027", time: "8 pm", venue: "Crystal Banquets", address: "Tolichowki, Hyderabad", signoff: "With warm regards, both families" }, [], true),

  make("godh-bharai", "Godh Bharai", "Family", "Godh bharai", "godh bharai seemantham baby shower shreemant simant dohale jevan valaikaapu shaadh pregnancy mom to be",
    { world: "garden", opener: "bangles", design: "blockprint", particle: "petals", frame: "scallop", font: "romance", music: "musicbox", moment: "mobile", journey: ["develop", "scratch", "string", "date"], cover: "bridehands" },
    pal(["#f7b7a3", "#ffe0d0", "#fff9f0"], "#8a1f3a", "#dfa740", ["#e0455e", "#ffd08a", "#8ec9a8"], "#5aa873", "#fffaf3", "#741a31", "#741a31"),
    { kicker: "A lap full of blessings", title: "Godh Bharai for Anu", subtitle: "sweets for two, please", message: "Bring a fruit, a blessing and your best guess. We have a board for names and a ban on horror stories.", date: "14 March 2027", time: "11 am", venue: "Dadi's House", address: "Lajpat Nagar, Delhi", signoff: "With love from both nanis", monogram: "G" }, [], true,
    { about: (n) => ({ title: `Godh Bharai for ${n}`, signoff: "With love from the family" }) }),

  make("annaprashan", "First Bite", "Family", "Annaprashan", "annaprashan rice ceremony choroonu mukhe bhaat bhaat khulai pasni first food baby",
    { world: "clouds", opener: "bananaleaf", design: "stitch", particle: "bubbles", frame: "scallop", font: "playful", music: "musicbox", moment: "mobile", journey: ["lens", "petals", "deck", "note"], cover: "plushdogs" },
    pal(["#a8d8c8", "#e0f2e6", "#fffaf0"], "#2f5f4f", "#e0ab4a", ["#ff9a76", "#ffd97d", "#8fd3c0"], "#5fae7a", "#fffdf6", "#2a5546", "#2a5546"),
    { kicker: "Spoon at the ready", title: "Vihaan's First Rice", subtitle: "one grain first, then lunch for us", message: "He has six teeth between two gums and strong opinions. Come and watch him meet kheer.", date: "7 March 2027", time: "11.30 am", venue: "Our Home", address: "Kasba, Kolkata", signoff: "With love, Ma and Baba", monogram: "V" }, [], true,
    { about: (n) => ({ title: `${n}'s First Rice`, message: "Small spoon, strong opinions. Come and watch the first taste of kheer, then stay for lunch.", signoff: "With love, the family" }) }),

  make("upanayanam", "Upanayanam", "Pujas", "Upanayanam", "upanayanam thread ceremony janeu munj yagnopavita poita brahmopadesham sacred thread",
    { world: "palace", opener: "sunrise", design: "zari", particle: "marigold", frame: "arch", font: "regal", music: "raag", moment: "leaves", journey: ["words", "lamps", "deck", "date"], cover: "stonejaali" },
    pal(["#e6b878", "#f7dfb5", "#fff8e8"], "#5a2f0c", "#cf942a", ["#f08c1f", "#ffe0a0", "#b8321f"], "#4f8f45", "#fffbf0", "#4d280a", "#4d280a"),
    { kicker: "With the blessings of our elders", title: "Advait's Upanayanam", subtitle: "three threads, one promise", message: "Please bless our son as he receives the Gayatri from his father. Lunch is served on banana leaf after.", date: "25 April 2027", time: "Muhurtham 9.10 am", venue: "Sringeri Mutt Hall", address: "Basavanagudi, Bengaluru", signoff: "With respectful regards", monogram: "ॐ" }, [], true,
    { about: (n) => ({ title: `${n}'s Upanayanam`, message: "Please come and give your blessings as the Gayatri is received for the first time. Lunch is served on banana leaf after." }) }),

  make("katha", "Satyanarayan Katha", "Pujas", "Satyanarayan Katha", "satyanarayan satyanarayana katha puja pooja havan vrat bhajan sunderkand govardhan annakut tulsi vivah home prasad",
    { world: "mandap", opener: "pookalam", design: "leaf", particle: "petals", frame: "arch", font: "heritage", music: "raag", moment: "bells", journey: ["unfold", "lamps", "windows", "note"], cover: "marigoldrangoli" },
    pal(["#b8560f", "#f0a13a", "#fff0cc"], "#5a2206", "#f0bb40", ["#ffab1f", "#fff0c4", "#d8361f"], "#4f9040", "#fff9ea", "#4f1e06", "#fff3d6"),
    { kicker: "Shri Satyanarayan", title: "Katha at Home", subtitle: "every chapter and a lot of sheera", message: "Please join our family for the katha and aarti. Come for any chapter, but do stay for the prasad.", date: "21 March 2027", time: "10.30 am", venue: "The Kulkarnis", address: "Kothrud, Pune", signoff: "With folded hands", monogram: "ॐ" }, [], true, { sign: "With folded hands" }),

  make("jagran", "Mata ki Chowki", "Pujas", "Jagran", "jagran mata ki chowki jagrata bhajan sandhya khatu shyam sai sandhya devi maa bhetein",
    { world: "diya", opener: "aarti", design: "marquee", particle: "sparks", frame: "cusp", font: "poster", music: "dhol", moment: "lamptower", journey: ["hold", "flaps", "deck", "date"], cover: "lightstreet" },
    pal(["#3a0410", "#a3132a", "#ffb347"], "#2b030b", "#ffcb45", ["#e8112d", "#ffcb45", "#fff0d6"], "#3f9a4f", "#fff8ea", "#4d0715", "#fff1d4"),
    { kicker: "Jai Mata Di", title: "Mata ki Chowki", subtitle: "bhetein till your voice gives up", message: "The jyot is lit at dusk. Come with your family, sing what you know, hum what you don't.", date: "10 April 2027", time: "7 pm", venue: "Shiv Mandir Hall", address: "Rohini, Delhi", signoff: "Jai Mata Di", monogram: "ॐ" }, [], true, { sign: "Jai Mata Di" }),

  make("first-birthday", "One Whole Year", "Birthdays", "First birthday", "first birthday 1st one year baby cake smash pehla janamdin",
    { world: "party", opener: "balloons", design: "blocks", particle: "confetti", frame: "scallop", font: "playful", music: "musicbox", moment: "cubes", journey: ["develop", "ticket", "string", "date"], cover: "cupcakerow" },
    pal(["#ffb36b", "#ffe0b8", "#fff9ec"], "#7a3a5c", "#f0a93c", ["#ff7fa0", "#ffd166", "#7cc9b8"], "#6fbf8a", "#fffdf7", "#6b3250", "#6b3250"),
    { kicker: "365 days, 4 hours of sleep", title: "Kiaan is One!", subtitle: "cake first, nap after", message: "He can wave, he can wobble and he will absolutely put his face in the cake. Come and clap.", date: "20 March 2027", time: "4 pm to 6 pm", venue: "Little Oaks Play Café", address: "Whitefield, Bengaluru", signoff: "With love, two tired parents", monogram: "1" }, [], true,
    { about: (n) => ({ title: `${n} is One!`, message: "A wave, a wobble and a face full of cake. Come and clap for the whole first year." }) }),

  make("arangetram", "Arangetram", "Family", "Arangetram", "arangetram bharatanatyam kathak kuchipudi dance recital rangapravesham classical debut music concert",
    { world: "deco", opener: "eyes", design: "leaf", particle: "none", frame: "arch", font: "regal", music: "santoor", moment: "frames", journey: ["hold", "petals", "reel", "note"], cover: "stage" },
    pal(["#3a0d12", "#9a3a24", "#f2c07a"], "#2b090d", "#e8b64c", ["#d8342f", "#f2b53a", "#1f8a7a"], "#2f8a5a", "#fff8ec", "#430f14", "#fff1da"),
    { kicker: "Disciple of Guru Revathi", title: "Ananya's Arangetram", subtitle: "ten years, one stage, two hours", message: "From the first tatti metti to tonight. Please be seated by 5.45. The mallari waits for no one.", date: "24 July 2027", time: "6 pm", venue: "Rasika Ranjani Sabha", address: "Mylapore, Chennai", signoff: "With the blessings of her guru", monogram: "ॐ" }, [], true,
    { about: (n) => ({ kicker: "An evening of classical dance", title: `${n}'s Arangetram`, subtitle: "years of practice, one stage", message: "From the first step to tonight. Please be seated fifteen minutes early.", signoff: "With the blessings of the guru" }) }),

  make("pet-party", "Good Boy", "Birthdays", "Pet party", "pet party dog puppy cat birthday gotcha day paw adoption",
    { world: "garden", opener: "kite", design: "magazine", particle: "bubbles", frame: "scallop", font: "playful", music: "pop", moment: "cubes", journey: ["develop", "balloons", "deck", "date"], cover: "puppy" },
    pal(["#6fb7a0", "#cfe8d5", "#fff6de"], "#3a4a2a", "#e6a23c", ["#f2874b", "#ffd166", "#7ec4cf"], "#6aa84f", "#fffcf2", "#34431f", "#34431f"),
    { kicker: "Best paw forward", title: "Bruno Turns Two", subtitle: "guests of all sizes welcome", message: "There will be peanut butter cake, a sprinkler and at least one zoomie. Leads on until the gate shuts.", date: "13 March 2027", time: "4.30 pm", venue: "Cubbon Park, east lawn", address: "Bengaluru", signoff: "Tail wags, Bruno's humans", monogram: "B" }, [], true,
    { about: (n) => ({ title: `${n}'s Party`, signoff: "Tail wags" }) }),

  make("retirement", "Golden Hour", "Work & parties", "Retirement", "retirement superannuation service years last day farewell office golden",
    { world: "coast", opener: "shutter", design: "letter", particle: "none", frame: "plate", font: "romance", music: "piano", moment: "book", journey: ["mist", "flaps", "windows", "date"], cover: "planesunset" },
    pal(["#2b2f52", "#c9744a", "#ffd9a0"], "#22243f", "#e3ad58", ["#e07a4a", "#ffd29a", "#7a8fb8"], "#6f8f6a", "#fff9ee", "#2a2c49", "#fff4e2"),
    { kicker: "No alarm from Monday", title: "Mr Rao Signs Off", subtitle: "thirty-six years, never late once", message: "Join us for dinner, a few stories he would rather we didn't tell, and a long overdue round of applause.", date: "30 April 2027", time: "7 pm", venue: "Officers' Club", address: "Marina, Chennai", signoff: "With respect, the whole floor", monogram: "R" }, [], true,
    { about: (n) => ({ title: `${n} Signs Off`, subtitle: "a lifetime of work, one evening of thanks", message: "Join us for dinner, old stories and a long overdue round of applause." }) }),

  make("farewell", "See You Later", "Work & parties", "Farewell", "farewell goodbye send off school college batch seniors leaving party last day",
    { world: "skyline", opener: "duster", design: "magazine", particle: "confetti", frame: "plate", font: "modern", music: "pop", moment: "caps", journey: ["develop", "flaps", "string", "note"], cover: "planewing" },
    pal(["#0d4fa8", "#4f9fe6", "#e6f2ff"], "#0a2f66", "#ffc24a", ["#ff6b57", "#ffc24a", "#5fd0c5"], "#4fae86", "#fbfdff", "#0c2f5f", "#ffffff"),
    { kicker: "Batch of 2027", title: "The Last Bell", subtitle: "a farewell for our seniors", message: "One last assembly, no uniform. Bring a marker for the shirts and tissues for the speeches.", date: "27 February 2027", time: "5 pm", venue: "School Auditorium", address: "Vasant Kunj, Delhi", signoff: "From the juniors you trained", monogram: "27" }, [], true,
    { about: (n) => ({ kicker: "Not goodbye, just see you soon", title: `Farewell, ${n}`, subtitle: "one last evening together", message: "Join us to swap stories, say thank you and send them off in style.", signoff: "With warm wishes" }) }),

  make("shop-opening", "Shubh Aarambh", "Work & parties", "Shop opening", "shop opening inauguration grand opening store showroom office vastu shanti udghatan ribbon cutting new business ayudha puja vishwakarma",
    { world: "party", opener: "coins", design: "marquee", particle: "confetti", frame: "plate", font: "deco", music: "santoor", moment: "key", journey: ["hold", "scratch", "reel", "date"], cover: "litlane" },
    pal(["#1f4f46", "#5f9a80", "#fff0cf"], "#123a33", "#f0b43c", ["#e8503a", "#ffd166", "#3fa796"], "#4fa35a", "#fffbf0", "#143f37", "#fffaea"),
    { kicker: "Shubh aarambh", title: "Chai & Chapters Opens", subtitle: "books below, filter coffee above", message: "We cut the ribbon at eleven and the first hundred cups are on us. Come and be our first regular.", date: "7 May 2027", time: "11 am", venue: "Shop 4, Lake Road", address: "Panaji, Goa", signoff: "Shutters up, all welcome", monogram: "श्री" }, [], true,
    { ask: { label: "What's opening?", hint: "Chai & Chapters", needed: true }, about: (n) => ({ title: `${n} Opens`, subtitle: "be there when the shutters go up", message: "We cut the ribbon, light the lamp and open the doors. Come and be one of our first guests." }) }),

  make("sports-day", "Sports Day", "Work & parties", "Sports day", "sports day tournament annual sports school marathon race kabaddi football yoga day medal",
    { world: "skyline", opener: "powder", design: "chalk", particle: "confetti", frame: "plate", font: "poster", music: "pop", moment: "caps", journey: ["lens", "flaps", "reel", "note"], cover: "stadium" },
    pal(["#0f5fb8", "#63b3f0", "#eaf6ff"], "#0c3566", "#ffb81c", ["#e63946", "#ffb81c", "#2ec27e"], "#2ec27e", "#fbfdff", "#0d3460", "#ffffff"),
    { kicker: "On your marks", title: "Annual Sports Day", subtitle: "four houses, one trophy", message: "Sack race, relay and the parents' tug of war that got out of hand last year. Hats and water, please.", date: "18 December 2027", time: "8 am", venue: "School Ground", address: "Sector 15, Noida", signoff: "May the best house win", monogram: "1" }, [], true,
    { ask: { label: "Name of the event (optional)", hint: "Annual Sports Day" }, about: (n) => ({ title: n }) }),

  make("reunion", "Back Benchers", "Work & parties", "Reunion", "reunion alumni batch get together school college old friends family milan",
    { world: "deco", opener: "duster", design: "neon", particle: "sparks", frame: "deco", font: "deco", music: "lounge", moment: "deck", journey: ["unfold", "cards", "windows", "note"], cover: "mirrorball" },
    pal(["#14202e", "#3d5a6b", "#e6d2b0"], "#0f1822", "#f2b84f", ["#ff5d73", "#5fd3e0", "#ffd166"], "#4fa88a", "#fffaf0", "#18283a", "#fff4e0"),
    { kicker: "Roll call, 20 years late", title: "Class of 2007", subtitle: "less hair, same jokes", message: "Same canteen samosas, better parking. Bring one old photo and absolutely no salary talk.", date: "26 December 2027", time: "6 pm", venue: "The Old Canteen", address: "Fergusson College Road, Pune", signoff: "Attendance is compulsory", monogram: "07" }, [], true,
    { ask: { label: "Who is meeting? (optional)", hint: "Class of 2007" }, about: (n) => ({ kicker: "Roll call, a little late", title: n }) }),

  make("match-night", "Match Night", "Work & parties", "Match screening", "match night cricket ipl world cup screening final india football big screen stadium",
    { world: "skyline", opener: "powder", design: "news", particle: "confetti", frame: "plate", font: "poster", music: "dhol", moment: "city", journey: ["develop", "ticket", "deck", "date"], cover: "cricketball" },
    pal(["#0a2a5e", "#2b63b8", "#f5c98a"], "#081f47", "#ff9a1f", ["#ff7a1f", "#ffffff", "#2fa65a"], "#2fa65a", "#faf8f0", "#0c2550", "#ffffff"),
    { kicker: "Seats filling fast", title: "The Final, Live", subtitle: "projector, pakoras, prayers", message: "Nobody changes seats during a partnership. Nobody says we have won until we have won. Jerseys on.", date: "30 May 2027", time: "6.30 pm", venue: "Nikhil's Terrace", address: "Salt Lake, Kolkata", signoff: "Bring your lucky socks", monogram: "XI" }, [], true,
    { ask: { label: "Name of the event (optional)", hint: "The Final, Live" }, about: (n) => ({ title: n }) }),

  make("kitty", "Kitty Party", "Work & parties", "Kitty party", "kitty party ladies tambola housie theme lunch mocktail girls gang",
    { world: "deco", opener: "coins", design: "court", particle: "bubbles", frame: "deco", font: "deco", music: "lounge", moment: "crystals", journey: ["mist", "cards", "string", "note"], cover: "orangecocktail" },
    pal(["#3f1f5c", "#b0568f", "#ffd1a8"], "#2e1545", "#f2bd55", ["#ff6f91", "#ffc75f", "#7fd8c8"], "#55b08a", "#fff9f2", "#391a54", "#fff1e0"),
    { kicker: "House full, ladies", title: "April Kitty", subtitle: "tambola, mocktails, zero gossip", message: "Theme is florals. Full house wins the pot and the hostess picks the songs. Latecomers sing.", date: "16 April 2027", time: "1 pm", venue: "Rhea's Place", address: "Koregaon Park, Pune", signoff: "What's said here stays here", monogram: "♦" }, [], true,
    { about: (n) => ({ title: `${n}'s Kitty` }) }),

  make("music-night", "Mehfil Unplugged", "Work & parties", "Music night", "music night open mic ghazal karaoke gig concert unplugged antakshari jam live band poetry",
    { world: "deco", opener: "embers", design: "neon", particle: "sparks", frame: "plate", font: "modern", music: "lounge", moment: "starlamps", journey: ["words", "ticket", "windows", "date"], cover: "mic" },
    pal(["#1a1210", "#5a3326", "#e6a56b"], "#140d0b", "#f0b060", ["#ff6b3d", "#ffd28a", "#b85fa8"], "#6a9a6a", "#fff8ee", "#2b1913", "#fff1de"),
    { kicker: "One mic, no playback", title: "Mehfil Unplugged", subtitle: "ghazals, covers and one brave poem", message: "Forty cushions, two guitars and a tabla. Put your name on the slate if you would like a turn.", date: "12 June 2027", time: "8 pm", venue: "The Courtyard House", address: "Bandra West, Mumbai", signoff: "Shoes off, phones down", monogram: "♪" }, [], true,
    { ask: { label: "Name of the evening (optional)", hint: "Mehfil Unplugged" }, about: (n) => ({ title: n }) }),
];
