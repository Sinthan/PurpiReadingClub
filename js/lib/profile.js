/* Reader profiles, no login and no server.
   - "Chi sei?" and every answer are saved in this browser (localStorage). The choice is final:
     one reader per browser, changeable only by clearing the site's data.
   - Each reader can export a file (risposte-<reader>.json); uploaded to data/ in the repo,
     it lets everyone see everyone's answers. Pages read: repo file + this browser, merged.

   Data per reader (same shape in the browser and in the files):
     quiz/answers/<id>  { at, round, book, text, correct, chosen, ok, self }
     quiz/rounds/<id>   { at, round, score, total }
     remix/events/<id>  { at, type: "random" | "preset" }
     remix/saved/<id>   { at, title, pieces: [{ reader, book, text }] }
     answers/<question> { at, value }      <- free-form questions and votes (e.g. "il sondaggione")
   Ids are unique, so merging the file with the browser copy never duplicates anything. */
(function () {
  const P = (window.PURPI = window.PURPI || {});
  const KEY = "purpi.profile.v2";
  const LEGACY_KEY = "purpi.profile.v1";
  const EVENT = "purpi:profile";
  const FORMAT = "purpi-risposte";
  const LISTS = ["quiz/answers", "quiz/rounds", "remix/events", "remix/saved"];

  /* data/ folder, resolved from this script's own URL (js/lib/profile.js -> ../../data/). */
  const script = document.currentScript;
  const DATA_URL = new URL("../../data/", script ? script.src : location.href);

  const now = () => new Date().toISOString();
  const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const emptyState = () => ({ version: 2, current: null, profiles: {} });
  const safeKey = (k) => String(k).replace(/[.$#[\]/]/g, "_");
  const fileName = (id) => `risposte-${id}.json`;

  const available = (() => {
    try {
      localStorage.setItem("__purpi_probe__", "1");
      localStorage.removeItem("__purpi_probe__");
      return true;
    } catch (err) {
      return false;
    }
  })();

  const isReader = (id) => Boolean(P.readers && Object.prototype.hasOwnProperty.call(P.readers, id));

  /* Fills missing branches so callers never meet undefined. */
  function normalize(data) {
    const d = data || {};
    const q = d.quiz || {};
    const r = d.remix || {};
    return {
      quiz: { answers: q.answers || {}, rounds: q.rounds || {} },
      remix: { events: r.events || {}, saved: r.saved || {} },
      answers: d.answers || {},
    };
  }

  /* Union of two profiles; b wins on the same id (b = this browser, more recent). */
  function merge(a, b) {
    const x = normalize(a);
    const y = normalize(b);
    return {
      quiz: { answers: { ...x.quiz.answers, ...y.quiz.answers }, rounds: { ...x.quiz.rounds, ...y.quiz.rounds } },
      remix: { events: { ...x.remix.events, ...y.remix.events }, saved: { ...x.remix.saved, ...y.remix.saved } },
      answers: { ...x.answers, ...y.answers },
    };
  }

  function setIn(obj, path, value) {
    const keys = path.split("/");
    let node = obj;
    keys.slice(0, -1).forEach((k) => {
      if (!node[k] || typeof node[k] !== "object") node[k] = {};
      node = node[k];
    });
    node[keys[keys.length - 1]] = value;
  }

  function load() {
    if (!available) return emptyState();
    try {
      const state = JSON.parse(localStorage.getItem(KEY));
      return state && state.version === 2 ? state : emptyState();
    } catch (err) {
      return emptyState();
    }
  }

  function store(state) {
    if (!available) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent(EVENT, { detail: { current: state.current } }));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* One-off upgrade of the first version (arrays) to id-keyed maps. */
  function migrateLegacy() {
    if (!available) return;
    let old;
    try {
      old = JSON.parse(localStorage.getItem(LEGACY_KEY));
    } catch (err) {
      old = null;
    }
    if (!old || old.version !== 1) return;
    const state = load();
    if (isReader(old.current) && !state.current) state.current = old.current;
    Object.entries(old.profiles || {}).forEach(([reader, p]) => {
      if (!isReader(reader)) return;
      const data = normalize(state.profiles[reader]);
      const at = p.createdAt || now();
      const put = (path, value) => setIn(data, path, value);
      ((p.quiz && p.quiz.answers) || []).forEach((a) => put(`quiz/answers/${newId()}`, a));
      ((p.quiz && p.quiz.rounds) || []).forEach((r) => put(`quiz/rounds/${newId()}`, { at: r.at, round: r.id, score: r.score, total: r.total }));
      for (let i = 0; i < ((p.remix && p.remix.random) || 0); i++) put(`remix/events/${newId()}`, { at, type: "random" });
      for (let i = 0; i < ((p.remix && p.remix.preset) || 0); i++) put(`remix/events/${newId()}`, { at, type: "preset" });
      ((p.remix && p.remix.saved) || []).forEach((s) => put(`remix/saved/${newId()}`, s));
      Object.entries(p.answers || {}).forEach(([q, a]) => put(`answers/${safeKey(q)}`, a));
      state.profiles[reader] = data;
    });
    store(state);
    try {
      localStorage.removeItem(LEGACY_KEY);
    } catch (err) {
      /* ignore */
    }
  }

  /* The reader's exported file in the repo (data/risposte-<id>.json); null if missing or invalid.
     Fetched once per page load. */
  const fileCache = {};
  function fetchFile(id) {
    if (!fileCache[id]) fileCache[id] = fetchFileNow(id);
    return fileCache[id];
  }
  async function fetchFileNow(id) {
    try {
      const res = await fetch(new URL(fileName(id), DATA_URL), { cache: "no-store" });
      if (!res.ok) return null;
      const file = await res.json();
      return file && file.format === FORMAT && file.reader === id ? normalize(file.profile) : null;
    } catch (err) {
      return null; /* offline or opened from disk */
    }
  }

  function write(path, value) {
    const state = load();
    const id = isReader(state.current) ? state.current : null;
    if (!id) return false;
    state.profiles[id] = normalize(state.profiles[id]);
    setIn(state.profiles[id], path, value);
    return store(state);
  }

  const count = (map) => Object.keys(map || {}).length;
  const values = (map) => Object.values(map || {});

  P.profile = {
    EVENT,
    available: () => available,
    current() {
      const id = load().current;
      return isReader(id) ? id : null;
    },
    /* True once a reader is chosen: the choice is final on this browser. */
    locked() {
      return this.current() !== null;
    },
    /* Opens a reader's profile on this browser. One reader per browser: once chosen it cannot be
       changed from the site (only by clearing the site's data). Returns false if refused. */
    select(id) {
      if (!isReader(id)) return false;
      const state = load();
      if (isReader(state.current)) return state.current === id;
      state.current = id;
      state.profiles[id] = normalize(state.profiles[id]);
      return store(state);
    },
    /* Appends to one of the lists (quiz/answers, quiz/rounds, remix/events, remix/saved). */
    record(list, value) {
      if (!LISTS.includes(list)) return false;
      return write(`${list}/${newId()}`, Object.assign({ at: now() }, value));
    },
    /* Sets (or changes) the answer to a question, e.g. a vote in "il sondaggione". */
    answer(questionId, value) {
      return write(`answers/${safeKey(questionId)}`, { at: now(), value });
    },
    /* A reader's profile: file in the repo + this browser. */
    async load(id) {
      const who = id || this.current();
      if (!isReader(who)) return null;
      return merge(await fetchFile(who), load().profiles[who]);
    },
    /* Every reader's profile, keyed by reader id. */
    async loadAll() {
      const local = load().profiles;
      const ids = Object.keys(P.readers || {});
      const files = await Promise.all(ids.map(fetchFile));
      return Object.fromEntries(ids.map((r, i) => [r, merge(files[i], local[r])]));
    },
    /* Only the files uploaded to the repo (no browser copy), keyed by reader; null = no valid file.
       Used where everyone must see the same data (The Awards). */
    async loadFiles() {
      const ids = Object.keys(P.readers || {});
      const files = await Promise.all(ids.map(fetchFile));
      return Object.fromEntries(ids.map((r, i) => [r, files[i]]));
    },
    /* The export file for a reader, ready to share or download. */
    async exportFile(id) {
      const who = id || this.current();
      if (!isReader(who)) return null;
      const body = { format: FORMAT, version: 2, reader: who, exportedAt: now(), profile: await this.load(who) };
      return { name: fileName(who), text: `${JSON.stringify(body, null, 2)}\n` };
    },
    summarize(data) {
      const d = normalize(data);
      const answers = values(d.quiz.answers);
      const rounds = values(d.quiz.rounds);
      return {
        quizAnswers: answers.length,
        quizCorrect: answers.filter((a) => a.ok).length,
        quizRounds: rounds.length,
        bestRound: rounds.reduce((best, r) => Math.max(best, r.score || 0), 0),
        remixes: count(d.remix.events),
        remixSaved: count(d.remix.saved),
        questions: count(d.answers),
      };
    },
  };

  migrateLegacy();
})();
