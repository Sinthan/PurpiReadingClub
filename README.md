# Purpi Reading Club — Rewind

Static site (HTML + CSS + one small JS module, no build step). Deploy as-is on GitHub Pages.
Screens, in order: `index.html` → `pages/rewind.html` → `pages/recensioni.html` (prev/next buttons, no navbar).

```
index.html                 landing
pages/
  rewind.html              numbers, readers, insights, timeline, ranking
  recensioni.html          quotes, quiz, remix, stats on reviews, all reviews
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
                           octo, stamp, stats, quote, quiz, remix, voices
  pages/                   landing, rewind, reviews (page-only rules)
js/
  seal-motion.js           landing: pupils follow mouse (desktop) / scroll (touch)
```

Reader colour legend (same as the club PDF): Agostino purple, Domenico green, Pasquale yellow.
Use `.is-agostino` / `.is-domenico` / `.is-pasquale` on any element to apply it.

Rules: raw values only in `base/tokens.css`; components never reference pages; one stylesheet per concern;
BEM-style class names; JS only for behaviour. All data comes from the club PDF.
