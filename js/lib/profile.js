/* Reader profiles, no login: who is playing + everything they answered, saved in this browser
   (localStorage). Games write through PURPI.profile.update(); pages read with data() / summary().
   Schema (key "purpi.profile.v1"):
   { version, current: "agostino" | null,
     profiles: { <reader>: { createdAt,
       quiz:  { answers: [{ round, at, book, text, correct, chosen, ok, self }], rounds: [{ id, at, score, total }] },
       remix: { random, preset, saved: [{ at, title, pieces: [{ reader, book, text }] }] },
       answers: { <questionId>: { value, at } } } } }   <- free-form, for future questions/votes */
(function () {
  const P = (window.PURPI = window.PURPI || {});
  const KEY = "purpi.profile.v1";
  const EVENT = "purpi:profile";

  const emptyState = () => ({ version: 1, current: null, profiles: {} });
  const blankProfile = () => ({
    createdAt: new Date().toISOString(),
    quiz: { answers: [], rounds: [] },
    remix: { random: 0, preset: 0, saved: [] },
    answers: {},
  });

  const available = (() => {
    try {
      const probe = "__purpi_probe__";
      localStorage.setItem(probe, "1");
      localStorage.removeItem(probe);
      return true;
    } catch (err) {
      return false;
    }
  })();

  function load() {
    if (!available) return emptyState();
    try {
      const state = JSON.parse(localStorage.getItem(KEY));
      return state && state.version === 1 ? state : emptyState();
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

  const isReader = (id) => Boolean(P.readers && Object.prototype.hasOwnProperty.call(P.readers, id));

  P.profile = {
    EVENT,
    available: () => available,
    current: () => {
      const id = load().current;
      return isReader(id) ? id : null;
    },
    /* Opens (or creates) a reader's profile; null = play without a profile. Data is kept either way. */
    select(id) {
      const state = load();
      if (id && !isReader(id)) return false;
      state.current = id || null;
      if (id && !state.profiles[id]) state.profiles[id] = blankProfile();
      return store(state);
    },
    data(id) {
      const who = id || this.current();
      return who ? load().profiles[who] || null : null;
    },
    /* Runs mutator(profile) on the current profile and saves. No current profile = nothing saved. */
    update(mutator) {
      const state = load();
      const id = isReader(state.current) ? state.current : null;
      if (!id) return false;
      state.profiles[id] = state.profiles[id] || blankProfile();
      mutator(state.profiles[id], id);
      return store(state);
    },
    /* Stores the answer to a free-form question (future pages: votes, polls...). */
    answer(questionId, value) {
      return this.update((p) => {
        p.answers[questionId] = { value, at: new Date().toISOString() };
      });
    },
    summary(id) {
      const p = this.data(id);
      if (!p) return null;
      const answers = p.quiz.answers;
      return {
        quizAnswers: answers.length,
        quizCorrect: answers.filter((a) => a.ok).length,
        quizRounds: p.quiz.rounds.length,
        bestRound: p.quiz.rounds.reduce((best, r) => Math.max(best, r.score), 0),
        remixes: p.remix.random + p.remix.preset,
        remixSaved: p.remix.saved.length,
        questions: Object.keys(p.answers).length,
      };
    },
  };
})();
