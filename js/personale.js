/* "La tua pagina": shows only this browser's reader and draws the shareable card (1080x1350 PNG).
   One reader per browser: the reader comes from "Chi sei?" (PURPI.profile); if none is chosen yet,
   the picker here makes the same final choice. The card number is a random 3-digit code kept
   in this browser. */
(function () {
  "use strict";
  var P = window.PURPI || {};
  var data = P.personal;
  if (!data) return;

  var chooser = document.querySelector("[data-me-chooser]");
  var picks = document.querySelectorAll("[data-me-pick]");
  var hint = document.querySelector("[data-me-hint]");
  var css = getComputedStyle(document.documentElement);
  var token = function (name) { return css.getPropertyValue(name).trim(); };
  var profile = P.profile && P.profile.available && P.profile.available() ? P.profile : null;
  var drawn = {};

  function isReader(id) { return Object.prototype.hasOwnProperty.call(data.readers, id); }

  // Random 3-digit code, created once and kept in this browser (new on each visit if storage is blocked).
  var CODE_KEY = "purpi.card.code.v1";
  var code = null;
  try { code = localStorage.getItem(CODE_KEY); } catch (err) { code = null; }
  if (!/^\d{3}$/.test(code || "")) {
    code = String(Math.floor(Math.random() * 1000)).padStart(3, "0");
    try { localStorage.setItem(CODE_KEY, code); } catch (err) { /* private mode */ }
  }
  document.querySelectorAll("[data-me-code]").forEach(function (el) { el.textContent = "n. " + code; });

  function show(id) {
    if (!isReader(id)) return;
    document.querySelectorAll("[data-me]").forEach(function (el) {
      if (el.getAttribute("data-me") === id) el.hidden = false; else el.remove(); // one reader per browser
    });
    if (chooser) chooser.remove();
    if (!drawn[id]) drawn[id] = drawCard(id);
  }

  if (!profile) {
    picks.forEach(function (input) { input.disabled = true; });
    if (hint) hint.textContent = "Questo browser non salva la scelta, quindi la pagina personale non si può aprire.";
  } else if (profile.current()) {
    show(profile.current());
  } else {
    picks.forEach(function (input) {
      input.addEventListener("change", function () {
        if (profile.select(input.value)) show(input.value);
        else if (hint) hint.textContent = "Non riesco a salvare la scelta su questo browser.";
      });
    });
  }

  /* ------------------------------------------------------------------ card */
  var W = 1080, H = 1350;

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = reject;
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Wraps text into at most maxLines lines; the last line gets an ellipsis if it overflows.
  function lines(ctx, text, maxWidth, maxLines) {
    var words = text.split(/\s+/), out = [], line = "";
    words.forEach(function (word) {
      var test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) { out.push(line); line = word; } else { line = test; }
    });
    if (line) out.push(line);
    if (out.length > maxLines) {
      out = out.slice(0, maxLines);
      while (ctx.measureText(out[maxLines - 1] + "…").width > maxWidth) out[maxLines - 1] = out[maxLines - 1].slice(0, -1);
      out[maxLines - 1] += "…";
    }
    return out;
  }

  // Shrinks the font until the text fits on one line.
  function fit(ctx, text, font, size, maxWidth) {
    do { ctx.font = font.replace("{s}", size); size -= 2; } while (ctx.measureText(text).width > maxWidth && size > 20);
  }

  function paint(ctx, id, photo, logo) {
    var r = data.readers[id], c = data.club;
    var col = token("--c-" + id), ink = token("--c-" + id + "-ink"), soft = token("--c-" + id + "-soft");
    var accent = token("--accent"), accentDark = token("--accent-dark"), cream = token("--card"), text = token("--ink"), muted = token("--ink-soft");
    var display = "Fraunces, Georgia, serif", body = "Nunito, system-ui, sans-serif";

    // Background: lavender with ink dots.
    ctx.fillStyle = token("--lavender");
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(78, 67, 128, 0.10)";
    for (var y = 20; y < H; y += 44) for (var x = (y / 44) % 2 ? 42 : 20; x < W; x += 44) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }

    // Card body with shadow.
    var cx = 70, cy = 80, cw = W - 140, ch = H - 160;
    ctx.save();
    ctx.shadowColor = "rgba(46, 43, 69, 0.28)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    roundRect(ctx, cx, cy, cw, ch, 44); ctx.fillStyle = cream; ctx.fill();
    ctx.restore();

    // Header band.
    ctx.save();
    roundRect(ctx, cx, cy, cw, ch, 44); ctx.clip();
    ctx.fillStyle = accent; ctx.fillRect(cx, cy, cw, 210);
    ctx.fillStyle = col; ctx.fillRect(cx, cy + 210, cw, 16);
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx + 110, cy + 105, 74, 0, Math.PI * 2); ctx.fillStyle = cream; ctx.fill();
    ctx.drawImage(logo, cx + 40, cy + 35, 140, 140);
    ctx.fillStyle = token("--on-accent");
    ctx.font = "900 54px " + display;
    ctx.fillText("Purpi Reading Club", cx + 205, cy + 98);
    ctx.font = "italic 600 34px " + display;
    ctx.fillStyle = token("--lavender");
    ctx.fillText("Official founder since 2026", cx + 207, cy + 150);

    // Photo with the reader's colour ring.
    var px = W / 2, py = cy + 420, pr = 160;
    ctx.beginPath(); ctx.arc(px, py, pr + 18, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.arc(px, py, pr + 6, 0, Math.PI * 2); ctx.fillStyle = cream; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.clip();
    var side = Math.min(photo.naturalWidth, photo.naturalHeight);
    ctx.drawImage(photo, (photo.naturalWidth - side) / 2, (photo.naturalHeight - side) / 2, side, side, px - pr, py - pr, pr * 2, pr * 2);
    ctx.restore();
    // Member number stamp.
    ctx.save();
    ctx.translate(px + 150, py + 120); ctx.rotate(-0.18);
    roundRect(ctx, -86, -34, 172, 68, 34); ctx.fillStyle = accentDark; ctx.fill();
    ctx.fillStyle = token("--on-accent"); ctx.font = "700 30px " + body; ctx.textAlign = "center";
    ctx.fillText("N. " + code, 0, 11);
    ctx.restore();

    // Name and nickname.
    ctx.textAlign = "center";
    ctx.fillStyle = text;
    fit(ctx, r.name, "900 {s}px " + display, 104, cw - 120);
    ctx.fillText(r.name, W / 2, cy + 720);
    ctx.fillStyle = ink;
    fit(ctx, "«" + r.nickname + "»", "italic 600 {s}px " + display, 46, cw - 120);
    ctx.fillText("«" + r.nickname + "»", W / 2, cy + 785);

    // Stats.
    var sx = cx + 50, sw = (cw - 100) / 4, sy = cy + 830;
    r.stats.forEach(function (s, i) {
      var x0 = sx + i * sw;
      roundRect(ctx, x0 + 8, sy, sw - 16, 150, 24); ctx.fillStyle = soft; ctx.fill();
      ctx.fillStyle = ink;
      fit(ctx, s[0], "900 {s}px " + display, 58, sw - 40);
      ctx.fillText(s[0], x0 + sw / 2, sy + 72);
      ctx.fillStyle = muted; ctx.font = "700 22px " + body;
      lines(ctx, s[1], sw - 40, 2).forEach(function (l, j) { ctx.fillText(l, x0 + sw / 2, sy + 108 + j * 26); });
    });

    // Quote.
    ctx.fillStyle = text;
    ctx.font = "italic 600 36px " + display;
    lines(ctx, "“" + r.quote + "”", cw - 160, 2).forEach(function (l, j) { ctx.fillText(l, W / 2, cy + 1045 + j * 44); });

    // Footer: club numbers + barcode.
    ctx.strokeStyle = "rgba(46, 43, 69, 0.15)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + 50, cy + 1100); ctx.lineTo(cx + cw - 50, cy + 1100); ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = muted; ctx.font = "700 26px " + body;
    ctx.fillText(c.books + " libri · " + c.pages.toLocaleString("it-IT") + " pagine · " + c.readers + " lettori", cx + 50, cy + 1146);
    var seed = 0; for (var k = 0; k < r.name.length; k++) seed = (seed * 31 + r.name.charCodeAt(k)) % 9973;
    ctx.fillStyle = text;
    for (var bx = cx + cw - 250; bx < cx + cw - 50;) {
      seed = (seed * 7919 + 17) % 9973;
      var bw = 2 + (seed % 4) * 2;
      ctx.fillRect(bx, cy + 1118, bw, 40);
      bx += bw + 3 + (seed % 3) * 2;
    }
    ctx.textAlign = "start";
  }

  function drawCard(id) {
    var canvas = document.querySelector('[data-card="' + id + '"]');
    var status = document.querySelector('[data-card-status="' + id + '"]');
    var download = document.querySelector('[data-card-download="' + id + '"]');
    var share = document.querySelector('[data-card-share="' + id + '"]');
    if (!canvas) return null;
    var ctx = canvas.getContext("2d");
    var fileName = "purpi-tessera-" + id + ".png";

    var fonts = document.fonts ? Promise.all([
      document.fonts.load('900 64px "Fraunces"'), document.fonts.load('italic 600 40px "Fraunces"'), document.fonts.load('700 24px "Nunito"'),
    ]).catch(function () {}) : Promise.resolve();

    var ready = Promise.all([loadImage(data.readers[id].photo), loadImage("../assets/img/logo.png"), fonts])
      .then(function (res) { paint(ctx, id, res[0], res[1]); return true; })
      .catch(function () { if (status) status.textContent = "Non riesco a disegnare la tessera: manca la foto o il logo."; return false; });

    function blob() {
      return ready.then(function (ok) {
        if (!ok) throw new Error("not drawn");
        return new Promise(function (resolve, reject) {
          try { canvas.toBlob(function (b) { b ? resolve(b) : reject(new Error("empty")); }, "image/png"); } catch (err) { reject(err); }
        });
      });
    }

    function blocked() {
      if (status) status.textContent = "Il browser blocca il salvataggio quando il sito è aperto come file: aprilo dal link di GitHub Pages.";
    }

    if (download) download.addEventListener("click", function () {
      blob().then(function (b) {
        var url = URL.createObjectURL(b);
        var link = document.createElement("a");
        link.href = url; link.download = fileName;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        if (status) status.textContent = "Tessera scaricata: " + fileName;
      }).catch(blocked);
    });

    // Native share sheet (phones): lets you send the PNG straight to Instagram or WhatsApp.
    ready.then(function (ok) {
      if (!ok || !share || !navigator.canShare || typeof File !== "function") return;
      var probe = new File([new Blob()], fileName, { type: "image/png" });
      if (!navigator.canShare({ files: [probe] })) return;
      share.hidden = false;
      share.addEventListener("click", function () {
        blob().then(function (b) {
          return navigator.share({ files: [new File([b], fileName, { type: "image/png" })], title: "Purpi Reading Club" });
        }).catch(function (err) { if (err && err.name !== "AbortError") blocked(); });
      });
    });
    return ready;
  }
})();
