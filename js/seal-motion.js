/* Seal motion: the octopus pupils follow the mouse (desktop) or the scroll (touch).
   Progressive enhancement: without JS the logo simply stays at rest.
   Classic script (not a module) so it also runs when the page is opened from disk. */
(function () {
const seal = document.querySelector(".seal");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (seal && !reduceMotion) init(seal);

function init(el) {
  const hasMouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  // Geometry in logo pixel space (640x640): lens centre, original pupil position.
  const EYES = {
    l: { c: [277.5, 260.8], rest: [284.9, 260.7] },
    r: { c: [363.5, 260.8], rest: [356.2, 260.7] },
  };
  const RANGE = [18, 16]; // max pupil travel from lens centre (x, y)
  const look = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let engage = 0, engageTarget = 0, raf = 0, idle = 0, lastScroll = scrollY;
  const clamp = (v) => Math.max(-1, Math.min(1, v));

  function render() {
    look.x += (target.x - look.x) * 0.14;
    look.y += (target.y - look.y) * 0.14;
    engage += (engageTarget - engage) * 0.08;
    for (const [k, e] of Object.entries(EYES)) {
      let dx = (e.rest[0] - e.c[0]) * (1 - engage) + look.x * RANGE[0] * engage;
      let dy = (e.rest[1] - e.c[1]) * (1 - engage) + look.y * RANGE[1] * engage;
      const n = Math.hypot(dx / RANGE[0], dy / RANGE[1]);
      if (n > 1) { dx /= n; dy /= n; }
      el.style.setProperty(`--${k}x`, (e.c[0] + dx).toFixed(2));
      el.style.setProperty(`--${k}y`, (e.c[1] + dy).toFixed(2));
    }
    el.style.setProperty("--tilt-x", (look.x * engage).toFixed(3));
    el.style.setProperty("--tilt-y", (look.y * engage).toFixed(3));
    const settled = Math.abs(target.x - look.x) + Math.abs(target.y - look.y) + Math.abs(engageTarget - engage) < 0.004;
    raf = settled ? 0 : requestAnimationFrame(render);
  }
  const kick = () => { raf ||= requestAnimationFrame(render); };
  const relax = (ms) => {
    clearTimeout(idle);
    idle = setTimeout(() => { engageTarget = 0; target.x = target.y = 0; kick(); }, ms);
  };

  if (hasMouse) {
    addEventListener("pointermove", (ev) => {
      const r = el.getBoundingClientRect();
      target.x = clamp((ev.clientX - (r.left + r.width / 2)) / (innerWidth * 0.35));
      target.y = clamp((ev.clientY - (r.top + r.height / 2)) / (innerHeight * 0.35));
      engageTarget = 1; kick(); relax(4000);
    });
    document.documentElement.addEventListener("mouseleave", () => relax(600));
  } else {
    addEventListener("scroll", () => {
      const velocity = scrollY - lastScroll; lastScroll = scrollY;
      target.x = Math.sin(scrollY / 160);       // sways with scroll position
      target.y = clamp(velocity / 18);           // looks down/up with scroll direction
      engageTarget = 1; kick(); relax(2500);
    }, { passive: true });
  }
}
})();
