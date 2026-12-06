/* What's inside the books the club finished (Anima is still being read, so it is left out).
   Source of the answer options in "Il quizzetone": questions pick from these lists by filter.
   books: by = the reader who proposed it.
   role: "protagonist" | "main" | "minor"   gender: "m" | "f"   villain: true = antagonist. */
window.PURPI = Object.assign(window.PURPI || {}, {
  library: {
    books: [
      { slug: "alchimista", title: "L’alchimista", author: "Paulo Coelho", year: 1988, by: "pasquale" },
      { slug: "risposta", title: "Risposta Multipla", author: "Alejandro Zambra", year: 2014, by: "agostino" },
      { slug: "sottosuolo", title: "Ricordi dal sottosuolo", author: "Fëdor Dostoevskij", year: 1864, by: "domenico" },
      { slug: "senzanima", title: "La senzanima", author: "Morgan Owen", year: 2022, by: "pasquale" },
      { slug: "algernon", title: "Fiori per Algernon", author: "Daniel Keyes", year: 1966, by: "agostino" },
      { slug: "maestro", title: "Il maestro e Margherita", author: "Michail Bulgakov", year: 1967, by: "domenico" },
      { slug: "piranesi", title: "Piranesi", author: "Susanna Clarke", year: 2020, by: "pasquale" },
      { slug: "shylock", title: "Operazione Shylock", author: "Philip Roth", year: 1993, by: "agostino" },
      { slug: "norwegian", title: "Norwegian Wood", author: "Haruki Murakami", year: 1987, by: "domenico" },
      { slug: "intermittenza", title: "L’intermittenza della Morte", author: "José Saramago", year: 2005, by: "pasquale" },
      { slug: "shining", title: "Shining", author: "Stephen King", year: 1977, by: "agostino" },
      { slug: "zodiaco", title: "Gli omicidi dello zodiaco", author: "Soji Shimada", year: 1981, by: "domenico" },
    ],

    characters: [
      { id: "santiago", name: "Santiago", book: "alchimista", gender: "m", role: "protagonist" },
      { id: "alchimista", name: "L’Alchimista", book: "alchimista", gender: "m", role: "main" },
      { id: "melchisedec", name: "Melchisedec, re di Salem", book: "alchimista", gender: "m", role: "main" },
      { id: "mercante", name: "Il mercante di cristalli", book: "alchimista", gender: "m", role: "main" },
      { id: "inglese", name: "L’Inglese", book: "alchimista", gender: "m", role: "main" },
      { id: "fatima", name: "Fatima", book: "alchimista", gender: "f", role: "main" },

      { id: "sottosuolo", name: "L’uomo del sottosuolo", book: "sottosuolo", gender: "m", role: "protagonist" },
      { id: "liza", name: "Liza", book: "sottosuolo", gender: "f", role: "main" },

      { id: "iris", name: "Iris", book: "senzanima", gender: "f", role: "protagonist" },
      { id: "evander", name: "Evander", book: "senzanima", gender: "m", role: "main" },
      { id: "cavendish", name: "La Contessa Cavendish", book: "senzanima", gender: "f", role: "main" },

      { id: "charlie", name: "Charlie Gordon", book: "algernon", gender: "m", role: "protagonist" },
      { id: "alice", name: "Alice Kinnian", book: "algernon", gender: "f", role: "main" },
      { id: "fay", name: "Fay Lillman", book: "algernon", gender: "f", role: "main" },
      { id: "nemur", name: "Il professor Nemur", book: "algernon", gender: "m", role: "main" },
      { id: "strauss", name: "Il dottor Strauss", book: "algernon", gender: "m", role: "main" },

      { id: "maestro", name: "Il Maestro", book: "maestro", gender: "m", role: "protagonist" },
      { id: "margherita", name: "Margherita", book: "maestro", gender: "f", role: "protagonist" },
      { id: "woland", name: "Woland", book: "maestro", gender: "m", role: "main", villain: true },
      { id: "behemoth", name: "Behemoth", book: "maestro", gender: "m", role: "main" },
      { id: "korovev", name: "Korov’ev (Fagotto)", book: "maestro", gender: "m", role: "main" },
      { id: "azazello", name: "Azazello", book: "maestro", gender: "m", role: "main" },
      { id: "pilato", name: "Ponzio Pilato", book: "maestro", gender: "m", role: "main" },
      { id: "yeshua", name: "Yeshua Ha-Nozri", book: "maestro", gender: "m", role: "main" },
      { id: "ivan", name: "Ivan Bezdomnyj", book: "maestro", gender: "m", role: "main" },

      { id: "piranesi", name: "Piranesi", book: "piranesi", gender: "m", role: "protagonist" },
      { id: "altro", name: "L’Altro", book: "piranesi", gender: "m", role: "main", villain: true },
      { id: "raphael", name: "Raphael", book: "piranesi", gender: "f", role: "main" },

      { id: "roth", name: "Philip Roth", book: "shylock", gender: "m", role: "protagonist" },
      { id: "pipik", name: "Moishe Pipik", book: "shylock", gender: "m", role: "main", villain: true },
      { id: "jinx", name: "Jinx Possesski", book: "shylock", gender: "f", role: "main" },
      { id: "ziad", name: "George Ziad", book: "shylock", gender: "m", role: "main" },
      { id: "smilesburger", name: "Smilesburger", book: "shylock", gender: "m", role: "main" },

      { id: "watanabe", name: "Toru Watanabe", book: "norwegian", gender: "m", role: "protagonist" },
      { id: "naoko", name: "Naoko", book: "norwegian", gender: "f", role: "main" },
      { id: "midori", name: "Midori", book: "norwegian", gender: "f", role: "main" },
      { id: "kizuki", name: "Kizuki", book: "norwegian", gender: "m", role: "main" },
      { id: "nagasawa", name: "Nagasawa", book: "norwegian", gender: "m", role: "main" },
      { id: "reiko", name: "Reiko", book: "norwegian", gender: "f", role: "main" },
      { id: "hatsumi", name: "Hatsumi", book: "norwegian", gender: "f", role: "main" },
      { id: "sturmtruppen", name: "Sturmtruppen", book: "norwegian", gender: "m", role: "minor" },

      { id: "morte", name: "La morte", book: "intermittenza", gender: "f", role: "protagonist" },
      { id: "violoncellista", name: "Il violoncellista", book: "intermittenza", gender: "m", role: "main" },

      { id: "jack", name: "Jack Torrance", book: "shining", gender: "m", role: "protagonist", villain: true },
      { id: "wendy", name: "Wendy Torrance", book: "shining", gender: "f", role: "main" },
      { id: "danny", name: "Danny Torrance", book: "shining", gender: "m", role: "main" },
      { id: "hallorann", name: "Dick Hallorann", book: "shining", gender: "m", role: "main" },
      { id: "grady", name: "Delbert Grady", book: "shining", gender: "m", role: "minor", villain: true },

      { id: "mitarai", name: "Kiyoshi Mitarai", book: "zodiaco", gender: "m", role: "protagonist" },
      { id: "ishioka", name: "Kazumi Ishioka", book: "zodiaco", gender: "m", role: "main" },
      { id: "heikichi", name: "Heikichi Umezawa", book: "zodiaco", gender: "m", role: "main" },
      { id: "tokiko", name: "Tokiko", book: "zodiaco", gender: "f", role: "main", villain: true },
    ],

    animals: [
      { id: "pecore", name: "Le pecore di Santiago", book: "alchimista" },
      { id: "sparvieri", name: "I due sparvieri del deserto", book: "alchimista" },
      { id: "algernon", name: "Algernon, il topo", book: "algernon" },
      { id: "behemoth-gatto", name: "Behemoth, il gatto", book: "maestro" },
      { id: "banga", name: "Banga, il cane di Pilato", book: "maestro" },
      { id: "uccelli", name: "Gli uccelli della Casa", book: "piranesi" },
      { id: "cane-violoncellista", name: "Il cane del violoncellista", book: "intermittenza" },
      { id: "siepi", name: "Gli animali di siepe dell’Overlook", book: "shining" },
    ],

    couples: [
      { id: "santiago-fatima", name: "Santiago e Fatima", book: "alchimista" },
      { id: "iris-evander", name: "Iris ed Evander", book: "senzanima" },
      { id: "charlie-alice", name: "Charlie e Alice", book: "algernon" },
      { id: "maestro-margherita", name: "Il Maestro e Margherita", book: "maestro" },
      { id: "piranesi-altro", name: "Piranesi e l’Altro", book: "piranesi" },
      { id: "pipik-jinx", name: "Moishe Pipik e Jinx", book: "shylock" },
      { id: "watanabe-naoko", name: "Watanabe e Naoko", book: "norwegian" },
      { id: "watanabe-midori", name: "Watanabe e Midori", book: "norwegian" },
      { id: "nagasawa-hatsumi", name: "Nagasawa e Hatsumi", book: "norwegian" },
      { id: "morte-violoncellista", name: "La morte e il violoncellista", book: "intermittenza" },
      { id: "jack-wendy", name: "Jack e Wendy", book: "shining" },
      { id: "mitarai-ishioka", name: "Mitarai e Ishioka", book: "zodiaco" },
    ],

    places: [
      { id: "deserto", name: "Il deserto e l’oasi di Al-Fayoum", book: "alchimista" },
      { id: "pietroburgo", name: "La San Pietroburgo del sottosuolo", book: "sottosuolo" },
      { id: "providence", name: "Providence", book: "senzanima" },
      { id: "mosca", name: "Mosca e gli stagni del Patriarca", book: "maestro" },
      { id: "gerusalemme-pilato", name: "La Gerusalemme di Ponzio Pilato", book: "maestro" },
      { id: "casa", name: "La Casa, con statue e maree", book: "piranesi" },
      { id: "gerusalemme-roth", name: "La Gerusalemme di Philip Roth", book: "shylock" },
      { id: "sanatorio", name: "Il sanatorio tra le montagne di Kyoto", book: "norwegian" },
      { id: "tokyo-69", name: "La Tokyo del 1969", book: "norwegian" },
      { id: "paese", name: "Il paese senza nome dove non si muore", book: "intermittenza" },
      { id: "overlook", name: "L’Overlook Hotel", book: "shining" },
      { id: "atelier", name: "L’atelier di Heikichi Umezawa", book: "zodiaco" },
    ],

    twists: [
      { id: "tesoro", name: "Il tesoro era sotto il sicomoro da cui Santiago era partito", book: "alchimista" },
      { id: "anima-rubata", name: "Iris non è nata senzanima: la sua anima è stata rubata", book: "senzanima" },
      { id: "regressione", name: "Algernon regredisce, e lo stesso tocca a Charlie", book: "algernon" },
      { id: "berlioz", name: "Berlioz finisce sotto il tram, come predetto da Woland", book: "maestro" },
      { id: "sorensen", name: "Piranesi è Matthew Rose Sorensen, scomparso anni prima", book: "piranesi" },
      { id: "doppio", name: "A Gerusalemme c’è un altro Philip Roth", book: "shylock" },
      { id: "naoko", name: "La morte di Naoko", book: "norwegian" },
      { id: "lettera", name: "La morte si innamora del violoncellista e brucia la lettera", book: "intermittenza" },
      { id: "caldaia", name: "La caldaia esplode e l’Overlook salta in aria", book: "shining" },
      { id: "azoth", name: "La soluzione del caso Azoth", book: "zodiaco" },
    ],

    action: [
      { id: "anello", name: "Il furto dell’anello per la Contessa Cavendish", book: "senzanima" },
      { id: "fuga", name: "Charlie scappa dal congresso portandosi via Algernon", book: "algernon" },
      { id: "varieta", name: "Lo spettacolo di magia nera al Varietà", book: "maestro" },
      { id: "sparatoria", name: "La sparatoria di Behemoth nell’appartamento 50", book: "maestro" },
      { id: "marea", name: "La grande marea che invade le sale", book: "piranesi" },
      { id: "vento", name: "Santiago deve trasformarsi in vento", book: "alchimista" },
      { id: "mazzuolo", name: "Jack insegue Wendy con il mazzuolo da roque", book: "shining" },
      { id: "motoslitta", name: "Hallorann attraversa la tormenta in motoslitta", book: "shining" },
    ],
  },
});
