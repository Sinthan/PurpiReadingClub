/* Random paper: every sheet gets a material, a tint and a torn edge (never the same as the sheet
   before it) and panels a tiny tilt. Runs at the end of <body> (not deferred) to avoid a flash. */
(function () {
  const MATERIALS = ["aged", "kraft", "grid", "lined", "dotted", "parchment"];
  const TINTS = ["cream", "ivory", "lavender", "mint", "butter", "blush"];
  const TEARS = ["zigzag", "rough", "wave", "deckle", "double"];
  const pick = (list, avoid) => {
    const options = list.filter((v) => v !== avoid);
    return options[Math.floor(Math.random() * options.length)];
  };
  let prev = {};
  document.querySelectorAll(".sheet").forEach((sheet) => {
    const look = { material: pick(MATERIALS, prev.material), tint: pick(TINTS, prev.tint), tear: pick(TEARS, prev.tear) };
    Object.assign(sheet.dataset, look);
    if (sheet.classList.contains("panel")) sheet.style.setProperty("--sheet-tilt", `${(Math.random() * 0.8 - 0.4).toFixed(2)}deg`);
    prev = look;
  });
})();
