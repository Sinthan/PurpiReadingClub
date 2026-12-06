/* "Giochi come X" badge on game pages: tells the player whether answers are being saved. */
(function () {
  const P = window.PURPI;
  const badges = document.querySelectorAll("[data-player]");
  if (!P || !P.profile || !badges.length) return;

  function paint() {
    const id = P.profile.current();
    badges.forEach((el) => {
      el.hidden = false;
      el.className = `player${id ? ` is-${id}` : ""}`;
      el.replaceChildren();
      if (!P.profile.available()) {
        el.textContent = "Questo browser non salva le risposte.";
        return;
      }
      const link = document.createElement("a");
      link.href = el.dataset.home || "../index.html#chi-sei";
      if (id) {
        const img = document.createElement("img");
        img.className = "avatar";
        img.src = `${el.dataset.avatars || "../assets/img/members/"}${id}.jpg`;
        img.alt = "";
        const text = document.createElement("span");
        text.innerHTML = `Giochi come <b class="reader-name"></b>: le risposte vanno nel tuo profilo.`;
        text.querySelector("b").textContent = P.readers[id];
        link.textContent = "Cambia";
        el.append(img, text, link);
      } else {
        el.append("Non hai scelto chi sei: le risposte non vengono salvate. ");
        link.textContent = "Scegli nella home";
        el.append(link);
      }
    });
  }

  window.addEventListener(P.profile.EVENT, paint);
  paint();
})();
