/* "Il quizzetone, non quello di Zambra": the televote questions.
   from  = which list of PURPI.library the options come from (characters, couples, animals,
           places, twists, action, books)
   where = filter on that list: gender, roles, villain, before (books published before a year) */
window.PURPI = Object.assign(window.PURPI || {}, {
  quizzetone: {
    questions: [
      { id: "best-pg-maschile", category: "personaggi", title: "Best pg maschile", from: "characters", where: { gender: "m", roles: ["protagonist", "main"] } },
      { id: "best-pg-femminile", category: "personaggi", title: "Best pg femminile", from: "characters", where: { gender: "f", roles: ["protagonist", "main"] } },
      { id: "miglior-cattivo", category: "personaggi", title: "Miglior cattivo", from: "characters", where: { villain: true } },
      { id: "miglior-piantino", category: "personaggi", title: "Miglior piantino", hint: "Chi si è lamentato di più?", from: "characters", where: { roles: ["protagonist", "main"] } },
      { id: "a-cena", category: "personaggi", title: "Con chi andresti a cena?", from: "characters", where: { roles: ["protagonist", "main"] } },

      { id: "best-couple", category: "coppie", title: "Best couple", from: "couples" },
      { id: "best-pet", category: "coppie", title: "Best pet o animale in generale", from: "animals" },

      { id: "colpo-di-scena", category: "momenti", title: "Best colpo di scena", hint: "Attenzione: spoiler di tutto l’anno.", from: "twists" },
      { id: "scena-azione", category: "momenti", title: "Miglior scena d’azione", from: "action" },
      { id: "finale", category: "momenti", title: "Il finale migliore", from: "books" },

      { id: "best-landscape", category: "luoghi", title: "Best landscape", hint: "Il posto descritto meglio.", from: "places" },

      { id: "copertina", category: "libri", title: "Giudica un libro dalla copertina", hint: "La copertina migliore.", from: "books" },
      { id: "old-but-gold", category: "libri", title: "Old but gold", hint: "Solo i libri usciti prima del 2000.", from: "books", where: { before: 2000 } },
      { id: "da-regalare", category: "libri", title: "Da regalare a chi non legge mai", from: "books" },

      { id: "pg-peggiore", category: "ribasso", title: "Personaggio peggiore", from: "characters", where: { roles: ["protagonist", "main"] } },
      { id: "finale-peggiore", category: "ribasso", title: "Il finale peggiore", from: "books" },
      { id: "piu-faticoso", category: "ribasso", title: "Il più faticoso da finire", from: "books" },
      { id: "copertina-brutta", category: "ribasso", title: "La copertina più brutta", from: "books" },
    ],
  },
});
