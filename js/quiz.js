/* "Indovina chi l'ha scritto": a new random round of quotes on every load and on "Nuovo giro".
   Markup comes from <template id="quiz-item-tpl">; answer state and live score stay in CSS (quiz.css).
   Without JS the static round in the HTML still works.
   With a reader profile open (see js/lib/profile.js) every answer and round score is saved. */
(function () {
  const P = window.PURPI;
  const root = document.querySelector("[data-quiz]");
  if (!P || !P.utils || !P.books || !root) return;

  const U = P.utils;
  const ROUND = 6;
  const PER_READER = ROUND / 3;
  const list = root.querySelector("[data-quiz-list]");
  const tpl = document.getElementById("quiz-item-tpl");
  const again = root.querySelector("[data-quiz-again]");
  const verdict = root.querySelector("[data-quiz-verdict]");
  const costumeBase = root.dataset.costumes || "";
  const VERDICTS = [
    [6, "6 su 6: telepatia da club. Li conosci meglio di loro."],
    [4, "Niente male: hai letto le recensioni, non solo i voti."],
    [2, "A metà strada: serve una rilettura."],
    [0, "Peccato Capitale. Rifai il giro."],
  ];

  /* Every sentence of every written review is a candidate question. */
  const pool = [];
  P.books.forEach((book) => {
    Object.keys(P.readers).forEach((reader) => {
      const review = book.reviews[reader];
      if (!review) return;
      const short = U.words(review) <= 4;
      U.sentences(review).forEach((text) => {
        const n = U.words(text);
        if (n <= 28 && (n >= 3 || short)) pool.push({ book, reader, text, key: `${book.slug}:${reader}` });
      });
    });
  });

  let round = 0;
  let roundId = "";
  let roundSaved = false;
  let lastKeys = new Set();

  /* Two quotes per reader, from different reviews and (when possible) different books,
     avoiding the previous round's quotes. */
  function draw() {
    const picked = [];
    const usedReviews = new Set();
    const usedBooks = new Set();
    Object.keys(P.readers).forEach((reader) => {
      const mine = pool.filter((q) => q.reader === reader);
      const fresh = U.shuffle(mine.filter((q) => !lastKeys.has(q.text)));
      const rest = U.shuffle(mine.filter((q) => lastKeys.has(q.text)));
      let n = 0;
      for (const strictBooks of [true, false]) {
        for (const q of fresh.concat(rest)) {
          if (n === PER_READER) break;
          if (usedReviews.has(q.key) || (strictBooks && usedBooks.has(q.book.slug))) continue;
          usedReviews.add(q.key);
          usedBooks.add(q.book.slug);
          picked.push(q);
          n++;
        }
      }
    });
    lastKeys = new Set(picked.map((q) => q.text));
    return U.shuffle(picked);
  }

  function renderItem(q, i) {
    const node = tpl.content.firstElementChild.cloneNode(true);
    const id = `r${round}-q${i}`;
    Object.assign(node.dataset, { book: q.book.slug, reader: q.reader, text: q.text });
    node.querySelector("[data-book]").textContent = q.book.title;
    const quote = node.querySelector("[data-quote]");
    quote.id = `${id}-quote`;
    quote.textContent = `«${q.text}»`;
    node.querySelector("[data-octo]").replaceWith(U.octo(q.book, costumeBase));
    const set = node.querySelector("fieldset");
    set.setAttribute("aria-describedby", quote.id);
    set.querySelector("legend").textContent = `Chi l’ha scritto? Domanda ${i + 1} di ${ROUND}`;
    set.querySelectorAll("label").forEach((label) => {
      const input = label.querySelector("input");
      input.name = id;
      if (input.value === q.reader) label.setAttribute("data-ok", "");
    });
    node.querySelector("[data-ko]").textContent = `No: era di ${P.readers[q.reader]}.`;
    return node;
  }

  function newRound() {
    round++;
    roundId = `${Date.now().toString(36)}-${round}`;
    roundSaved = false;
    list.replaceChildren(...draw().map(renderItem));
    verdict.textContent = "";
  }

  /* Saves one answer to the open profile (no profile = nothing saved). */
  function saveAnswer(input) {
    const item = input.closest(".quiz__item");
    if (!P.profile || !item || !item.dataset.reader) return;
    const chosen = input.value;
    P.profile.update((profile, me) => {
      profile.quiz.answers.push({
        round: roundId,
        at: new Date().toISOString(),
        book: item.dataset.book,
        text: item.dataset.text,
        correct: item.dataset.reader,
        chosen,
        ok: chosen === item.dataset.reader,
        self: item.dataset.reader === me,
      });
    });
  }

  root.addEventListener("change", (ev) => {
    saveAnswer(ev.target);
    const answered = list.querySelectorAll("input:checked").length;
    if (answered < ROUND) return;
    const score = list.querySelectorAll("[data-ok] input:checked").length;
    verdict.textContent = VERDICTS.find(([min]) => score >= min)[1];
    if (!roundSaved && P.profile) {
      roundSaved = true;
      P.profile.update((profile) => profile.quiz.rounds.push({ id: roundId, at: new Date().toISOString(), score, total: ROUND }));
    }
  });

  again.hidden = false;
  again.addEventListener("click", () => {
    newRound();
    root.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  newRound();
})();
