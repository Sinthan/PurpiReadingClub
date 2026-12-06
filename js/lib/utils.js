/* Shared helpers for the reviews page. Classic script: exposes window.PURPI.utils. */
(function () {
  const P = (window.PURPI = window.PURPI || {});

  const words = (text) => (text.match(/[\p{L}\p{N}’'./]+/gu) || []).length;

  /* Splits a review into sentences without breaking "libr…ok"-style ellipses. */
  const sentences = (text) =>
    text
      .replace(/\s*\[…\]\s*$/, "")
      .split(/(?<=[.!?…])\s+(?=[\p{Lu}«“"(])/u)
      .map((s) => s.trim())
      .filter(Boolean);

  /* Splits a sentence into clauses at commas / semicolons (keeps the punctuation). */
  const clauses = (sentence) =>
    sentence
      .split(/(?<=[,;:])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  /* Octopus mascot markup; costume only for a specific book. */
  const octo = (book, costumeBase) => {
    const el = document.createElement("div");
    el.className = `octo octo--${book.slug}`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="octo__body"></span>';
    if (book.costume) {
      const img = document.createElement("img");
      img.className = "octo__acc";
      img.src = `${costumeBase}${book.slug}.svg`;
      img.alt = "";
      el.append(img);
    }
    return el;
  };

  P.utils = { words, sentences, clauses, shuffle, pick, octo };
})();
