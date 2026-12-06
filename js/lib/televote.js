/* Shared televote rules, used by the Quizzetone (voting) and The Awards (results).
   A podium per question: gold 3 points, silver 2, bronze 1. Options come from PURPI.library,
   filtered by the question's `where`, in reading order. Votes are saved as answers/quizzetone_<id>. */
(function () {
  const P = (window.PURPI = window.PURPI || {});

  function optionsFor(q) {
    const lib = P.library;
    const w = q.where || {};
    const bookBySlug = Object.fromEntries(lib.books.map((b) => [b.slug, b]));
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

  /* A reader's podium for a question, keeping only valid, distinct options. */
  function podium(profile, q, options) {
    const a = profile && profile.answers && profile.answers[`quizzetone_${q.id}`];
    const ids = a && Array.isArray(a.value) ? a.value : [];
    const valid = new Set((options || optionsFor(q)).map((o) => o.id));
    return ids.filter((id, i) => valid.has(id) && ids.indexOf(id) === i).slice(0, 3);
  }

  P.televote = { POINTS: [3, 2, 1], key: (qid) => `quizzetone_${qid}`, optionsFor, podium };
})();
