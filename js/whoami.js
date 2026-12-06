/* Landing: "Chi sei?" identity picker. Opens the reader's profile and shows what is saved so far.
   Hidden without JS, since nothing could be saved. */
(function () {
  const P = window.PURPI;
  const root = document.querySelector("[data-whoami]");
  if (!P || !P.profile || !root) return;

  const status = root.querySelector("[data-whoami-status]");
  const leave = root.querySelector("[data-whoami-leave]");
  const inputs = [...root.querySelectorAll('input[name="whoami"]')];
  const INTRO = "Quiz e giochi finiranno nel tuo profilo, salvato solo su questo dispositivo.";

  root.hidden = false;
  if (!P.profile.available()) {
    inputs.forEach((i) => (i.disabled = true));
    status.textContent = "Questo browser non permette di salvare il profilo.";
    return;
  }

  function describe(s) {
    if (!s || (!s.quizAnswers && !s.remixes && !s.questions)) return "Ancora nessuna partita: quiz e remix verranno salvati qui.";
    const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
    const parts = [];
    if (s.quizAnswers) parts.push(`${n(s.quizAnswers, "risposta", "risposte")} al quiz, ${n(s.quizCorrect, "giusta", "giuste")}`);
    if (s.remixSaved) parts.push(n(s.remixSaved, "remix salvato", "remix salvati"));
    else if (s.remixes) parts.push(n(s.remixes, "remix creato", "remix creati"));
    return `Finora: ${parts.join(" · ")}.`;
  }

  function paint() {
    const id = P.profile.current();
    inputs.forEach((i) => (i.checked = i.value === id));
    leave.hidden = !id;
    status.textContent = id ? `Profilo di ${P.readers[id]} aperto. ${describe(P.profile.summary(id))}` : INTRO;
  }

  root.addEventListener("change", (ev) => {
    if (ev.target.name === "whoami") P.profile.select(ev.target.value);
    paint();
  });
  leave.addEventListener("click", () => {
    P.profile.select(null);
    paint();
  });
  window.addEventListener(P.profile.EVENT, paint);
  paint();
})();
