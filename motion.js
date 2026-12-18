/* ohya motion system.
 *
 * One rule ties every animation together: everything is gray except the
 * one memory that matters, which is violet. Each <canvas data-motion="…">
 * gets one sketch. Sketches run only while visible. With reduced motion,
 * each sketch draws one still frame, and the hero shows the static chat.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("motion");
  if (!reduced) root.classList.add("motion-live");

  /* ---------- colors from the theme ---------- */
  var COL = {};
  function parse(v) {
    v = v.trim();
    if (v[0] === "#") {
      if (v.length === 4) v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
      return [parseInt(v.slice(1, 3), 16), parseInt(v.slice(3, 5), 16), parseInt(v.slice(5, 7), 16)];
    }
    var m = v.match(/[\d.]+/g);
    return m ? [+m[0], +m[1], +m[2]] : [128, 128, 128];
  }
  function readColors() {
    var cs = getComputedStyle(root);
    ["ink", "muted", "dim", "line", "edge", "panel", "well", "canvas", "accent", "dot"].forEach(function (k) {
      COL[k] = parse(cs.getPropertyValue("--" + k));
    });
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function ink(a) { return rgba(COL.ink, a); }
  function acc(a) { return rgba(COL.accent, a); }

  /* ---------- helpers ---------- */
  var TAU = Math.PI * 2;
  function clamp(x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, x)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mono(px, weight) { return (weight || 500) + " " + px + 'px "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace'; }

  /* Points that fill a line of text, relative to its baseline origin. */
  function textPoints(text, font, px) {
    var c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
    x.font = font;
    var w = Math.ceil(x.measureText(text).width) + 4, h = Math.ceil(px * 1.6);
    c.width = w * 2; c.height = h * 2;
    x.scale(2, 2); x.font = font; x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    x.fillText(text, 0, px * 1.15);
    var d = x.getImageData(0, 0, c.width, c.height).data, out = [];
    for (var y = 0; y < c.height; y += 2)
      for (var xx = 0; xx < c.width; xx += 2)
        if (d[(y * c.width + xx) * 4 + 3] > 110) out.push({ x: xx / 2, y: y / 2 - px * 1.15 });
    return out;
  }

  function wrapText(text, cols) {
    var words = text.split(" "), lines = [], cur = "";
    words.forEach(function (w) {
      if ((cur + (cur ? " " : "") + w).length > cols && cur) { lines.push(cur); cur = w; }
      else cur += (cur ? " " : "") + w;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  var SK = {};

  /* =========================================================
     Memory foam: the hero dot grid remembers the pointer.
     ========================================================= */
  SK.foam = function (env) {
    var D = [], SP = 20, seen = 0;
    return {
      resize: function () {
        D = [];
        for (var y = SP / 2; y < env.h; y += SP)
          for (var x = SP / 2; x < env.w; x += SP) D.push({ x: x, y: y, ox: 0, oy: 0, m: 0 });
      },
      frame: function (t, dt) {
        var ctx = env.ctx, w = env.w, h = env.h, p = env.ptr, px, py, gain;
        if (p.on) { px = p.x; py = p.y; gain = 1; seen = t; }
        else {
          // A slow ghost path keeps the grid alive when nobody points at it.
          px = w * 0.55 + Math.sin(t * 0.21) * w * 0.4 + Math.sin(t * 0.67) * w * 0.05;
          py = h * 0.38 + Math.sin(t * 0.33 + 1) * h * 0.3;
          gain = clamp((t - seen - 1.5) / 3) * 0.55;
        }
        var R = 70, dec = Math.exp(-dt / 5), mdec = Math.exp(-dt / 6);
        ctx.fillStyle = rgba(COL.dot, 1);
        ctx.beginPath();
        var lit = [];
        for (var i = 0; i < D.length; i++) {
          var d = D[i], dx = d.x - px, dy = d.y - py, dist = Math.sqrt(dx * dx + dy * dy);
          if (dt > 0 && dist < R && dist > 0.01) {
            var f = (1 - dist / R) * gain;
            d.ox += dx / dist * f * 48 * dt; d.oy += dy / dist * f * 48 * dt;
            d.m = Math.min(1, d.m + f * 2.6 * dt);
          }
          var ol = Math.sqrt(d.ox * d.ox + d.oy * d.oy);
          if (ol > 6) { d.ox *= 6 / ol; d.oy *= 6 / ol; }
          d.ox *= dec; d.oy *= dec; d.m *= mdec;
          if (d.m > 0.04) lit.push(d);
          else ctx.rect(d.x + d.ox - 1, d.y + d.oy - 1, 2, 2);
        }
        ctx.fill();
        for (var k = 0; k < lit.length; k++) {
          var q = lit[k];
          ctx.fillStyle = q.m > 0.6 ? acc(0.25 + q.m * 0.4) : ink(0.12 + q.m * 0.3);
          ctx.beginPath(); ctx.arc(q.x + q.ox, q.y + q.oy, 1.1 + q.m * 1.1, 0, TAU); ctx.fill();
        }
      },
      still: 0,
    };
  };

  /* =========================================================
     Recall from noise: the hero answer settles out of noise.
     ========================================================= */
  SK.recall = function (env) {
    var Q = "› Did we run into time zone trouble with promos before? What did we decide?";
    var A = "In Claude Code, you traced the bug to the server’s local clock. Expired promotions stayed active in the evening. You decided to use UTC for promotion dates.";
    var CITE = "event 5 · event 62";
    var CH = "abcdefghijklmnopqrstuvwxyz0123456789{}[]()<>=+-*/_.:;#$%&";
    var fs, cw, lh, pad = 16, qLines, cells, regionY, rows;
    var PER = 13;
    return {
      resize: function () {
        var ctx = env.ctx;
        fs = env.w < 440 ? 12 : 13;
        ctx.font = mono(fs); cw = ctx.measureText("M").width; lh = Math.round(fs * 1.7);
        var cols = Math.max(20, Math.floor((env.w - 2 * pad) / cw));
        qLines = wrapText(Q, cols);
        var aLines = wrapText(A, cols).concat(["", CITE]);
        regionY = pad + 14 + qLines.length * lh + 22 + 14;
        rows = aLines.length + 2;
        var need = Math.ceil(regionY + rows * lh + pad - 6);
        if (Math.abs(env.canvas.offsetHeight - need) > 1) { env.canvas.style.height = need + "px"; return; }
        var r = rng(17);
        cells = [];
        for (var y = 0; y < rows; y++)
          for (var x = 0; x < cols; x++) {
            var line = aLines[y], c = line && line[x] && line[x] !== " " ? line[x] : null;
            cells.push({ x: x, y: y, tgt: c, lock: Math.pow(r(), 0.8), un: r(), g: CH[Math.floor(r() * CH.length)], n: r(), cite: y === aLines.length - 1 });
          }
      },
      frame: function (t) {
        if (!cells) return;
        var ctx = env.ctx, p = t % PER;
        var typed = clamp(p / 1.3), den = clamp((p - 1.9) / 2.6), undo = clamp((p - 11.3) / 1.0);
        var noiseIn = smooth(1.5, 1.9, p), out = 1 - smooth(12.3, 12.9, p);
        ctx.textBaseline = "top";
        // the question
        ctx.font = mono(11, 600); ctx.fillStyle = rgba(COL.muted, out);
        ctx.fillText("YOU", pad, pad);
        ctx.font = mono(fs);
        var left = Math.floor(typed * Q.length);
        for (var i = 0; i < qLines.length; i++) {
          var s = qLines[i].slice(0, Math.max(0, left));
          left -= qLines[i].length + 1;
          ctx.fillStyle = ink(0.92 * out); ctx.fillText(s, pad, pad + 20 + i * lh);
        }
        // the agent
        var ay = regionY - 20;
        ctx.strokeStyle = rgba(COL.line, out); ctx.beginPath(); ctx.moveTo(0, ay - 13.5); ctx.lineTo(env.w, ay - 13.5); ctx.stroke();
        ctx.font = mono(11, 600); ctx.fillStyle = rgba(COL.muted, out * noiseIn);
        ctx.fillText("CODEX", pad, ay);
        var label = den < 1 ? "recalling · step " + String(Math.round(50 * (1 - den))).padStart(2, "0") + "/50" : undo > 0 ? "" : "2 sources";
        ctx.font = mono(11); ctx.fillStyle = den < 1 ? rgba(COL.dim, out * noiseIn) : acc(out);
        ctx.fillText(label, env.w - pad - ctx.measureText(label).width, ay);
        ctx.font = mono(fs);
        for (var k = 0; k < cells.length; k++) {
          var c = cells[k];
          if (Math.random() < 0.07) c.g = CH[Math.floor(Math.random() * CH.length)];
          var locked = c.tgt && den >= c.lock && undo < c.un, a, ch = c.g, cite = false;
          if (locked) { ch = c.tgt; a = 0.92; cite = c.cite; }
          else a = (0.05 + 0.16 * c.n) * noiseIn * clamp(1 - den + undo) * (c.tgt ? 1.3 : 1);
          a *= out;
          if (a < 0.015) continue;
          ctx.fillStyle = cite ? acc(a) : ink(a);
          ctx.fillText(ch, pad + c.x * cw, regionY + c.y * lh);
        }
        ctx.textBaseline = "alphabetic";
      },
      still: 8,
    };
  };

  /* =========================================================
     Beam: a task leaves the laptop and lands in the sandbox.
     ========================================================= */
  SK.beam = function (env) {
    var SRC = "› Make me a website.";
    var DST = "› Check the last session and finish the site.";
    var A_ROWS = ["  ✓ scaffold   ✓ hero   ✓ pricing", "  ◦ footer     ◦ deploy"];
    var B_ROWS = ["  ohya.sql · 1 session · 48 events", "  ✓ footer     ✓ deploy"];
    var PER = 11, P = [], A, B, fs, lh, hb = 30, vertical, srcW, dstW;

    /* Side by side when both cards fit, else stacked with the hub between them.
       The stacked layout sets its own height to fit the cards. */
    function layout() {
      var w = env.w, h = env.h, ctx = env.ctx;
      fs = clamp(Math.round(w / 82), 11, 13);
      ctx.font = mono(fs);
      vertical = w * 0.92 - 2 * Math.max(ctx.measureText(DST).width + 48, w * 0.4) < 60;
      if (vertical) fs = 11;
      lh = Math.round(fs * 1.75);
      ctx.font = mono(fs); srcW = ctx.measureText(SRC).width; dstW = ctx.measureText(DST).width;
      var ch = hb + 22 + lh * 3 + 6;
      var want = vertical ? 2 * ch + 104 + "px" : "";
      if (env.canvas.style.height !== want) env.canvas.style.height = want;
      if (vertical) {
        var cwv = Math.min(w - 32, 560), x0 = (w - cwv) / 2;
        h = 2 * ch + 104;
        A = { x: x0, y: 16, w: cwv, h: ch };
        B = { x: x0, y: h - 16 - ch, w: cwv, h: ch };
      } else {
        var cwh = Math.max(dstW + 48, w * 0.4);
        A = { x: w * 0.04, y: (h - ch) / 2, w: cwh, h: ch };
        B = { x: w * 0.96 - cwh, y: (h - ch) / 2, w: cwh, h: ch };
      }
      [A, B].forEach(function (c) { c.tx = c.x + 16; c.ty = c.y + hb + 22; });
    }
    function cardBox(c, label, glow) {
      var ctx = env.ctx;
      ctx.fillStyle = rgba(COL.panel, 1); ctx.fillRect(c.x, c.y, c.w, c.h);
      ctx.fillStyle = rgba(COL.well, 1); ctx.fillRect(c.x, c.y, c.w, hb);
      ctx.strokeStyle = rgba(COL.line, 1); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(c.x, c.y + hb + 0.5); ctx.lineTo(c.x + c.w, c.y + hb + 0.5); ctx.stroke();
      ctx.strokeStyle = glow > 0 ? acc(glow) : rgba(COL.edge, 1);
      ctx.strokeRect(c.x + 0.5, c.y + 0.5, c.w - 1, c.h - 1);
      ctx.font = mono(11, 700); ctx.fillStyle = ink(1);
      ctx.fillText(label, c.x + 16, c.y + hb / 2 + 4);
    }
    function hub(glow) {
      var ctx = env.ctx, x = Math.round(env.w / 2) + 0.5, y0 = A.y + A.h, y1 = B.y, cy = (y0 + y1) / 2;
      ctx.font = mono(10, 600);
      var label = "ohya", bw = ctx.measureText(label).width + 20, bh = 20;
      ctx.strokeStyle = glow > 0.02 ? acc(0.3 + 0.6 * glow) : rgba(COL.edge, 1);
      ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, cy - bh / 2); ctx.moveTo(x, cy + bh / 2); ctx.lineTo(x, y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = rgba(COL.panel, 1); ctx.fillRect(x - bw / 2, cy - bh / 2, bw, bh);
      ctx.strokeRect(x - bw / 2, cy - bh / 2, bw, bh);
      ctx.fillStyle = glow > 0.02 ? acc(0.6 + 0.4 * glow) : rgba(COL.muted, 1);
      ctx.fillText(label, x - ctx.measureText(label).width / 2, cy + 3.5);
    }
    return {
      resize: function () {
        layout();
        var f = mono(fs);
        var pa = textPoints(SRC, f, fs), pb = textPoints(DST, f, fs);
        pa.sort(function (a, b) { return a.x - b.x; }); pb.sort(function (a, b) { return a.x - b.x; });
        var n = Math.max(pa.length, pb.length), r = rng(7);
        P = [];
        for (var i = 0; i < n; i++) {
          var a = pa[Math.floor(i * pa.length / n)], b = pb[Math.floor(i * pb.length / n)];
          P.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, d: a.x / srcW, j: r(), k: r(), lane: r() - 0.5 });
        }
      },
      frame: function (t) {
        var ctx = env.ctx, w = env.w, h = env.h, p = t % PER;
        var outA = 1 - smooth(9.8, 10.5, p);
        var arrive = smooth(4.4, 4.9, p);
        cardBox(A, "LAPTOP · CLAUDE CODE", 0);
        cardBox(B, "SANDBOX · CODEX", 0.9 * smooth(4.2, 4.6, p) * (1 - smooth(5.2, 6.2, p)));
        ctx.font = mono(fs);
        // laptop: earlier work, then the task
        for (var i = 0; i < A_ROWS.length; i++) { ctx.fillStyle = rgba(COL.muted, 1); ctx.fillText(A_ROWS[i], A.tx, A.ty + (i + 1) * lh); }
        var scan = clamp((p - 2.0) / 1.0);
        var typedA = SRC.slice(0, Math.floor(clamp(p / 0.9) * SRC.length));
        if (scan > 0) {
          // The memory stays on the laptop too: ohya shares it, it does not move it.
          ctx.save();
          ctx.beginPath(); ctx.rect(A.tx - 2, A.ty - fs * 1.4, scan * srcW + 1, fs * 2.2); ctx.clip();
          ctx.fillStyle = ink(0.3 * smooth(3.2, 4.6, p) * outA); ctx.fillText(SRC, A.tx, A.ty);
          ctx.restore();
        }
        if (p < 2.0 || scan < 1) {
          ctx.save();
          ctx.beginPath(); ctx.rect(A.tx + scan * srcW - 1, A.ty - fs * 1.4, srcW + 20, fs * 2.2); ctx.clip();
          ctx.fillStyle = ink(0.95); ctx.fillText(typedA, A.tx, A.ty);
          ctx.restore();
        }
        if (scan > 0 && scan < 1) {
          ctx.fillStyle = acc(0.9); ctx.fillRect(A.tx + scan * srcW, A.ty - fs * 1.1, 1.2, fs * 1.5);
        }
        // On a phone, the gap between the cards shows the hub the task passes through.
        if (vertical) hub(smooth(2.0, 2.6, p) * (1 - smooth(4.4, 5.2, p)));
        // particles in flight
        for (var q = 0; q < P.length; q++) {
          var o = P[q], st = 2.0 + o.d * 1.0 + o.j * 0.12;
          if (p < st) continue;
          var u = easeIO(clamp((p - st) / 1.3));
          var ax = A.tx + o.ax, ay = A.ty + o.ay, bx = B.tx + o.bx, by = B.ty + o.by, cx, cy;
          if (vertical) { cx = w / 2 + o.lane * w * 0.5; cy = (A.y + A.h + B.y) / 2; }
          else { cx = (ax + bx) / 2; cy = Math.min(ay, by) - h * 0.62 + o.lane * h * 0.3; }
          var m = 1 - u, x = m * m * ax + 2 * m * u * cx + u * u * bx, y = m * m * ay + 2 * m * u * cy + u * u * by;
          var s = Math.sin(Math.PI * u);
          x += Math.sin(o.k * 40 + t * 3) * s * 5; y += Math.cos(o.j * 40 + t * 2.4) * s * 5;
          var a = u < 1 ? 1 : 1 - arrive;
          if (a <= 0.01) continue;
          ctx.fillStyle = u < 1 && o.k < 0.16 ? acc(0.95 * a) : ink((u < 1 ? 0.45 + 0.4 * (1 - s) : 0.9) * a);
          ctx.fillRect(x, y, 1.3, 1.3);
        }
        // sandbox: the rewritten task, then the work continues
        if (arrive > 0) { ctx.fillStyle = ink(0.95 * arrive * outA); ctx.fillText(DST, B.tx, B.ty); }
        for (var r = 0; r < B_ROWS.length; r++) {
          var tt = clamp((p - 5.0 - r * 0.8) / 0.7), row = B_ROWS[r].slice(0, Math.floor(tt * B_ROWS[r].length));
          if (!row) continue;
          ctx.fillStyle = r === 0 ? acc(outA) : rgba(COL.muted, outA);
          ctx.fillText(row, B.tx, B.ty + (r + 1) * lh);
        }
      },
      still: 7.5,
    };
  };

  /* =========================================================
     Core plane: every event is written once and read anywhere.
     ========================================================= */
  SK.core = function (env) {
    var NX = 22, NY = 7, bits, flash, op = null, next = 0, n = 4170, k = 0, last = null;
    var writers = ["claude code", "pi", "antigravity", "opencode"], readers = ["codex", "claude code", "pi"];
    return {
      resize: function () {
        NX = env.w < 640 ? 11 : 22; NY = env.w < 640 ? 6 : 7;
        var r = rng(9);
        bits = []; for (var i = 0; i < NX * NY; i++) bits.push(r() < 0.42 ? 1 : 0);
        flash = new Float32Array(NX * NY); op = null; next = 0;
      },
      frame: function (t, dt) {
        var ctx = env.ctx, w = env.w, h = env.h;
        if (dt > 0 && t > next) {
          var read = k % 2 === 1 && last;
          op = read ? { type: "read", i: last.i, j: last.j, t0: t, ev: last.ev, who: readers[(k >> 1) % readers.length] }
            : { type: "write", i: Math.floor(Math.random() * NX), j: Math.floor(Math.random() * NY), t0: t, ev: n++, who: writers[(k >> 1) % writers.length], done: false };
          if (!read) last = op;
          k++; next = t + 1.15;
        }
        var narrow = w < 640;
        var sp = Math.min(w * (narrow ? 0.8 : 0.86) / ((NX - 1) + 0.55 * (NY - 1) + 1.6), h * 0.62 / (0.52 * (NY - 1) + 1));
        ctx.save();
        ctx.translate(w / 2, h / 2 - 8);
        ctx.transform(1, 0, -0.55, 0.52, 0, 0);
        var ox = -(NX - 1) * sp / 2, oy = -(NY - 1) * sp / 2;
        var prog = op ? clamp((t - op.t0) / 0.45) : 1;
        var x0 = ox - sp * 0.8, x1 = ox + (NX - 1) * sp + sp * 0.8, y0 = oy - sp * 0.8, y1 = oy + (NY - 1) * sp + sp * 0.8;
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = ink(0.16);
        ctx.beginPath();
        for (var i = 0; i < NX; i++) { ctx.moveTo(ox + i * sp, y0); ctx.lineTo(ox + i * sp, y1); }
        for (var j = 0; j < NY; j++) { ctx.moveTo(x0, oy + j * sp); ctx.lineTo(x1, oy + j * sp); }
        ctx.stroke();
        if (op) {
          var cx = ox + op.i * sp, cy = oy + op.j * sp;
          ctx.strokeStyle = acc(0.95 * (1 - smooth(0.6, 1.0, t - op.t0)));
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          if (op.type === "write") {
            // select lines race in from the edges and meet at one core
            ctx.moveTo(x0, cy); ctx.lineTo(lerp(x0, cx, prog), cy);
            ctx.moveTo(cx, y0); ctx.lineTo(cx, lerp(y0, cy, prog));
          } else {
            // the sense pulse leaves the core toward the reader
            var hx = lerp(cx, x1, prog), tx = lerp(cx, x1, clamp(prog * 1.6 - 0.6));
            ctx.moveTo(tx, cy); ctx.lineTo(hx, cy);
          }
          ctx.stroke();
          var id = op.j * NX + op.i;
          if (op.type === "write" && prog >= 1 && !op.done) { bits[id] = 1; flash[id] = 1; op.done = true; }
          if (op.type === "read" && prog < 0.1) flash[id] = Math.max(flash[id], 0.8);
        }
        for (var jj = 0; jj < NY; jj++)
          for (var ii = 0; ii < NX; ii++) {
            var c = jj * NX + ii;
            flash[c] = Math.max(0, flash[c] - dt * 0.8);
            ctx.save(); ctx.translate(ox + ii * sp, oy + jj * sp); ctx.rotate(((ii + jj) % 2 ? 1 : -1) * Math.PI / 4);
            ctx.beginPath(); ctx.ellipse(0, 0, sp * 0.3, sp * 0.13, 0, 0, TAU);
            ctx.lineWidth = sp * 0.085;
            ctx.strokeStyle = flash[c] > 0 ? acc(0.35 + 0.65 * flash[c]) : bits[c] ? ink(0.78) : ink(0.26);
            ctx.stroke(); ctx.restore();
          }
        ctx.restore();
        if (op) {
          var lbl = op.type === "write" ? op.who + " · write event " + op.ev + " → hub.db" : op.who + " · read event " + op.ev + " ← hub.db";
          ctx.font = mono(11); ctx.fillStyle = rgba(COL.muted, 1);
          ctx.fillText(lbl, 16, h - 14);
        }
      },
      still: 0,
    };
  };

  /* =========================================================
     Braid: the routes of the device map. Each device sends a bundle
     of session fibers. The bundles twist into one rope at the hub.
     The one memory that matters runs in violet from the source
     device, through the hub, to the device that recalls it.
     ========================================================= */
  SK.braid = function (env) {
    var fig = env.canvas.closest(".network-map");
    var btns = fig ? fig.querySelectorAll(".endpoints button") : [];
    var F = 16, LV = 8, RR = 9, FAN = 48, routes = [], ambient = [], nextAmb = 0;
    var CYCLE = 5.5, OUT = [0.1, 0.9], BACK = [0.9, 1.7];

    /* Each route is a smooth sweep from its device down to the top of
       the rope, then a straight drop through the rope into the hub. */
    function build() {
      var w = env.w, h = env.h, top = h * 0.52, small = w < 560;
      RR = small ? 6 : 9; FAN = small ? 22 : 48;
      routes = [0, 1, 2].map(function (i) {
        var xs = w * (2 * i + 1) / 6, xe = w / 2, pts = [], n = Math.max(24, Math.round(Math.abs(xe - xs) / 3 + top / 3));
        for (var k = 0; k <= n; k++) {
          var u = k / n, m = 1 - u;
          var bx = m * m * m * xs + 3 * m * m * u * xs + 3 * m * u * u * xe + u * u * u * xe;
          var by = 3 * m * m * u * (top * 0.8) + 3 * m * u * u * (top * 0.15) + u * u * u * top;
          pts.push({ x: bx, y: by, rope: false });
        }
        for (var y = top + 3; y <= h + 0.1; y += 3) pts.push({ x: xe, y: y, rope: true });
        var L = 0, j;
        for (j = 0; j < pts.length; j++) {
          var p = pts[j], q = pts[Math.min(j + 1, pts.length - 1)], o = pts[Math.max(j - 1, 0)];
          var dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1;
          p.nx = dy / d; p.ny = -dx / d;
          if (dy / d > 0 && p.nx < 0) { p.nx = -p.nx; p.ny = -p.ny; }
          if (j) L += Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y);
          p.s = L;
        }
        var Lb = 0;
        for (j = 0; j < pts.length; j++) if (!pts[j].rope) Lb = pts[j].s;
        pts.forEach(function (p) { p.back = L - p.s; p.u = clamp(p.s / Lb); });
        return { pts: pts, L: L };
      });
    }

    /* Position of fiber f of route i at sample j. Returns [x, y, depth, inRope]. */
    function at(i, f, j, t) {
      var p = routes[i].pts[j];
      var th = -p.back * (TAU / 58) + f / F * TAU + i * TAU / (3 * F) + t * 1.3;
      var R = p.rope ? RR * 1.25 : RR * (1 + 0.45 * smooth(0.2, 0.75, p.u) * (0.5 + 0.5 * Math.sin(p.s * 0.035 - t * 0.7 + i * 2)));
      var fan = (f / (F - 1) - 0.5) * FAN, c = smooth(0, 0.4, p.u);
      var off = lerp(fan, R * Math.sin(th), c);
      return [p.x + p.nx * off, p.y + p.ny * off, lerp(0.4, Math.cos(th), c), p.rope];
    }

    function state() {
      var sel = 2, src = 0;
      for (var k = 0; k < btns.length; k++) if (btns[k].getAttribute("aria-pressed") === "true") { sel = k; src = +btns[k].dataset.source; }
      return { sel: sel, src: src };
    }

    function comet(i, f, out, pr, color, n) {
      var rt = routes[i], last = rt.pts.length - 1, ctx = env.ctx;
      for (var k = 0; k < n; k++) {
        var q = clamp(pr - k * 0.012);
        if (q <= 0 && k) break;
        var j = Math.round(lerp(out ? 0 : last, out ? last : 0, easeIO(q)));
        var P = at(i, f, j, env.t);
        var z = k ? 2.4 : 3.4;
        ctx.fillStyle = color(1 - k / n);
        ctx.fillRect(P[0] - z / 2, P[1] - z / 2, z, z);
      }
    }

    return {
      resize: build,
      frame: function (t, dt) {
        if (!routes.length) return;
        env.t = t;
        var ctx = env.ctx, st = state(), cyc = t % CYCLE;
        var hover = env.ptr.on && env.ptr.y < 0 ? Math.floor(env.ptr.x / (env.w / 3)) : -1;
        var arrived = t > BACK[1] || cyc > BACK[1];

        /* Gray fibers, batched into a few alpha levels. */
        var paths = [];
        for (var v = 0; v < LV; v++) paths.push(new Path2D());
        for (var i = 0; i < 3; i++) {
          var boost = i === hover ? 2 : 0;
          for (var f = 1; f < F; f++) {
            var prev = at(i, f, 0, t);
            for (var j = 1; j < routes[i].pts.length; j++) {
              var cur = at(i, f, j, t), lvl = Math.min(LV - 1, Math.floor((cur[2] * 0.5 + 0.5) * (cur[3] ? LV - 4 : LV - 2)) + boost);
              paths[lvl].moveTo(prev[0], prev[1]); paths[lvl].lineTo(cur[0], cur[1]);
              prev = cur;
            }
          }
        }
        ctx.lineWidth = 0.8;
        paths.forEach(function (p, lvl) { ctx.strokeStyle = ink(0.1 + lvl * 0.06); ctx.stroke(p); });

        /* Fiber 0 carries the memory. It is violet on the source, and on the reader once it arrives. */
        [st.src, st.sel].forEach(function (i, n) {
          var on = n === 0 || arrived;
          var prev = at(i, 0, 0, t);
          for (var j = 1; j < routes[i].pts.length; j++) {
            var cur = at(i, 0, j, t);
            ctx.strokeStyle = on ? acc(0.3 + 0.45 * (cur[2] * 0.5 + 0.5)) : ink(0.1 + 0.3 * (cur[2] * 0.5 + 0.5));
            ctx.lineWidth = on ? 1.2 : 0.8;
            ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(cur[0], cur[1]); ctx.stroke();
            prev = cur;
          }
        });

        /* Sessions keep arriving at the hub from every device. */
        if (nextAmb > t + 2) nextAmb = t;
        if (dt > 0 && t > nextAmb) { ambient.push({ i: Math.floor(Math.random() * 3), f: 1 + Math.floor(Math.random() * (F - 1)), t0: t }); nextAmb = t + 0.7 + Math.random() * 0.9; }
        ambient = ambient.filter(function (a) { return t - a.t0 < 1.8 && t >= a.t0; });
        ambient.forEach(function (a) { comet(a.i, a.f, true, (t - a.t0) / 1.8, function (k) { return ink(0.55 * k); }, 12); });

        /* The memory: source device to hub, then hub to the reader. */
        if (cyc > OUT[0] && cyc < OUT[1] + 0.3) comet(st.src, 0, true, (cyc - OUT[0]) / (OUT[1] - OUT[0]), acc, 18);
        if (cyc > BACK[0] && cyc < BACK[1] + 0.3) comet(st.sel, 0, false, (cyc - BACK[0]) / (BACK[1] - BACK[0]), acc, 18);
        var flash = Math.max(0, 1 - Math.abs(cyc - OUT[1]) / 0.35);
        if (flash > 0) {
          ctx.fillStyle = acc(0.5 * flash);
          ctx.fillRect(env.w / 2 - 40, env.h - 2, 80, 2);
        }
      },
      still: 2.4,
    };
  };

  /* =========================================================
     Index gate: loose pieces pass a ring and leave as ordered rows.
     ========================================================= */
  SK.gate = function (env) {
    var P = [], L = 7;
    return {
      resize: function () {
        var r = rng(3), n = Math.round(clamp(env.w * 0.45, 160, 560));
        P = [];
        for (var i = 0; i < n; i++) P.push({ x: r() * env.w * 1.2 - env.w * 0.1, s: r(), lane: Math.floor(r() * L), v: 0.6 + r() * 0.8, o: r() });
      },
      frame: function (t, dt) {
        var ctx = env.ctx, w = env.w, h = env.h, gx = w * 0.5, cy = h * 0.5, ry = h * 0.4, rx = ry * 0.26;
        var gap = h * 0.08, base = Math.max(50, w * 0.06);
        function ring(front) {
          for (var i = 0; i < 72; i++) {
            var a = i / 72 * TAU + t * 0.35, z = Math.cos(a);
            if ((z > 0) !== front) continue;
            ctx.fillStyle = ink(0.12 + 0.5 * (z * 0.5 + 0.5));
            var s = 1 + (z * 0.5 + 0.5) * 1.4;
            ctx.fillRect(gx + z * rx - s / 2, cy + Math.sin(a) * ry - s / 2, s, s);
          }
        }
        ring(false);
        for (var k = 0; k < P.length; k++) {
          var q = P[k], g = smooth(gx - rx * 1.5, gx + rx * 3, q.x);
          q.x += lerp(base * q.v, base * 1.35, g) * dt;
          if (q.x > w + 20) { q.x = -20 - Math.random() * 40; q.s = Math.random(); q.v = 0.6 + Math.random() * 0.8; }
          var conv = smooth(-0.1 * w, gx - rx, q.x);
          var wild = cy + (q.s - 0.5) * h * 0.95 * (1 - conv * 0.55) + Math.sin(q.x * 0.018 + q.s * 30 + t * 0.9) * h * 0.1 * (1 - conv);
          var pre = lerp(wild, cy + (q.s - 0.5) * ry * 1.6, smooth(gx - rx * 6, gx, q.x));
          var y = lerp(pre, cy + (q.lane - (L - 1) / 2) * gap, g);
          if (g < 0.5) { ctx.fillStyle = ink(0.18 + 0.35 * q.o); var z = 1 + q.o; ctx.fillRect(q.x, y, z, z); }
          else { ctx.fillStyle = q.lane === 3 ? acc(0.85) : ink(0.55); var len = 6 * g * (0.4 + q.o); ctx.fillRect(q.x - len, y, len, 1.3); }
        }
        ring(true);
      },
      still: 0,
    };
  };

  /* ---------- runtime ---------- */
  var all = [];
  function mount(canvas) {
    var make = SK[canvas.getAttribute("data-motion")];
    if (!make) return;
    var ctx = canvas.getContext("2d");
    var host = canvas.closest("[data-motion-host]") || canvas;
    var env = { ctx: ctx, canvas: canvas, w: 0, h: 0, ptr: { x: 0, y: 0, on: false } };
    var inst = { canvas: canvas, env: env, s: make(env), t: 0, visible: false };
    if (reduced) inst.t = inst.s.still || 0;
    inst.resize = function () {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (r.width < 2 || r.height < 2) return;
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      env.w = r.width; env.h = r.height; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      inst.s.resize();
      if (reduced) paint(inst, 0);
    };
    canvas.motionRestart = function () { inst.t = reduced ? inst.s.still || 0 : 0; if (reduced) paint(inst, 0); };
    host.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      env.ptr.x = e.clientX - r.left; env.ptr.y = e.clientY - r.top; env.ptr.on = e.pointerType !== "touch";
    });
    host.addEventListener("pointerleave", function () { env.ptr.on = false; });
    new ResizeObserver(inst.resize).observe(canvas);
    io.observe(canvas);
    canvas.motion = inst;
    all.push(inst);
    inst.resize();
  }
  function paint(inst, dt) {
    var env = inst.env;
    if (!env.w) return;
    env.ctx.clearRect(0, 0, env.w, env.h);
    inst.s.frame(inst.t, dt);
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.target.motion) e.target.motion.visible = e.isIntersecting; });
  }, { rootMargin: "60px" });

  var last = 0;
  function loop(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    if (!document.hidden)
      for (var i = 0; i < all.length; i++) {
        var inst = all[i];
        if (!inst.visible) continue;
        inst.t += dt;
        paint(inst, dt);
      }
    requestAnimationFrame(loop);
  }

  readColors();
  new MutationObserver(function () {
    readColors();
    if (reduced) all.forEach(function (i) { paint(i, 0); });
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    document.querySelectorAll("canvas[data-motion]").forEach(function (c) {
      if (reduced && c.getAttribute("data-motion") === "recall") return;
      mount(c);
    });
    if (!reduced) requestAnimationFrame(loop);
  });
})();
