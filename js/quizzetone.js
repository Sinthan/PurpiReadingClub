/* "Il quizzetone": televote. Categories and questions are collapsible (<details>); a full podium
   closes the question and opens the next one still to vote; a sticky bar shows completion.
   Each reader builds a podium per question (gold 3 pt, silver 2, bronze 1), saved with
   PURPI.profile.answer("quizzetone_<id>", [ids]). Results stay hidden here: they are revealed by
   pages/awards.html. Options come from PURPI.library via each question's filter. */
(function () {
  const P = window.PURPI;
  if (!P || !P.library || !P.quizzetone || !P.profile || !P.televote) return;

  const POINTS = P.televote.POINTS;
  const GROUP_OVER = 14; /* more options than this: grouped by book */
  const MEDALS = ["oro", "argento", "bronzo"];
  const KEY = P.televote.key;
  const lib = P.library;
  const questions = P.quizzetone.questions;
  const tpl = document.getElementById("tv-q-tpl");
  const progress = document.querySelector("[data-tv-progress]");
  const bar = document.querySelector("[data-tv-bar]");

  const optionsFor = P.televote.optionsFor;

  const options = Object.fromEntries(questions.map((q) => [q.id, optionsFor(q)]));
  const picks = Object.fromEntries(questions.map((q) => [q.id, []]));


  /* ----- one question card ----- */
  function renderQuestion(q) {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.id = `tv-${q.id}`;
    node.dataset.q = q.id;
    node.name = `tv-${q.category}`; /* one open question per category (native where supported) */
    node.addEventListener("toggle", () => {
      if (!node.open) return;
      node.parentElement.querySelectorAll(":scope > details.tv-q[open]").forEach((d) => d !== node && (d.open = false));
    });
    node.querySelector("[data-title]").textContent = q.title;
    const hint = node.querySelector("[data-hint]");
    hint.textContent = q.hint || "";
    hint.hidden = !q.hint;
    const group = node.querySelector("[data-opts]");
    group.setAttribute("aria-label", q.title);
    const chip = (o, withNote) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tv-opt";
      b.dataset.id = o.id;
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<span class="tv-opt__medal" aria-hidden="true"></span><span class="tv-opt__name"></span><span class="tv-opt__note"></span>';
      b.querySelector(".tv-opt__name").textContent = o.name;
      b.querySelector(".tv-opt__note").textContent = withNote ? o.note : "";
      return b;
    };
    const list = options[q.id];
    if (list.length > GROUP_OVER && q.from !== "books") {
      /* long lists: one row per book, the book named once */
      group.classList.add("tv-opts--grouped");
      lib.books.forEach((book) => {
        const mine = list.filter((o) => o.book === book.slug);
        if (!mine.length) return;
        const row = document.createElement("div");
        row.className = "tv-group";
        const label = document.createElement("p");
        label.className = "tv-group__book";
        label.textContent = book.title;
        const chips = document.createElement("div");
        chips.className = "tv-group__chips";
        mine.forEach((o) => chips.append(chip(o, false)));
        row.append(label, chips);
        group.append(row);
      });
    } else {
      list.forEach((o) => group.append(chip(o, true)));
    }
    group.addEventListener("click", (ev) => {
      const btn = ev.target.closest(".tv-opt");
      if (btn) toggle(q.id, btn.dataset.id);
    });
    return node;
  }

  function paintPicks(qid) {
    const card = document.getElementById(`tv-${qid}`);
    const mine = picks[qid];
    card.querySelectorAll(".tv-opt").forEach((b) => {
      const i = mine.indexOf(b.dataset.id);
      b.setAttribute("aria-pressed", String(i >= 0));
      b.dataset.rank = i >= 0 ? String(i + 1) : "";
      b.querySelector(".tv-opt__medal").textContent = i >= 0 ? `${i + 1}°` : "";
      b.setAttribute("aria-label", i >= 0 ? `${b.querySelector(".tv-opt__name").textContent}, ${MEDALS[i]}` : b.querySelector(".tv-opt__name").textContent);
    });
    const status = card.querySelector("[data-mine]");
    status.textContent = mine.length
      ? `Il tuo podio: ${mine.map((id, i) => `${i + 1}° ${options[qid].find((o) => o.id === id).name}`).join(" · ")}`
      : "Nessun voto ancora.";
    card.classList.toggle("is-full", mine.length === POINTS.length);
    const state = card.querySelector("[data-state]");
    state.textContent = mine.length ? `${mine.length} su ${POINTS.length}` : "Da votare";
    card.classList.toggle("is-voted", mine.length > 0);
  }

  function toggle(qid, id) {
    const mine = picks[qid];
    const i = mine.indexOf(id);
    if (i >= 0) mine.splice(i, 1);
    else if (mine.length < POINTS.length) mine.push(id);
    else {
      const card = document.getElementById(`tv-${qid}`);
      card.classList.remove("is-nudge");
      void card.offsetWidth; /* restart the animation */
      card.classList.add("is-nudge");
      return;
    }
    P.profile.answer(KEY(qid), mine.slice());
    paintPicks(qid);
    paintProgress();
    if (mine.length === POINTS.length) {
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(() => advanceFrom(qid), 700);
    }
  }

  /* Opens the next question with no votes (same category first, then the next ones). */
  let advanceTimer = 0;
  function advanceFrom(qid) {
    const from = questions.findIndex((q) => q.id === qid);
    const next = questions.slice(from + 1).find((q) => !picks[q.id].length);
    document.getElementById(`tv-${qid}`).open = false;
    if (next) openQuestion(next, true);
  }

  function openQuestion(q, scroll) {
    const card = document.getElementById(`tv-${q.id}`);
    const cat = card.closest("details.tv-cat");
    document.querySelectorAll("details.tv-cat[open]").forEach((d) => d !== cat && (d.open = false));
    cat.open = true;
    card.open = true;
    if (scroll) card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function paintProgress() {
    const done = questions.filter((q) => picks[q.id].length).length;
    if (progress) progress.textContent = done === questions.length ? "Completato!" : `${done} / ${questions.length}`;
    if (bar) {
      bar.setAttribute("aria-valuenow", String(done));
      bar.style.setProperty("--done", done / questions.length);
    }
    document.querySelectorAll("details.tv-cat").forEach((cat) => {
      const mine = questions.filter((q) => q.category === cat.dataset.cat);
      const voted = mine.filter((q) => picks[q.id].length).length;
      const out = cat.querySelector("[data-cat-count]");
      out.textContent = `${voted}/${mine.length}`;
      cat.classList.toggle("is-done", voted === mine.length);
    });
  }

  function votesOf(profile, qid) {
    const a = profile && profile.answers && profile.answers[KEY(qid)];
    return a && Array.isArray(a.value) ? a.value : [];
  }

  /* ----- boot ----- */
  questions.forEach((q) => {
    const box = document.querySelector(`[data-tv-category="${q.category}"]`);
    if (box) box.append(renderQuestion(q));
  });
  document.querySelectorAll("[data-tv-loading]").forEach((el) => el.remove());

  /* Opening a category also opens its first question still to vote. */
  document.querySelectorAll("details.tv-cat").forEach((cat) => {
    cat.addEventListener("toggle", () => {
      if (!cat.open || cat.querySelector("details.tv-q[open]")) return;
      const mine = questions.filter((q) => q.category === cat.dataset.cat);
      const first = mine.find((q) => !picks[q.id].length) || mine[0];
      if (first) document.getElementById(`tv-${first.id}`).open = true;
    });
  });

  (async () => {
    const me = P.profile.current();
    if (me) {
      const mine = await P.profile.load(me);
      questions.forEach((q) => {
        picks[q.id] = votesOf(mine, q.id).filter((id) => options[q.id].some((o) => o.id === id)).slice(0, 3);
      });
    }
    questions.forEach((q) => paintPicks(q.id));
    paintProgress();
    openQuestion(questions.find((q) => !picks[q.id].length) || questions[0], false);
  })();
})();
