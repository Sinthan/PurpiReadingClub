/* "Il quizzetone": televote. Categories and questions are collapsible (<details>); a full podium
   closes the question and opens the next one still to vote; a sticky bar shows completion. Each reader builds a podium per question (gold 3 pt, silver 2, bronze 1),
   saved with PURPI.profile.answer("quizzetone_<id>", [ids]). The club ranking sums everyone's points
   (exported files in data/ + this browser). Options come from PURPI.library via each question's filter. */
(function () {
  const P = window.PURPI;
  if (!P || !P.library || !P.quizzetone || !P.profile) return;

  const POINTS = [3, 2, 1];
  const GROUP_OVER = 14; /* more options than this: grouped by book */
  const MEDALS = ["oro", "argento", "bronzo"];
  const KEY = (qid) => `quizzetone_${qid}`;
  /* These two books are drawn with CSS only (grey ghost, mirrored double): no accessory file. */
  const NO_COSTUME_FILE = new Set(["senzanima", "shylock"]);
  const costumeBase = (document.querySelector("[data-tv]") || {}).dataset?.costumes || "../assets/img/costumes/";
  const lib = P.library;
  const bookBySlug = Object.fromEntries(lib.books.map((b) => [b.slug, b]));
  const readers = Object.keys(P.readers);
  const questions = P.quizzetone.questions;
  const tpl = document.getElementById("tv-q-tpl");
  const progress = document.querySelector("[data-tv-progress]");
  const bar = document.querySelector("[data-tv-bar]");

  /* Options for a question: the list it draws from, filtered, in reading order. */
  function optionsFor(q) {
    const w = q.where || {};
    if (q.from === "books") {
      return lib.books
        .filter((b) => !w.before || b.year < w.before)
        .map((b) => ({ id: b.slug, name: b.title, book: b.slug, note: w.before ? String(b.year) : b.author }));
    }
    const order = Object.fromEntries(lib.books.map((b, i) => [b.slug, i]));
    return (lib[q.from] || [])
      .filter((x) => !w.gender || x.gender === w.gender)
      .filter((x) => !w.roles || w.roles.includes(x.role))
      .filter((x) => !w.villain || x.villain)
      .map((x) => ({ id: x.id, name: x.name, book: x.book, note: bookBySlug[x.book].title }))
      .sort((a, b) => order[a.book] - order[b.book]);
  }

  const options = Object.fromEntries(questions.map((q) => [q.id, optionsFor(q)]));
  const picks = Object.fromEntries(questions.map((q) => [q.id, []]));
  let everyone = null; /* { reader: profile } from files + this browser */

  function octo(slug) {
    const el = document.createElement("div");
    el.className = `octo octo--${slug}`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="octo__body"></span>';
    if (!NO_COSTUME_FILE.has(slug)) {
      const img = document.createElement("img");
      img.className = "octo__acc";
      img.alt = "";
      img.src = `${costumeBase}${slug}.svg`;
      el.append(img);
    }
    return el;
  }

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
    node.querySelector("[data-madeup]").hidden = !q.madeUp;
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
    refreshResults();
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

  /* ----- club ranking ----- */
  function votesOf(profile, qid) {
    const a = profile && profile.answers && profile.answers[KEY(qid)];
    return a && Array.isArray(a.value) ? a.value : [];
  }

  function paintResults(qid) {
    const card = document.getElementById(`tv-${qid}`);
    const list = card.querySelector("[data-results]");
    const voters = card.querySelector("[data-voters]");
    const score = {};
    const by = {};
    const voted = [];
    readers.forEach((r) => {
      const v = votesOf(everyone && everyone[r], qid);
      if (v.length) voted.push(r);
      v.slice(0, 3).forEach((id, i) => {
        score[id] = (score[id] || 0) + POINTS[i];
        (by[id] = by[id] || []).push(r);
      });
    });
    const ranked = Object.keys(score)
      .filter((id) => options[qid].some((o) => o.id === id))
      .sort((a, b) => score[b] - score[a] || a.localeCompare(b))
      .slice(0, 5);
    list.replaceChildren();
    if (!ranked.length) {
      const li = document.createElement("li");
      li.className = "tv-res__empty";
      li.textContent = "Ancora nessun voto.";
      list.append(li);
    }
    let lastScore = null;
    let lastRank = 0;
    ranked.forEach((id, i) => {
      const o = options[qid].find((x) => x.id === id);
      const rank = score[id] === lastScore ? lastRank : i + 1;
      lastScore = score[id];
      lastRank = rank;
      const li = document.createElement("li");
      li.className = `tv-res__item${rank === 1 ? " is-winner" : ""}`;
      li.innerHTML = '<span class="tv-res__rank"></span><span class="tv-res__name"></span><span class="tv-res__dots"></span><b class="tv-res__pts"></b>';
      li.querySelector(".tv-res__rank").textContent = `${rank}°`;
      li.querySelector(".tv-res__name").textContent = o.name;
      if (rank === 1) li.prepend(octo(o.book));
      by[id].forEach((r) => {
        const dot = document.createElement("i");
        dot.className = `tv-dot is-${r}`;
        dot.title = P.readers[r];
        li.querySelector(".tv-res__dots").append(dot);
      });
      li.querySelector(".tv-res__pts").textContent = `${score[id]} pt`;
      list.append(li);
    });
    voters.textContent = voted.length
      ? `Hanno votato: ${voted.map((r) => P.readers[r]).join(", ")}.`
      : "Nessuno ha ancora votato.";
  }

  async function refreshResults() {
    everyone = await P.profile.loadAll();
    questions.forEach((q) => paintResults(q.id));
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
    everyone = await P.profile.loadAll();
    if (me) {
      questions.forEach((q) => {
        picks[q.id] = votesOf(everyone[me], q.id).filter((id) => options[q.id].some((o) => o.id === id)).slice(0, 3);
      });
    }
    questions.forEach((q) => {
      paintPicks(q.id);
      paintResults(q.id);
    });
    paintProgress();
    openQuestion(questions.find((q) => !picks[q.id].length) || questions[0], false);
  })();
})();
