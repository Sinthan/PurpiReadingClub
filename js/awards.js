/* "Purpi Reading Club 26 - The Awards": results of the Quizzetone and of the club's games.
   Numbers come only from the answer files uploaded to data/ (no browser copy), so everyone sees
   the same page. Locked ("Coming soon!") until all three files contain Quizzetone votes;
   ?anteprima shows it early with the files available so far. Award envelopes open on tap and
   stay open on this browser (localStorage). */
(function () {
  const P = window.PURPI;
  const root = document.querySelector("[data-aw]");
  const vault = document.querySelector("[data-aw-locked]");
  if (!P || !root || !vault || !P.library || !P.quizzetone || !P.profile || !P.televote) return;

  const T = P.televote;
  const lib = P.library;
  const NAME = P.readers;
  const readers = Object.keys(NAME);
  const questions = P.quizzetone.questions;
  const books = Object.fromEntries(lib.books.map((b) => [b.slug, b]));
  const MEDAL = ["oro", "argento", "bronzo"];
  const OPEN_KEY = "purpi.awards.open.v1";
  const COSTUMES = "../assets/img/costumes/";
  /* These two books are drawn with CSS only (grey ghost, mirrored double): no accessory file. */
  const NO_COSTUME_FILE = new Set(["senzanima", "shylock"]);
  const isDown = (q) => q.category === "ribasso";

  /* ----- helpers ----- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const fmt = (n, d = 0) => Number(n).toLocaleString("it-IT", { maximumFractionDigits: d });
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const plural = (n, one, many) => `${fmt(n)} ${n === 1 ? one : many}`;
  const join = (xs) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} e ${xs[xs.length - 1]}`);
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  const values = (m) => Object.values(m || {});

  function octo(slug) {
    const o = el("div", `octo octo--${slug}`);
    o.setAttribute("aria-hidden", "true");
    o.append(el("span", "octo__body"));
    if (!NO_COSTUME_FILE.has(slug)) {
      const img = el("img", "octo__acc");
      img.src = `${COSTUMES}${slug}.svg`;
      img.alt = "";
      o.append(img);
    }
    return o;
  }

  function avatar(r, size) {
    const img = el("img", "avatar");
    img.src = `../assets/img/members/${r}.jpg`;
    img.alt = "";
    img.width = img.height = size;
    return img;
  }

  /* Readers with the highest value (ties included); empty if the best is not above `floor`. */
  function leaders(scores, floor = 0) {
    const best = Math.max(...Object.values(scores));
    return best > floor ? Object.keys(scores).filter((r) => scores[r] === best) : [];
  }

  /* Competition ranking (1, 1, 3): ties share the rank. */
  function rankRows(rows, key) {
    rows.forEach((row, i) => {
      row.rank = i && key(row) === key(rows[i - 1]) ? rows[i - 1].rank : i + 1;
    });
    return rows;
  }

  /* ----- state ----- */
  let data = {}; /* reader -> profile from the repo file (or null) */
  let voters = []; /* readers whose file has at least one vote */
  let results = []; /* one tally per question */
  let opened = new Set();
  try {
    opened = new Set(JSON.parse(localStorage.getItem(OPEN_KEY)) || []);
  } catch (err) {
    /* storage off: envelopes simply start closed */
  }
  const saveOpened = () => {
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify([...opened]));
    } catch (err) {
      /* ignore */
    }
  };

  /* ----- the count ----- */
  function tally(q) {
    const options = T.optionsFor(q);
    const order = Object.fromEntries(options.map((o, i) => [o.id, i]));
    const byId = Object.fromEntries(options.map((o) => [o.id, o]));
    const score = {};
    const marks = {};
    const ballots = {};
    voters.forEach((r) => {
      const pod = T.podium(data[r], q, options);
      if (!pod.length) return;
      ballots[r] = pod;
      pod.forEach((id, i) => {
        score[id] = (score[id] || 0) + T.POINTS[i];
        (marks[id] = marks[id] || []).push({ reader: r, place: i });
      });
    });
    const ids = Object.keys(score).sort((a, b) => score[b] - score[a] || order[a] - order[b]);
    const rows = rankRows(
      ids.map((id) => ({ id, item: byId[id], book: byId[id].book, points: score[id], marks: marks[id].sort((a, b) => a.place - b.place) })),
      (row) => row.points
    );
    const who = Object.keys(ballots);
    const winners = rows.filter((row) => row.rank === 1);
    const badges = [];
    if (winners.length > 1) badges.push("Ex aequo");
    if (who.length > 1 && winners.length === 1) {
      const w = winners[0].id;
      if (who.every((r) => ballots[r][0] === w)) badges.push("Unanime");
      else if (who.every((r) => ballots[r].includes(w))) badges.push("Sul podio di tutti");
    }
    return { q, options, ballots, voters: who, rows, winners, badges, total: sum(rows.map((row) => row.points)) };
  }

  /* ----- award card with an envelope ----- */
  function card(spec) {
    const { id, title, hint, rows, down, badges = [], kicker, empty } = spec;
    const art = el("article", `aw-card${down ? " aw-card--down" : ""}`);
    art.dataset.awCard = id;
    const head = el("header", "aw-card__head");
    if (kicker) head.append(el("p", "aw-card__kicker", kicker));
    head.append(el("h3", "aw-card__title", title));
    if (hint) head.append(el("p", "aw-card__hint", hint));
    art.append(head);

    const res = el("div", "aw-res");
    res.id = `aw-res-${id}`;
    res.tabIndex = -1;
    const btn = el("button", "aw-env");
    btn.type = "button";
    btn.setAttribute("aria-controls", res.id);
    btn.innerHTML = '<svg viewBox="0 0 48 36" aria-hidden="true"><rect x="2" y="4" width="44" height="30" rx="4" fill="currentColor"/><path d="M4 7l20 15L44 7" fill="none" stroke="var(--env-line)" stroke-width="3" stroke-linejoin="round"/><circle cx="24" cy="22" r="5.5" fill="var(--env-seal)"/></svg><span>Apri la busta</span>';

    const winners = rows.filter((row) => row.rank === 1);
    if (!winners.length) {
      res.append(el("p", "aw-card__empty", empty || "Nessun voto per questo premio."));
    } else {
      const win = el("div", "aw-win");
      const octos = el("div", "aw-win__octos");
      [...new Set(winners.map((w) => w.book))].slice(0, 2).forEach((b) => octos.append(octo(b)));
      win.append(octos);
      const txt = el("div", "aw-win__txt");
      txt.append(el("p", "aw-win__label", down ? "Il premio (purtroppo) va a" : "Il premio va a"));
      txt.append(el("p", "aw-win__name", join(winners.map((w) => w.name || w.item.name))));
      const w0 = winners[0];
      txt.append(el("p", "aw-win__note", `${winners.length === 1 ? (w0.note || w0.item.note) + " · " : ""}${plural(w0.points, "punto", "punti")}`));
      if (badges.length) {
        const b = el("p", "aw-badges");
        badges.forEach((t) => b.append(el("span", "aw-badge", t)));
        txt.append(b);
      }
      win.append(txt);
      res.append(win);

      const pod = el("ol", "aw-pod");
      rows.filter((row) => row.rank <= 3).forEach((row) => {
        const li = el("li", "aw-pod__row");
        li.dataset.rank = row.rank;
        const medal = el("span", "aw-pod__medal", String(row.rank));
        medal.setAttribute("aria-label", MEDAL[row.rank - 1]);
        li.append(medal);
        const name = el("span", "aw-pod__name", row.name || row.item.name);
        const note = row.note || (row.item && row.item.note);
        if (note) name.append(el("small", "", note));
        li.append(name);
        if (row.marks) {
          const dots = el("span", "aw-dots");
          row.marks.forEach((m) => {
            const d = el("i", `aw-dot is-${m.reader}`, NAME[m.reader][0]);
            d.dataset.place = m.place + 1;
            d.title = `${NAME[m.reader]}: ${MEDAL[m.place]}`;
            d.setAttribute("aria-label", d.title);
            dots.append(d);
          });
          li.append(dots);
        }
        li.append(el("b", "aw-pod__pts", `${fmt(row.points)} pt`));
        pod.append(li);
      });
      res.append(pod);
    }
    art.append(btn, res);
    setOpen(art, opened.has(id), false);
    btn.addEventListener("click", () => {
      setOpen(art, true, true);
      opened.add(id);
      saveOpened();
      paintAll();
      res.focus({ preventScroll: true });
    });
    return art;
  }

  function setOpen(art, open, animate) {
    const btn = art.querySelector(".aw-env");
    const res = art.querySelector(".aw-res");
    art.classList.toggle("is-open", open);
    art.classList.toggle("is-fresh", open && animate);
    btn.hidden = open;
    btn.setAttribute("aria-expanded", String(open));
    res.hidden = !open;
  }

  const cards = () => [...root.querySelectorAll("[data-aw-card]")];
  function paintAll() {
    const btn = root.querySelector("[data-aw-all]");
    const all = cards().every((c) => c.classList.contains("is-open"));
    btn.textContent = all ? "Richiudi tutte le buste" : "Apri tutte le buste";
  }

  /* ----- sections ----- */
  function paintHero() {
    const tiles = root.querySelector("[data-aw-tiles]");
    const points = sum(results.map((r) => r.total));
    const unanimous = results.filter((r) => r.badges.includes("Unanime")).length;
    [
      [voters.length, voters.length === 1 ? "giurato" : "giurati"],
      [questions.length, "premi in palio"],
      [points, "punti assegnati"],
      [unanimous, unanimous === 1 ? "premio all’unanimità" : "premi all’unanimità"],
    ].forEach(([v, l]) => {
      const t = el("div", "tile");
      t.append(el("b", "", fmt(v)), el("span", "", l));
      tiles.append(t);
    });
    const missing = readers.filter((r) => !voters.includes(r)).map((r) => NAME[r]);
    root.querySelector("[data-aw-note]").textContent = missing.length
      ? `Anteprima: mancano ancora i voti di ${join(missing)}.`
      : "Risultati calcolati dai file risposte caricati sul sito.";
  }

  function paintCategories() {
    results.forEach((r, i) => {
      const box = root.querySelector(`[data-aw-cat="${r.q.category}"]`);
      if (!box) return;
      box.append(card({
        id: r.q.id,
        kicker: `Premio ${i + 1} di ${questions.length}`,
        title: r.q.title,
        hint: r.q.hint,
        rows: r.rows,
        badges: r.badges,
        down: isDown(r.q),
      }));
    });
  }

  /* Points per book: every award counts for the book its winner comes from. */
  function bookPoints(filter) {
    const pts = Object.fromEntries(lib.books.map((b) => [b.slug, 0]));
    const awards = Object.fromEntries(lib.books.map((b) => [b.slug, new Set()]));
    results.filter(filter).forEach((r) => r.rows.forEach((row) => {
      pts[row.book] += row.points;
      awards[row.book].add(r.q.id);
    }));
    return { pts, awards };
  }

  function bookRows(pts, awards) {
    return rankRows(
      lib.books.filter((b) => pts[b.slug] > 0)
        .sort((a, b) => pts[b.slug] - pts[a.slug] || lib.books.indexOf(a) - lib.books.indexOf(b))
        .map((b) => ({ id: b.slug, book: b.slug, name: b.title, note: `${b.author} · ${plural(awards[b.slug].size, "premio", "premi")}`, points: pts[b.slug] })),
      (row) => row.points
    );
  }

  function paintFinale() {
    const box = root.querySelector("[data-aw-finale]");
    const up = bookPoints((r) => !isDown(r.q));
    const down = bookPoints((r) => isDown(r.q));
    box.append(card({
      id: "purpi-oro", kicker: "Il premio finale", title: "Il Purpi d’oro",
      hint: "Il libro dell’anno: chi ha raccolto più punti in tutti i premi.",
      rows: bookRows(up.pts, up.awards),
    }));
    box.append(card({
      id: "purpi-latta", kicker: "Il premio finale al ribasso", title: "Il Purpi di latta",
      hint: "Chi ha raccolto più punti nella gara al ribasso.",
      rows: bookRows(down.pts, down.awards), down: true,
    }));

    /* The most awarded single entry (character, couple, place...): points in more than one award. */
    const items = {};
    results.filter((r) => !isDown(r.q)).forEach((r) => r.rows.forEach((row) => {
      const key = `${r.q.from}:${row.id}`;
      const it = (items[key] = items[key] || { name: row.item.name, book: row.book, points: 0, awards: [] });
      it.points += row.points;
      it.awards.push(r.q.title);
    }));
    const multi = Object.values(items).filter((it) => it.awards.length > 1)
      .sort((a, b) => b.awards.length - a.awards.length || b.points - a.points);
    if (multi.length) {
      const it = multi[0];
      const f = el("div", "aw-fact aw-fact--wide");
      f.append(octo(it.book));
      const t = el("div");
      t.append(el("p", "aw-fact__kicker", "Il pigliatutto"));
      t.append(el("p", "aw-fact__big", it.name));
      t.append(el("p", "", `Punti in ${plural(it.awards.length, "premio", "premi")} (${join(it.awards)}), ${plural(it.points, "punto", "punti")} in tutto.`));
      f.append(t);
      box.append(f);
    }
  }

  function paintMedals() {
    const medals = Object.fromEntries(lib.books.map((b) => [b.slug, [0, 0, 0]]));
    results.filter((r) => !isDown(r.q)).forEach((r) => r.rows.filter((row) => row.rank <= 3).forEach((row) => {
      medals[row.book][row.rank - 1] += 1;
    }));
    const key = (b) => medals[b.slug].join("-");
    const rows = rankRows(
      lib.books.filter((b) => sum(medals[b.slug]))
        .sort((a, b) => medals[b.slug][0] - medals[a.slug][0] || medals[b.slug][1] - medals[a.slug][1] || medals[b.slug][2] - medals[a.slug][2] || lib.books.indexOf(a) - lib.books.indexOf(b))
        .map((b) => ({ b })),
      (row) => key(row.b)
    );
    const box = root.querySelector("[data-aw-medals]");
    if (!rows.length) box.append(el("li", "aw-card__empty", "Ancora nessuna medaglia."));
    rows.forEach(({ b, rank }) => {
      const li = el("li", "aw-medals__row");
      li.append(el("span", "aw-medals__rank", String(rank)), octo(b.slug));
      const name = el("span", "aw-medals__name", b.title);
      name.append(el("small", "", `proposto da ${NAME[b.by]}`));
      li.append(name);
      const m = el("span", "aw-medals__set");
      medals[b.slug].forEach((n, i) => {
        const chip = el("span", `aw-m aw-m--${i + 1}${n ? "" : " is-zero"}`, String(n));
        chip.title = `${plural(n, MEDAL[i], ["ori", "argenti", "bronzi"][i])}`;
        chip.setAttribute("aria-label", chip.title);
        m.append(chip);
      });
      li.append(m);
      box.append(li);
    });

    const { pts } = bookPoints((r) => !isDown(r.q));
    const max = Math.max(1, ...Object.values(pts));
    const bars = root.querySelector("[data-aw-points]");
    lib.books.slice().sort((a, b) => pts[b.slug] - pts[a.slug] || lib.books.indexOf(a) - lib.books.indexOf(b)).forEach((b) => {
      const li = el("li");
      const track = el("span", "hbar__track");
      const bar = el("i");
      bar.style.setProperty("--v", (pts[b.slug] / max).toFixed(4));
      track.append(bar);
      li.append(el("span", "hbar__label", b.title), track, el("b", "hbar__value", `${fmt(pts[b.slug])} pt`));
      bars.append(li);
    });
  }

  function paintJury() {
    const pairs = root.querySelector("[data-aw-pairs]");
    const jury = root.querySelector("[data-aw-jury]");
    if (voters.length < 2) {
      pairs.append(el("p", "panel__note", "Le affinità di voto arrivano quando votano almeno due giurati."));
    } else {
      const list = [];
      voters.forEach((a, i) => voters.slice(i + 1).forEach((b) => {
        let shared = 0;
        let golds = 0;
        let both = 0;
        results.forEach((r) => {
          const x = r.ballots[a];
          const y = r.ballots[b];
          if (!x || !y) return;
          both += 1;
          shared += x.filter((id) => y.includes(id)).length;
          if (x[0] === y[0]) golds += 1;
        });
        list.push({ a, b, both, golds, score: both ? shared / (3 * both) : 0 });
      }));
      const best = Math.max(...list.map((p) => p.score));
      const worst = Math.min(...list.map((p) => p.score));
      list.sort((p, q) => q.score - p.score).forEach((p) => {
        const c = el("div", "aw-pair");
        const faces = el("div", "aw-pair__faces");
        [p.a, p.b].forEach((r) => {
          const s = el("span", `is-${r}`);
          s.append(avatar(r, 48));
          faces.append(s);
        });
        c.append(faces);
        c.append(el("p", "aw-pair__names", `${NAME[p.a]} e ${NAME[p.b]}`));
        c.append(el("p", "aw-pair__pct", `${pct(p.score, 1)}%`));
        c.append(el("p", "aw-pair__note", `di scelte in comune sul podio · ${plural(p.golds, "oro uguale", "ori uguali")} su ${plural(p.both, "premio", "premi")}`));
        if (list.length > 1 && best !== worst) {
          if (p.score === best) c.prepend(el("p", "aw-pair__tag", "Anime gemelle"));
          else if (p.score === worst) c.prepend(el("p", "aw-pair__tag aw-pair__tag--far", "Agli antipodi"));
        }
        pairs.append(c);
      });
    }

    /* Per juror numbers. */
    const stat = {};
    readers.forEach((r) => {
      const s = (stat[r] = { podiums: 0, goldWins: 0, lone: 0, home: 0, given: 0, self: 0, fav: {} });
      results.forEach((res) => {
        const pod = res.ballots[r];
        if (!pod) return;
        s.podiums += 1;
        if (res.winners.some((w) => w.id === pod[0])) s.goldWins += 1;
        pod.forEach((id, i) => {
          const others = Object.keys(res.ballots).filter((o) => o !== r);
          if (others.length && !others.some((o) => res.ballots[o].includes(id))) s.lone += 1;
          const opt = res.options.find((o) => o.id === id);
          const mine = books[opt.book].by === r;
          if (isDown(res.q)) {
            if (mine) s.self += T.POINTS[i];
          } else {
            s.given += T.POINTS[i];
            if (mine) s.home += T.POINTS[i];
            s.fav[opt.book] = (s.fav[opt.book] || 0) + T.POINTS[i];
          }
        });
      });
    });

    voters.forEach((r) => {
      const s = stat[r];
      const c = el("article", `aw-juror is-${r}`);
      const h = el("header", "aw-juror__head");
      h.append(avatar(r, 56), el("h3", "", NAME[r]));
      c.append(h);
      const fav = Object.keys(s.fav).sort((a, b) => s.fav[b] - s.fav[a])[0];
      const dl = el("dl", "aw-juror__list");
      [
        ["Podi votati", `${s.podiums}/${questions.length}`],
        ["Ori diventati premi", `${s.goldWins}`],
        voters.length > 1 ? ["Voti solitari", `${s.lone}`] : null,
        ["Punti ai libri proposti da lui", `${pct(s.home, s.given)}%`],
        ["Punti al ribasso ai suoi libri", `${s.self}`],
        fav ? ["Il libro che ha premiato di più", books[fav].title] : null,
      ].filter(Boolean).forEach(([k, v]) => {
        const row = el("div");
        row.append(el("dt", "", k), el("dd", "", v));
        dl.append(row);
      });
      c.append(dl);
      jury.append(c);
    });

    /* Mini awards for the jurors. */
    const titles = el("div", "aw-facts aw-facts--jury");
    const pick = (field) => Object.fromEntries(voters.map((r) => [r, stat[r][field]]));
    const homeShare = Object.fromEntries(voters.map((r) => [r, pct(stat[r].home, stat[r].given)]));
    [
      ["Il trascinatore", "più ori diventati premi", pick("goldWins"), (n) => plural(n, "oro", "ori")],
      voters.length > 1 ? ["Il bastian contrario", "più voti che nessun altro ha dato", pick("lone"), (n) => plural(n, "voto solitario", "voti solitari")] : null,
      ["Il campanilista", "più punti ai libri proposti da lui", homeShare, (n) => `${n}% dei suoi punti`],
      ["L’autocritico", "più punti al ribasso ai suoi libri", pick("self"), (n) => plural(n, "punto", "punti")],
    ].filter(Boolean).forEach(([title, why, scores, label]) => {
      const won = leaders(scores);
      if (!won.length) return;
      titles.append(fact(title, join(won.map((r) => NAME[r])), `${why}: ${label(scores[won[0]])}`, won));
    });
    if (titles.children.length) {
      jury.after(titles);
      titles.before(el("h3", "aw-sub", "I premi della giuria"));
    }
  }

  function fact(kicker, big, text, who) {
    const f = el("div", `aw-fact${who && who.length === 1 ? ` is-${who[0]}` : ""}`);
    if (who && who.length === 1) f.append(avatar(who[0], 52));
    const t = el("div");
    t.append(el("p", "aw-fact__kicker", kicker), el("p", "aw-fact__big", big));
    if (text) t.append(el("p", "", text));
    f.append(t);
    return f;
  }

  function paintQuiz() {
    const bars = root.querySelector("[data-aw-quiz]");
    const facts = root.querySelector("[data-aw-quizfacts]");
    const all = [];
    readers.forEach((r) => {
      const p = data[r];
      const answers = values(p && p.quiz.answers);
      answers.forEach((a) => all.push(Object.assign({ player: r }, a)));
      const ok = answers.filter((a) => a.ok).length;
      const li = el("li", `is-${r}`);
      const track = el("span", "hbar__track");
      const bar = el("i");
      bar.style.setProperty("--v", answers.length ? (ok / answers.length).toFixed(4) : "0");
      track.append(bar);
      li.append(el("span", "hbar__label", NAME[r]), track,
        el("b", "hbar__value", answers.length ? `${ok}/${answers.length} · ${pct(ok, answers.length)}%` : "non ha giocato"));
      bars.append(li);
    });
    if (!all.length) {
      facts.append(el("p", "panel__note", "Nessuna partita nei file caricati."));
      return;
    }
    const rounds = readers.flatMap((r) => values(data[r] && data[r].quiz.rounds));
    const perfect = rounds.filter((x) => x.total && x.score === x.total).length;
    facts.append(fact("Round giocati", fmt(rounds.length), `${plural(perfect, "round perfetto", "round perfetti")}, senza errori.`));

    const self = all.filter((a) => a.self);
    if (self.length) {
      const ok = self.filter((a) => a.ok).length;
      facts.append(fact("Riconoscersi", `${pct(ok, self.length)}%`, `Le proprie frasi riconosciute: ${ok} su ${self.length}.`));
    }

    const wrong = all.filter((a) => !a.ok && a.correct && a.chosen);
    if (!wrong.length) {
      facts.append(fact("Zero errori", "Nessuna frase sbagliata", "Il club si conosce fin troppo bene."));
      return;
    }
    const swaps = {};
    wrong.forEach((a) => {
      const k = `${a.correct}>${a.chosen}`;
      swaps[k] = (swaps[k] || 0) + 1;
    });
    const [k, n] = Object.entries(swaps).sort((a, b) => b[1] - a[1])[0];
    const [real, guess] = k.split(">");
    facts.append(fact("Lo scambio più frequente", `${NAME[real]} → ${NAME[guess]}`, `Frasi di ${NAME[real]} attribuite a ${NAME[guess]}: ${plural(n, "volta", "volte")}.`));

    const miss = {};
    wrong.forEach((a) => {
      const m = (miss[a.text] = miss[a.text] || { n: 0, a });
      m.n += 1;
    });
    const hard = Object.values(miss).sort((a, b) => b.n - a.n)[0];
    const f = fact("La frase più difficile", "", `${plural(hard.n, "risposta sbagliata", "risposte sbagliate")}. L’ha scritta ${NAME[hard.a.correct]}, su ${books[hard.a.book] ? books[hard.a.book].title : "un libro del club"}.`);
    const big = f.querySelector(".aw-fact__big");
    big.className = "aw-fact__quote";
    big.textContent = `«${hard.a.text}»`;
    facts.append(f);
  }

  function paintRemix() {
    const facts = root.querySelector("[data-aw-remix]");
    const list = root.querySelector("[data-aw-remixes]");
    const made = Object.fromEntries(readers.map((r) => [r, Object.keys((data[r] && data[r].remix.events) || {}).length]));
    const saved = readers.flatMap((r) => values(data[r] && data[r].remix.saved).map((s) => Object.assign({ by: r }, s)));
    const total = sum(Object.values(made));
    facts.append(fact("Remix generati", fmt(total), readers.map((r) => `${NAME[r]} ${made[r]}`).join(" · ")));
    const dj = leaders(made);
    if (dj.length) facts.append(fact("Il DJ del club", join(dj.map((r) => NAME[r])), `${plural(made[dj[0]], "remix", "remix")} generati.`, dj));
    facts.append(fact("Remix salvati", fmt(saved.length), saved.length ? "Eccoli qui sotto." : "Nessuno ha salvato un remix nel profilo."));
    saved.sort((a, b) => String(a.at).localeCompare(String(b.at))).slice(0, 6).forEach((s) => {
      const li = el("li", `aw-remix is-${s.by}`);
      li.append(el("p", "aw-remix__title", s.title || "Remix"));
      li.append(el("p", "aw-remix__text", (s.pieces || []).map((x) => x.text).join(" ")));
      li.append(el("p", "aw-remix__by", `Salvato da ${NAME[s.by]}`));
      list.append(li);
    });
  }

  function paintInbox(arrived, reachable) {
    const box = document.querySelector("[data-aw-inboxes]");
    if (!box || !reachable) return;
    box.hidden = false;
    readers.forEach((r) => {
      const li = box.querySelector(`[data-aw-inbox="${r}"]`);
      const yes = arrived.includes(r);
      li.classList.toggle("is-in", yes);
      li.querySelector("[data-aw-state]").textContent = yes ? "voti arrivati" : "in attesa";
    });
  }

  /* ----- boot ----- */
  (async () => {
    const files = await P.profile.loadFiles();
    const reachable = readers.some((r) => files[r]);
    const voted = (p) => (p ? questions.filter((q) => T.podium(p, q).length).length : 0);
    const arrived = readers.filter((r) => voted(files[r]) > 0);
    paintInbox(arrived, reachable);
    const preview = new URLSearchParams(location.search).has("anteprima");
    if (arrived.length < readers.length && !preview) return;

    data = files;
    voters = arrived;
    results = questions.map(tally);
    paintHero();
    paintCategories();
    paintFinale();
    paintMedals();
    paintJury();
    paintQuiz();
    paintRemix();
    vault.hidden = true;
    root.hidden = false;
    document.body.classList.add("is-unlocked");
    document.title = "The Awards — Purpi Reading Club";

    root.querySelector("[data-aw-all]").addEventListener("click", () => {
      const all = cards().every((c) => c.classList.contains("is-open"));
      cards().forEach((c) => {
        setOpen(c, !all, false);
        if (all) opened.delete(c.dataset.awCard);
        else opened.add(c.dataset.awCard);
      });
      saveOpened();
      paintAll();
    });
    paintAll();
  })();
})();
