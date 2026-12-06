# Purpi Reading Club — Rewind

Static site (HTML + CSS + one small JS module, no build step). Deploy as-is on GitHub Pages.
Screens, in order: `index.html` → `pages/rewind.html` → `pages/recensioni.html` (prev/next buttons, no navbar).

```
index.html                 landing
pages/
  rewind.html              numbers, readers, insights, timeline, ranking
  recensioni.html          quotes, quiz, remix, stats on reviews, "Caso da analizzare"
assets/img/
  logo.png                 original logo
  logo-base.png            logo without pupils (landing eyes animation)
  logo-octopus.png         octopus only, transparent (mascot)
  costumes/<book>.svg      octopus costumes, used ONLY next to a specific book
  members/<name>.jpg       reader photos
  splat.svg
css/
  main.css                 entry point: imports only
  base/                    tokens (incl. reader colours), reset, typography
  layout/                  page shell, panels
  components/              paper, ink, reveal, reader, rewind-mark, button, pager, seal,
                           octo, stamp, stats, quote, quiz, remix, case-file, action, profile
  pages/                   landing, rewind, reviews (page-only rules)
js/                        classic scripts (no modules), so pages also work opened from disk
  seal-motion.js           landing: pupils follow mouse (desktop) / scroll (touch)
  whoami.js                landing: "Chi sei?" picker, opens the reader profile
  player.js                game pages: "Giochi come X" badge
  data/readers.js          the three readers (shared)
  data/reviews.js          written reviews from the PDF + hand-picked remix presets
  lib/utils.js             shared helpers (sentence split, shuffle, octopus markup)
  lib/profile.js           reader profiles saved in this browser (localStorage, no login)
  quiz.js                  "Indovina chi l'ha scritto": random rounds
  remix.js                 random / curated remixes, filter by reader
```

Reader colour legend (same as the club PDF): Agostino purple, Domenico green, Pasquale yellow.
Use `.is-agostino` / `.is-domenico` / `.is-pasquale` on any element to apply it.

Rules: raw values only in `base/tokens.css`; components never reference pages; one stylesheet per concern;
BEM-style class names; JS only for behaviour (pages still work without it). All data comes from the club PDF.

## Reader profiles

No accounts. The landing asks "Chi sei?"; the choice and every quiz answer / remix are stored in
`localStorage` under `purpi.profile.v1` (schema at the top of `js/lib/profile.js`).
Data lives only in the browser where it was saved. New games or questions should write through
`PURPI.profile.update(fn)` or `PURPI.profile.answer(id, value)`.
