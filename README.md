# Purpi Reading Club — Rewind

Static site (HTML + CSS + one small JS module, no build step). Deploy as-is on GitHub Pages.

```
index.html              landing
pages/                  one HTML file per page (rewind.html = placeholder)
assets/img/             logo.png (original), logo-base.png (no pupils), logo-octopus.png (octopus only, transparent), splat.svg, members/ (photos)
css/
  main.css              entry point: imports only
  base/                 tokens, reset, typography
  layout/               page shell
  components/           paper, ink, rewind-mark, button, seal, octo, stats (reusable, page-agnostic)
  pages/                page-specific layout (landing.css, rewind.css)
js/
  seal-motion.js        pupils follow mouse (desktop) / scroll (touch); optional enhancement
```

Rules: raw values only in `base/tokens.css`; components never reference pages; one stylesheet per concern; BEM-style class names; JS only for behaviour, never for styling values.
