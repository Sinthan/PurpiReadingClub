# Purpi Reading Club — Rewind

Static site (HTML + CSS + one small JS module, no build step). Deploy as-is on GitHub Pages.
Screens, in order: `index.html` → `pages/rewind.html` → `pages/infodump.html` → `pages/recensioni.html` → `pages/quizzetone.html` (prev/next buttons, no navbar).

```
index.html                 landing
pages/
  rewind.html              numbers, readers, insights, timeline, words of the year, ranking
  infodump.html            book trivia: pages, us vs Goodreads, years, authors' ages, author + settings maps,
                           screen, awards shelf, one fact per book
  recensioni.html          quotes, quiz, remix, stats on reviews, genres, words-read estimate, "Caso da analizzare"
  quizzetone.html          "Il quizzetone, non quello di Zambra": televote with club rankings
  coming-soon.html         locked page ("Coming soon!") until the next section is ready
  personale.html           per-reader page: stats, picks, quote, nickname, suggestions, shareable card
assets/img/
  logo.png                 original logo
  logo-base.png            logo without pupils (landing eyes animation)
  logo-octopus.png         octopus only, transparent (mascot)
  costumes/<book>.svg      octopus costumes, used ONLY next to a specific book
  members/<name>.jpg       reader photos
  caso/<name>.jpg          La senzanima "reviews" (pictures from the club PDF)
  splat.svg
  world.svg                world map for the info dump (Natural Earth 1:110m, public domain)
data/
  risposte-<reader>.json   exported answers, one file per reader (upload replaces it)
css/
  main.css                 entry point: imports only
  base/                    tokens (incl. reader colours), reset, typography
  layout/                  page shell, panels
  components/              paper, ink, reveal, reader, rewind-mark, button, pager, seal, hbar,
                           octo, stamp, stats, quote, quiz, remix, case-file, action, profile, televote, music
  pages/                   landing, rewind, infodump, reviews, quizzetone, locked, personale (page-only rules)
js/                        classic scripts (no modules), so pages also work opened from disk
  paper.js                 every page: random paper material, colour and torn edge per sheet
  seal-motion.js           landing: pupils follow mouse (desktop) / scroll (touch)
  whoami.js                landing: "Chi sei?" picker, opens the reader profile
  player.js                game pages: "Giochi come X" badge
  data/readers.js          the three readers (shared)
  data/reviews.js          written reviews from the PDF + hand-picked remix presets
  data/library.js          inside the books: characters, couples, animals, places, twists, scenes
  data/quizzetone.js       televote questions (each draws its options from library.js)
  data/facts.js            info dump: pool of verified curiosities per book
  data/personal.js         what each reader's shareable card shows
  quizzetone.js            televote: podium per question, club ranking
  infodump.js              one random curiosity per book, new set on every visit
  personale.js             reader picker + 1080x1350 PNG card (download / share)
  nav.js                   soft page changes (no reload) so the music keeps playing; loaded in <head>
  music.js                 generated lo-fi background loop (Web Audio, no files) + floating toggle
  lib/utils.js             shared helpers (sentence split, shuffle, octopus markup)
  lib/profile.js           reader profiles: browser copy + exported files in data/
  quiz.js                  "Indovina chi l'ha scritto": random rounds
  remix.js                 random / curated remixes, filter by reader
```

Reader colour legend (same as the club PDF): Agostino purple, Domenico green, Pasquale yellow.
Use `.is-agostino` / `.is-domenico` / `.is-pasquale` on any element to apply it.

Rules: raw values only in `base/tokens.css`; components never reference pages; one stylesheet per concern;
BEM-style class names; JS only for behaviour (pages still work without it). All data comes from the club PDF.

## Reader profiles

No accounts, no server. The landing asks "Chi sei?" once: the choice is final on that browser (one
reader per browser; "La tua pagina" shows only that reader). Every quiz answer,
quiz round, remix and future question/vote is saved in that browser.
To share them, each reader taps "Esporta le mie risposte" on the landing: it produces
`risposte-<reader>.json`. Upload it to `data/` in this repo (replacing the old one) and the site
shows it to everyone. Pages always merge the repo file with the reader's own browser copy.

Data layout and API: top of `js/lib/profile.js`. New games or questions write through
`PURPI.profile.record(list, value)` or `PURPI.profile.answer(questionId, value)`;
pages read with `PURPI.profile.load(id)` / `loadAll()`.

### Reset

- Everyone: replace the three files in `data/` with the empty ones (git history has them).
- One device: clear the site's data in the browser. It is the only way to change "Chi sei?" there,
  and it also deletes the local copy of the answers (export them first).

## Il quizzetone

Add a question with one line in `js/data/quizzetone.js`, e.g.
`{ id: "best-pg-maschile", category: "personaggi", title: "Best pg maschile", from: "characters", where: { gender: "m", roles: ["protagonist", "main"] } }`.
Options come from `js/data/library.js`; add characters/places/etc. there. Votes are saved as
`answers/quizzetone_<id>` = [gold, silver, bronze] and exported with the reader's file.

## Music

`js/music.js` plays a lo-fi loop generated in the browser (no audio files, no rights to clear).
Browsers only allow sound after a tap, so it starts on the first tap anywhere; the round button
top right switches it off (remembered per browser). `js/nav.js` loads pages without reloading,
so the music does not stop between pages; scripts marked `data-persist` run only once.
Opened from disk (file://) the site uses normal page loads and the music restarts on each page.
