/* Landing: "Chi sei?" identity picker. The choice is final on this browser: afterwards only the
   chosen reader is shown. Shows what is saved so far (repo file + this browser) and exports
   risposte-<reader>.json to upload in data/.
   Hidden without JS, since nothing could be saved. */
(function () {
  const P = window.PURPI;
  const root = document.querySelector("[data-whoami]");
  if (!P || !P.profile || !root) return;

  const status = root.querySelector("[data-whoami-status]");
  const exportBtn = root.querySelector("[data-whoami-export]");
  const inputs = [...root.querySelectorAll('input[name="whoami"]')];
  const INTRO = "Scegli bene: su questo browser la scelta è definitiva. Quiz e giochi finiscono nel tuo profilo.";
  let paintToken = 0;

  root.hidden = false;
  if (!P.profile.available()) {
    inputs.forEach((i) => (i.disabled = true));
    status.textContent = "Questo browser non permette di salvare il profilo.";
    return;
  }

  const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
  function describe(s) {
    if (!s || (!s.quizAnswers && !s.remixes && !s.questions)) return "Ancora nessuna partita: quiz e remix verranno salvati qui.";
    const parts = [];
    if (s.quizAnswers) parts.push(`${n(s.quizAnswers, "risposta", "risposte")} al quiz, ${n(s.quizCorrect, "giusta", "giuste")}`);
    if (s.remixSaved) parts.push(n(s.remixSaved, "remix salvato", "remix salvati"));
    else if (s.remixes) parts.push(n(s.remixes, "remix creato", "remix creati"));
    if (s.questions) parts.push(n(s.questions, "voto", "voti"));
    return `Finora: ${parts.join(" · ")}.`;
  }

  function paint() {
    const id = P.profile.current();
    const token = ++paintToken;
    inputs.forEach((i) => {
      i.checked = i.value === id;
      i.disabled = Boolean(id);
      i.closest(".whoami__opt").hidden = Boolean(id) && i.value !== id;
    });
    exportBtn.hidden = !id;
    if (!id) {
      status.textContent = INTRO;
      return;
    }
    const opened = `Profilo di ${P.readers[id]}, fisso su questo browser.`;
    status.textContent = `${opened} Carico i tuoi dati…`;
    P.profile.load(id).then((data) => {
      if (token === paintToken) status.textContent = `${opened} ${describe(P.profile.summarize(data))}`;
    });
  }

  /* Share sheet on phones (straight to Telegram), download elsewhere. */
  async function exportAnswers() {
    const out = await P.profile.exportFile();
    if (!out) return;
    const file = new File([out.text], out.name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: out.name });
        status.textContent = `${out.name} condiviso: va caricato nella cartella data del repo.`;
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") return; /* share sheet closed */
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = out.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    status.textContent = `${out.name} scaricato: va caricato nella cartella data del repo.`;
  }

  root.addEventListener("change", (ev) => {
    if (ev.target.name === "whoami") P.profile.select(ev.target.value);
    paint();
  });
  exportBtn.addEventListener("click", exportAnswers);
  paint();
})();
