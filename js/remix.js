/* Remix: ransom-note collages of real review fragments.
   "Remix casuale" builds a new random collage (optionally from one reader only);
   "Remix d'autore" cycles through the hand-picked presets in the data file.
   Without JS the first preset is shown statically.
   With a reader profile open, remixes are counted and "Salva nel profilo" keeps the current one. */
(function () {
  const P = window.PURPI;
  const root = document.querySelector("[data-remix]");
  if (!P || !P.utils || !P.books || !root) return;

  const U = P.utils;
  const note = root.querySelector("[data-remix-note]");
  const title = note.querySelector("[data-remix-title]");
  const text = note.querySelector("[data-remix-text]");
  const src = note.querySelector("[data-remix-src]");
  const controls = root.querySelector("[data-remix-controls]");
  const bySlug = Object.fromEntries(P.books.map((b) => [b.slug, b]));

  /* Fragment pool: clauses of 2-12 words from every written review, plus the preset pieces. */
  const pool = [];
  const seen = new Set();
  const norm = (t) => t.toLowerCase().replace(/[\s.,;:!?…()]+$/u, "").replace(/^[\s.,;:!?…()]+/u, "");
  const add = (reader, book, t) => {
    const key = norm(t);
    if (seen.has(key)) return;
    seen.add(key);
    pool.push({ reader, book, text: t });
  };
  P.books.forEach((book) => {
    Object.keys(P.readers).forEach((reader) => {
      const review = book.reviews[reader];
      if (!review) return;
      U.sentences(review).forEach((s) => {
        const n = U.words(s);
        if (n >= 2 && n <= 12) add(reader, book.slug, s);
        U.clauses(s).forEach((c) => {
          const m = U.words(c);
          if (m >= 2 && m <= 12 && c !== s) add(reader, book.slug, c);
        });
      });
    });
  });
  P.remixPresets.forEach((preset) => preset.pieces.forEach((p) => add(p.reader, p.book, p.text)));

  const saveBtn = controls.querySelector("[data-remix-save]");
  let presetIndex = 0;
  let randomCount = 0;
  let currentRemix = { title: P.remixPresets[0] ? P.remixPresets[0].title : "", pieces: P.remixPresets[0] ? P.remixPresets[0].pieces : [] };

  function render(heading, pieces) {
    currentRemix = { title: heading, pieces: pieces.map(({ reader, book, text: t }) => ({ reader, book, text: t })) };
    setSaved(false);
    const spans = pieces.map((p, i) => {
      const span = document.createElement("span");
      span.className = `frag is-${p.reader}`;
      span.style.setProperty("--i", i);
      span.style.setProperty("--r", `${Math.round(Math.random() * 16 - 8)}deg`);
      span.title = `${P.readers[p.reader]} su ${bySlug[p.book].title}`;
      span.textContent = p.text;
      return span;
    });
    title.textContent = heading;
    text.replaceChildren(...spans.flatMap((s) => [s, " "]));
    const books = [...new Set(pieces.map((p) => bySlug[p.book].title))];
    src.textContent = `Pezzi da: ${books.join(", ")}.`;
  }

  /* 5-6 fragments, at most two from the same review; with "tutti", at least one per reader. */
  function randomPieces(who) {
    const candidates = U.shuffle(who === "tutti" ? pool : pool.filter((p) => p.reader === who));
    const size = 5 + Math.floor(Math.random() * 2);
    const perReview = {};
    const out = [];
    if (who === "tutti") {
      Object.keys(P.readers).forEach((r) => {
        const first = candidates.find((p) => p.reader === r);
        if (first) out.push(first);
      });
    }
    for (const p of candidates) {
      if (out.length >= size) break;
      const key = `${p.book}:${p.reader}`;
      const overlaps = out.some((o) => norm(o.text).includes(norm(p.text)) || norm(p.text).includes(norm(o.text)));
      if (out.includes(p) || overlaps || (perReview[key] || 0) >= 2) continue;
      perReview[key] = (perReview[key] || 0) + 1;
      out.push(p);
    }
    return U.shuffle(out);
  }

  function showRandom() {
    const who = (controls.querySelector('input[name="remix-who"]:checked') || {}).value || "tutti";
    randomCount++;
    const suffix = who === "tutti" ? "" : ` · solo ${P.readers[who]}`;
    render(`Remix casuale #${randomCount}${suffix}`, randomPieces(who));
    if (P.profile) P.profile.update((profile) => profile.remix.random++);
  }

  function showPreset() {
    presetIndex = (presetIndex + 1) % P.remixPresets.length;
    const preset = P.remixPresets[presetIndex];
    render(`Remix d’autore ${presetIndex + 1}/${P.remixPresets.length} · ${preset.title}`, preset.pieces);
    if (P.profile) P.profile.update((profile) => profile.remix.preset++);
  }

  /* "Salva nel profilo": visible only with a profile open; one save per remix. */
  function setSaved(saved) {
    saveBtn.disabled = saved;
    saveBtn.querySelector("[data-label]").textContent = saved ? "Salvato nel profilo" : "Salva nel profilo";
  }
  function paintSave() {
    saveBtn.hidden = !(P.profile && P.profile.current());
  }
  saveBtn.addEventListener("click", () => {
    const snapshot = { at: new Date().toISOString(), ...currentRemix };
    if (P.profile && P.profile.update((profile) => profile.remix.saved.push(snapshot))) setSaved(true);
  });
  if (P.profile) window.addEventListener(P.profile.EVENT, paintSave);
  paintSave();

  controls.hidden = false;
  controls.querySelector("[data-remix-random]").addEventListener("click", showRandom);
  controls.querySelector("[data-remix-preset]").addEventListener("click", showPreset);
  controls.addEventListener("change", showRandom);
})();
