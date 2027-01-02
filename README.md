# Nyota

Photographic video invitations and ecards. Every template has its own 3D moment, and venue photos become a 3D flight. Nyota (न्योता) is Hindi for an invitation.

Pick a template, add your details and get a card that opens at a tap onto real photographs, with your names on or in something from the day itself: carved in marble, drawn in wet sand, lit in neon. Edit anything, download it as an MP4, or send a link that opens at a tap and collects RSVPs.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: add AI keys
npm run dev
```

Open http://localhost:3000. It works with no keys: a built-in, rule-based designer reads requests for changes.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production |
| `npm test` | Unit tests, including every AI adapter against a mock server |
| `npm run lint`, `npm run typecheck` | Static checks |

## What's inside

- **Search comes first** (`/create`, `/templates` and the home page): 203 festivals, pujas and programmes by any of their names, in English or Indian scripts, with typing slips forgiven. A state, a month, a look ("neon") or a colour works too. What's coming up is shown by date, with a calendar of the whole year (`src/lib/festivals.ts`, `src/lib/search.ts`).
- **See it before you use it**: every design in the search opens as a live card, to tap and scroll as a guest would, with the results still underneath (`src/components/See.tsx`).
- **Templates are the start**: pick one, fill in the details, choose the song, check every scene, watch the finished video, then send it. The full editor is one link away.
- **30 designs** for the names: marble, marigold petals, letterpress, instant photo, wet sand, small flames, playing card, frosted glass, marquee, brass plate, toy blocks, embroidery, magazine, foil balloons, neon, newspaper, rangoli, silk border, truck art, glazed tiles, cut paper and more (`src/lib/engine/designs.ts`, `designs-fest.ts`). Which ones suit which occasion is set in `src/lib/journey.ts`.
- **100 templates** for festivals across India, weddings, pujas, family events, birthdays and work. A design can also be lent to another day of the same faith and mood, in that day's own words, so nearly every occasion offers a choice.
- **37 openings**: carved doors, wax seal, butter pot, glass bangles, bonfire, marigold strings, kite, rakhi, dhol, banana leaf, flower carpet, stained glass, moon through a sieve and more (`src/lib/ways.ts` names them all).
- **A 3D moment in every template**: 40 different ones, such as a ring box, temple bells or a marigold tunnel, built from the card's own names, colours and photos. Guests turn it by scrolling and it plays in the MP4.
- **The venue in 3D (optional)**: one to four of the maker's own photos (far away, entrance, inside, detail) become one drone-style shot. Guests steer it by scrolling, and it plays by itself in the MP4. How far away everything is gets read from each photo on the maker's own device by Depth Anything V2 Small (`public/depth`, 27 MB, loaded only when a venue photo is added), so nothing is sent to another service and guests never download it. If it can't run, a simple room shape is used. It moves into and through each photo; it cannot fly round to a side nobody photographed.
- **A different path through every card**: 7 ways to reach the note, 9 to find the date, 5 to lay out functions or photos, in 3 orders. Each template has its own combination, and each prompt gets a fresh draw from what suits the occasion (`src/lib/journey.ts`). Memorials only get quiet ones.
- **173 library photographs in 13 scenes**, drawn afresh for each new card and then fixed by its `seed`, so a sent card always looks the same. A card's own photos come first. Gaps are filled by meaning: the venue's picture from its name, the note's from its words, each function's from what it is, and nothing from another faith (`src/lib/photos.ts`). The library can be searched, and every picture can be swapped.
- **49 tunes of our own**, one for each kind of day (shehnai, garba, kuthu, dhak, qawwali, lofi and more), which start when a guest opens the card, and 7 lettering sets.
- **A song on every card:** our tune for the day, a suggested Bollywood or Punjabi song, or a song the maker adds from their own files. Its main line lands as the names appear. Suggested songs (`src/lib/sounds.ts`) play in YouTube's own player from the label's audio upload, which shows a still album cover, and only when the maker picks one. They aren't in the MP4, which keeps our tune.
- **Studio**: chat-style changes, hand editing, up to six photos, a picture for each function, Surprise me, Shuffle library photos, your own song, recorded voice, undo, three sizes.
- **MP4 export** at 1080 px and 30 fps, encoded on the visitor's device with WebCodecs.
- **Guest page**: tap to open, then the card's own reveals by touch (each also has a plain button), countdown, map, calendar file, RSVP, personalised links (`?to=The Sharma family`), link preview image. `/demo/<template>` shows any template this way.

## Pictures

The library photographs come from the [WordPress Photo Directory](https://wordpress.org/photos/), released under CC0. `public/photos/credits.json` links to each one's page. CC0 covers copyright only: some pictures show hands or parts of people, so replace them with your own before using a card in advertising.

The velvet, satin, paper, wax, brooch and gilt textures in `public/textures/` were rendered for this project.

## AI providers

Set any key in `.env.local` and that provider appears in the studio. If one fails, the next is tried, then the built-in designer.

| Used for | Providers |
| --- | --- |
| Designing and editing cards | Claude, OpenAI, Gemini, Grok, Mistral, DeepSeek, Groq, OpenRouter, Ollama |
| One-off AI pictures | OpenAI, Gemini |
| Spoken messages | ElevenLabs |

Claude requests turn on Anthropic's server-side fallbacks, so another Claude model may answer if the first declines. Prompts and card text go to the provider you choose. Photos, songs and recordings are never sent to one.

Model names change often. Override any of them in `.env.local`.

## How it works

One JSON document, `Card` in `src/lib/card.ts`, describes a card. Models, templates and the editor all produce it, and `sanitizeCard` validates it every time.

| Path | Role |
| --- | --- |
| `src/lib/engine/` | The film. `draw(ctx, t)` depends only on time, so preview, guest page and MP4 match |
| `src/lib/sounds.ts` | Which tune each template and occasion plays, and which film songs to suggest |
| `src/lib/audio/` | Plays a tune under a card, and mixes it into the MP4 |
| `scripts/music/` | The instruments and the scores. `npm run music` (or `npm run music -- raag holi`) records them into `public/music`; it needs Microsoft Edge on Windows |
| `src/lib/composer.ts` | Built-in designer |
| `src/lib/directions.ts` | What each design is called |
| `src/lib/engine/space.ts` | Gives a flat photo depth (sky, ground, building, hall) and draws it in WebGL |
| `src/lib/engine/moments.ts`, `moments-fest.ts`, `solid.ts` | The 40 3D moments, and the small stage that lights and draws them |
| `src/lib/engine/depth.ts`, `space.ts` | Reading depth from a venue photo, and drawing that photo in 3D |
| `src/lib/engine/flight.ts` | The flight to the venue: camera moves, clouds and timing |
| `src/lib/server/` | AI providers, storage, rate limits |
| `src/app/api/` | HTTP routes |

## Before you go live

- Festival dates in `src/lib/festivals.ts` are for 2027. Those set by the moon can fall a day either side. Update them each year: the "coming up" row hides itself once 2027 is over.
- Cards and replies are files in `./data`. On serverless hosts connect Upstash Redis instead (on Vercel: Storage tab). Without it, a Vercel site refuses to save cards rather than lose them.
- Logging in is optional. Without it, the key to edit a card lives in the browser that made it; with it, the card is kept with the account (`src/lib/server/accounts.ts`). Passwords are stored as scrypt hashes and sessions as hashes of their cookie. Log in with Google needs `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (see `.env.example`). Emails are not verified and there is no password reset by email yet: that needs an email service.
- The first two cards of an account are free and each one after is ₹70 (`src/lib/price.ts`), through Razorpay. It switches on when `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are set; until then every card is free and needs no account. Test keys are ignored on the live Vercel site. Payments are always looked up with Razorpay before a card is unlocked (`src/lib/server/pay.ts`). The free count is per account and emails aren't verified, so a determined person could open a second account.
- Rate limits are kept in memory per server and trust `x-forwarded-for`. Behind several instances, or without a proxy that sets that header, add limits at the edge.
- Photos and recordings upload one at a time, so cards stay under upload caps such as Vercel's 4.5 MB per request. Saved cards use database space: allow up to about 5 MB for one with six photos and a song.

## Template stills

`public/stills` holds a finished picture of each template so galleries appear at once. After changing how a template looks, delete its files there (the page then draws it live) or save new ones from the canvas marked `data-still`. `public/stills/for` holds the same for designs lent to another day, named `<template>--<day>`; a test lists any that are missing.
