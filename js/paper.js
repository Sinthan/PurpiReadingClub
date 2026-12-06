/* Random paper: every sheet gets a material, a tint and a torn edge (never the same as the sheet
   before it) and panels a tiny tilt (capped by height). Runs at the end of <body> (not deferred) to avoid a flash. */
(function () {
  const MATERIALS = ["aged", "kraft", "grid", "lined", "dotted", "parchment"];
  const TINTS = ["cream", "ivory", "lavender", "mint", "butter", "blush"];
  const TEARS = ["zigzag", "rough", "wave", "deckle", "double"];
  const pick = (list, avoid) => {
    const options = list.filter((v) => v !== avoid);
    return options[Math.floor(Math.random() * options.length)];
  };
  /* Tilt is capped so no corner moves sideways more than MAX_SHIFT px: tall panels stay straight
     (a long panel rotated even 0.4deg would push its edges and titles off the screen). */
  const MAX_TILT = 0.4;
  const MAX_SHIFT = 3;
  const tilts = new Map();
  function applyTilt(sheet) {
    const half = Math.max(sheet.offsetHeight, 1) / 2;
    const cap = Math.min(MAX_TILT, (Math.atan(MAX_SHIFT / half) * 180) / Math.PI);
    sheet.style.setProperty("--sheet-tilt", `${(tilts.get(sheet) * cap).toFixed(3)}deg`);
  }
  /* panels change height (collapsible sections, late content): recompute */
  const observer = "ResizeObserver" in window ? new ResizeObserver((entries) => entries.forEach((e) => applyTilt(e.target))) : null;
  let prev = {};
  document.querySelectorAll(".sheet").forEach((sheet) => {
    const look = { material: pick(MATERIALS, prev.material), tint: pick(TINTS, prev.tint), tear: pick(TEARS, prev.tear) };
    Object.assign(sheet.dataset, look);
    if (sheet.classList.contains("panel")) {
      tilts.set(sheet, Math.random() * 2 - 1);
      applyTilt(sheet);
      if (observer) observer.observe(sheet);
    }
    prev = look;
  });
})();
