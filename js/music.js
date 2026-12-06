/* Background music: a lo-fi loop generated live with the Web Audio API (no audio files, no rights).
   Keys, sub bass, soft drums, a sparse bell melody and vinyl crackle over a ii-V-I-vi in F.
   Browsers only allow sound after a tap: the music starts on the first tap anywhere unless the
   reader switched it off (remembered in localStorage). A floating button turns it on and off.
   Persistent across pages: js/nav.js swaps pages without reloading, so this script runs once. */
(function () {
  "use strict";
  if (window.PURPI_MUSIC) return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  var on = function (target, type, fn, opts) { EventTarget.prototype.addEventListener.call(target, type, fn, opts); };
  var KEY = "purpi.music.v1";
  var pref = null;
  try { pref = localStorage.getItem(KEY); } catch (err) { pref = null; }
  var save = function (v) { try { localStorage.setItem(KEY, v); } catch (err) { /* private mode */ } };

  /* ---------------------------------------------------------------- engine */
  var BPM = 76, STEP = 60 / BPM / 4, SWING = 0.16, LOOK = 0.12, VOLUME = 0.55;
  var midi = function (n) { return 440 * Math.pow(2, (n - 69) / 12); };
  // ii-V-I-vi in F: Gm9, C13, Fmaj9, Dm9 (bass note + upper voicing).
  var CHORDS = [
    { bass: 43, notes: [58, 62, 65, 69] },
    { bass: 48, notes: [58, 62, 64, 69] },
    { bass: 41, notes: [57, 60, 64, 67] },
    { bass: 38, notes: [53, 57, 60, 64] },
  ];
  var PENTA = [65, 67, 69, 72, 74, 77, 79, 81];

  var ctx = null, master, comp, keysBus, fx, noise, crackle, timer = 0, step = 0, nextTime = 0, playing = false;
  var seed = 7;
  var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  function build() {
    ctx = new AC();
    var lowpass = ctx.createBiquadFilter(); lowpass.type = "lowpass"; lowpass.frequency.value = 5200;
    comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
    master = ctx.createGain(); master.gain.value = 0;
    comp.connect(master); master.connect(lowpass); lowpass.connect(ctx.destination);

    // Keys bus: warm lowpass + slow wobble (tape feel) + tremolo.
    keysBus = ctx.createGain(); keysBus.gain.value = 0.85;
    var keysLp = ctx.createBiquadFilter(); keysLp.type = "lowpass"; keysLp.frequency.value = 1900; keysLp.Q.value = 0.4;
    keysBus.connect(keysLp); keysLp.connect(comp);
    var trem = ctx.createOscillator(), tremDepth = ctx.createGain();
    trem.frequency.value = 4.2; tremDepth.gain.value = 0.12; trem.connect(tremDepth); tremDepth.connect(keysBus.gain); trem.start();

    // Echo for the bell.
    fx = ctx.createDelay(1); fx.delayTime.value = STEP * 3;
    var fb = ctx.createGain(); fb.gain.value = 0.32; var wet = ctx.createGain(); wet.gain.value = 0.35;
    fx.connect(fb); fb.connect(fx); fx.connect(wet); wet.connect(comp);

    // One second of white noise, shared by drums and crackle.
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noise.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // Vinyl: soft hiss + sparse clicks, looped.
    var vinyl = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), v = vinyl.getChannelData(0);
    for (var j = 0; j < v.length; j++) v[j] = (Math.random() * 2 - 1) * 0.04 + (Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.9 : 0);
    crackle = ctx.createBufferSource(); crackle.buffer = vinyl; crackle.loop = true;
    var vbp = ctx.createBiquadFilter(); vbp.type = "bandpass"; vbp.frequency.value = 2600; vbp.Q.value = 0.6;
    var vg = ctx.createGain(); vg.gain.value = 0.22;
    crackle.connect(vbp); vbp.connect(vg); vg.connect(comp); crackle.start();
  }

  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  function keys(note, t, vel) {
    var g = ctx.createGain(); env(g, t, 0.09 * vel, 0.012, 2.6); g.connect(keysBus);
    var a = ctx.createOscillator(); a.type = "sine"; a.frequency.value = midi(note);
    var b = ctx.createOscillator(); b.type = "triangle"; b.frequency.value = midi(note + 12); b.detune.value = 5;
    var bg = ctx.createGain(); bg.gain.value = 0.18;
    a.connect(g); b.connect(bg); bg.connect(g);
    a.start(t); b.start(t); a.stop(t + 2.8); b.stop(t + 2.8);
  }

  function bass(note, t, len) {
    var g = ctx.createGain(); env(g, t, 0.22, 0.02, len);
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
    var o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = midi(note);
    var o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = midi(note); var g2 = ctx.createGain(); g2.gain.value = 0.25;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(comp);
    o.start(t); o2.start(t); o.stop(t + len + 0.1); o2.stop(t + len + 0.1);
  }

  function kick(t, vel) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.13);
    env(g, t, 0.55 * vel, 0.004, 0.32);
    o.connect(g); g.connect(comp); o.start(t); o.stop(t + 0.4);
    // Duck the keys a little on each kick.
    keysBus.gain.cancelScheduledValues(t); keysBus.gain.setValueAtTime(0.6, t); keysBus.gain.linearRampToValueAtTime(0.85, t + 0.25);
  }

  function hit(t, type, freq, q, peak, decay) {
    var s = ctx.createBufferSource(); s.buffer = noise;
    var f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    var g = ctx.createGain(); env(g, t, peak, 0.002, decay);
    s.connect(f); f.connect(g); g.connect(comp);
    s.start(t, Math.random() * 0.5); s.stop(t + decay + 0.05);
  }

  function bell(note, t) {
    var g = ctx.createGain(); env(g, t, 0.05, 0.005, 1.3);
    var o = ctx.createOscillator(); o.type = "sine"; o.frequency.value = midi(note + 12);
    var o2 = ctx.createOscillator(); o2.type = "sine"; o2.frequency.value = midi(note + 24); var g2 = ctx.createGain(); g2.gain.value = 0.2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(comp); g.connect(fx);
    o.start(t); o2.start(t); o.stop(t + 1.4); o2.stop(t + 1.4);
  }

  function schedule(n, t) {
    var bar = Math.floor(n / 16) % 4, s = n % 16, chord = CHORDS[bar];
    if (s === 0) chord.notes.forEach(function (note, i) { keys(note, t + i * 0.014, 0.9 + rnd() * 0.2); });
    if (s === 10 && rnd() < 0.55) chord.notes.slice(1).forEach(function (note, i) { keys(note, t + i * 0.012, 0.55); });
    if (s === 0) bass(chord.bass, t, STEP * 7);
    if (s === 8) bass(rnd() < 0.7 ? chord.bass : chord.bass + 7, t, STEP * 5);
    if (s === 14 && rnd() < 0.35) bass(chord.bass + 12, t, STEP * 1.5);
    if (s === 0 || s === 10 || (s === 7 && rnd() < 0.3)) kick(t, s === 0 ? 1 : 0.8);
    if (s === 4 || s === 12) { hit(t, "bandpass", 1800, 0.8, 0.16, 0.16); hit(t, "lowpass", 220, 1, 0.08, 0.08); }
    if (s % 2 === 0) hit(t, "highpass", 7500, 0.7, s % 4 === 0 ? 0.05 : 0.03, 0.045);
    else if (rnd() < 0.18) hit(t, "highpass", 8000, 0.7, 0.018, 0.03);
    if ((bar === 1 || bar === 3) && s % 2 === 0 && rnd() < 0.3) bell(PENTA[Math.floor(rnd() * PENTA.length)], t);
  }

  function tick() {
    while (nextTime < ctx.currentTime + LOOK) {
      schedule(step, nextTime + (step % 2 ? STEP * SWING : 0));
      nextTime += STEP; step++;
    }
  }

  function start() {
    if (!ctx) build();
    if (ctx.state === "suspended") ctx.resume();
    if (!playing) {
      playing = true;
      nextTime = ctx.currentTime + 0.08;
      timer = setInterval(tick, 25);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + 2.5);
    }
    paint();
  }

  function stop() {
    if (!ctx || !playing) { playing = false; paint(); return; }
    playing = false;
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + 0.6);
    setTimeout(function () { if (!playing) { clearInterval(timer); ctx.suspend(); } }, 700);
    paint();
  }

  /* ---------------------------------------------------------------- toggle */
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "music-toggle";
  btn.setAttribute("data-persist", "");
  btn.innerHTML = '<span class="music-toggle__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    '<svg class="music-toggle__off" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="15" r="2.5" fill="currentColor"/><path d="M3 3l18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function paint() {
    btn.classList.toggle("is-on", playing);
    btn.classList.toggle("is-waiting", !playing && pref !== "off");
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Spegni la musica" : "Accendi la musica");
    btn.title = playing ? "Musica accesa" : pref === "off" ? "Musica spenta" : "Tocca dove vuoi per la musica";
  }

  on(btn, "click", function () {
    if (playing) { pref = "off"; save("off"); stop(); }
    else { pref = "on"; save("on"); start(); }
  });

  // First tap anywhere starts the music, unless it was switched off.
  function firstGesture(ev) {
    if (btn.contains(ev.target)) return;
    if (pref !== "off" && !playing) start();
  }
  on(document, "pointerdown", firstGesture, true);
  on(document, "keydown", firstGesture, true);
  on(document, "visibilitychange", function () {
    if (!ctx || !playing) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  function mount() { document.body.append(btn); paint(); }
  if (document.body) mount(); else on(document, "DOMContentLoaded", mount);

  window.PURPI_MUSIC = { start: start, stop: stop, isPlaying: function () { return playing; }, context: function () { return ctx; } };
})();
