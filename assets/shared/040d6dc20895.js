
/* Υπηρεσίες pop-out toggle (header menu + footer) */
(function start() {
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 0); }, { once: true }); return; }
  var desk = window.matchMedia("(min-width: 1025px)"), fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var menu = document.querySelector(".dg-wd-menu");
  var groups = document.querySelectorAll("[data-dg-svc]");
  function tabs(g) {
    var open = g.classList.contains("is-open"), d = desk.matches;
    g.querySelectorAll(".dg-svc__inner a").forEach(function (a) { a.tabIndex = open ? 0 : -1; });
    g.querySelectorAll(".dg-mega__cat").forEach(function (c) {
      var t = c.querySelector(".dg-mega__tog"), co = c.classList.contains("is-open");
      c.querySelector(".dg-mega__title").tabIndex = open ? 0 : -1;
      if (t) t.tabIndex = open && !d ? 0 : -1;
      c.querySelectorAll(".dg-mega__list a").forEach(function (a) { a.tabIndex = open && (d || co) ? 0 : -1; });
    });
    g.querySelectorAll(".dg-mega__cta a").forEach(function (a) { a.tabIndex = open && d ? 0 : -1; });
  }
  function set(g, open) {
    g.classList.toggle("is-open", open);
    var b = g.querySelector("[data-dg-svc-btn]");
    if (b) b.setAttribute("aria-expanded", open ? "true" : "false");
    if (menu && menu.contains(g)) menu.classList.toggle("is-svc", open);
    tabs(g);
  }
  groups.forEach(function (g) {
    var b = g.querySelector("[data-dg-svc-btn]"), inMenu = menu && menu.contains(g);
    g.querySelectorAll(".dg-mega__cat").forEach(function (c) {
      var t = c.querySelector(".dg-mega__tog");
      if (c.querySelector(".is-current")) c.classList.add("is-open");
      if (!t) return;
      t.setAttribute("aria-expanded", c.classList.contains("is-open") ? "true" : "false");
      t.addEventListener("click", function () { var o = !c.classList.contains("is-open"); c.classList.toggle("is-open", o); t.setAttribute("aria-expanded", o ? "true" : "false"); tabs(g); });
    });
    set(g, !!g.querySelector(".dg-svc__inner a.is-current, .dg-mega .is-current"));
    if (b) {
      b.addEventListener("click", function () { set(g, !g.classList.contains("is-open")); });
      if (inMenu) b.addEventListener("mouseenter", function () { if (desk.matches && fine.matches) set(g, true); });
    }
    g.addEventListener("keydown", function (e) { if (e.key === "Escape" && g.classList.contains("is-open")) { e.stopPropagation(); set(g, false); if (b) b.focus(); } });
  });
  if (menu) menu.querySelectorAll(".dg-wd-menu__nav > a").forEach(function (a) {
    a.addEventListener("mouseenter", function () { if (!desk.matches || !fine.matches) return; groups.forEach(function (g) { if (menu.contains(g)) set(g, false); }); });
  });
  desk.addEventListener("change", function () { groups.forEach(tabs); });
    })();
(function () {
  var root = document.querySelector(".dga");
  if (!root) return;
  root.classList.add("dga-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var desk = window.matchMedia("(min-width: 1034px)");
  var hasIO = "IntersectionObserver" in window;
  setTimeout(function () { root.classList.add("is-ready"); }, 40);

  var revs = Array.prototype.slice.call(root.querySelectorAll("[data-dga-rev]"));
  function show(el) { el.classList.add("is-in"); }
  if (reduce || !hasIO) revs.forEach(show);
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revs.forEach(function (el) { io.observe(el); });
  }

  if (hasIO) {
    var anim = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("is-off", !e.isIntersecting); });
    });
    root.querySelectorAll("[data-dga-anim]").forEach(function (el) { anim.observe(el); });
  }

  var board = root.querySelector(".dga-board");
  var notes = board ? Array.prototype.slice.call(board.querySelectorAll(".dga-note")) : [];
  var svg = board ? board.querySelector(".dga-board__string") : null;
  var line = svg ? svg.querySelector(".dga-board__line") : null;
  var raf = 0, total = 0, marks = [];
  function pinPoint(note) {
    var ph = note.querySelector(".dga-photo"), br = board.getBoundingClientRect(), nr = note.getBoundingClientRect();
    var w = ph.offsetWidth, h = ph.offsetHeight, rad = (parseFloat(getComputedStyle(note).getPropertyValue("--r")) || 0) * Math.PI / 180;
    var cx = nr.left - br.left + ph.offsetLeft + w / 2, cy = nr.top - br.top + ph.offsetTop + h / 2;
    return { x: cx + (h / 2) * Math.sin(rad), y: cy - (h / 2) * Math.cos(rad) };
  }
  function pathTo(pts, n) {
    var d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 1; i <= n; i++) {
      var a = pts[i - 1], b = pts[i], sag = 46 + Math.abs(b.x - a.x) * 0.14;
      d += " Q" + ((a.x + b.x) / 2).toFixed(1) + " " + (Math.max(a.y, b.y) + sag).toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1);
    }
    return d;
  }
  function layoutBoard() {
    if (!board || !line || notes.length < 2) return;
    svg.setAttribute("width", board.offsetWidth);
    svg.setAttribute("height", board.offsetHeight);
    var pts = notes.map(pinPoint);
    marks = [0];
    for (var i = 1; i < pts.length; i++) { line.setAttribute("d", pathTo(pts, i)); marks.push(line.getTotalLength()); }
    total = marks[marks.length - 1] || 1;
    line.style.strokeDasharray = total.toFixed(1) + " " + total.toFixed(1);
    update();
  }
  function update() {
    raf = 0;
    if (!board || !line) return;
    var r = board.getBoundingClientRect(), vh = window.innerHeight, p;
    p = reduce ? 1 : (vh * 0.8 - r.top) / Math.max(1, r.height * 0.85);
    p = p < 0 ? 0 : p > 1 ? 1 : p;
    line.style.strokeDashoffset = (total * (1 - p)).toFixed(1);
    notes.forEach(function (n, i) { n.classList.toggle("is-on", p > 0 && p * total >= marks[i] - 2); });
  }
  function request() { if (!raf) raf = window.requestAnimationFrame(update); }
  window.addEventListener("scroll", request, { passive: true });
  var lt = 0;
  window.addEventListener("resize", function () { clearTimeout(lt); lt = setTimeout(layoutBoard, 120); });
  window.addEventListener("load", layoutBoard);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutBoard);
  layoutBoard();

  root.querySelectorAll(".dga-val").forEach(function (card) {
    /* lens layer: same layout as the card, white copy of the title and text (screen readers skip it) */
    var lens = document.createElement("div"); lens.className = "dga-val__lens"; lens.setAttribute("aria-hidden", "true");
    card.querySelectorAll("h3, p").forEach(function (n) { var c = n.cloneNode(true); c.removeAttribute("id"); lens.appendChild(c); });
    card.appendChild(lens);
  });

  (function () {
    var box = root.querySelector(".dga-vals"), cards = box ? [].slice.call(box.querySelectorAll(".dga-val")) : [];
    if (cards.length < 2 || !window.matchMedia) return;
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    var seen = false, user = false, on = false, ptr = null, idle = 0, raf = 0, cur = -1, from = null, to = null, t0 = 0, hold = 0, p = null, rad = 62;
    var MOVE = 1500, STAY = 1700, BACK = 2500, SMALL = 62, BIG = 115;
    function spot(i) {
      var b = box.getBoundingClientRect(), r = cards[i].getBoundingClientRect();
      return { x: r.left - b.left + r.width * (.25 + Math.random() * .5), y: r.top - b.top + r.height * (.3 + Math.random() * .4) };
    }
    function next() {
      var i; do { i = Math.floor(Math.random() * cards.length); } while (i === cur);
      cur = i; from = to; to = spot(i); t0 = performance.now(); hold = MOVE + STAY;
      if (!from) { from = to; t0 -= MOVE; }
    }
    var mag = document.createElement("div");
    mag.className = "dga-mag";
    mag.setAttribute("aria-hidden", "true");
    mag.innerHTML = '<svg viewBox="0 0 100 232"><defs><linearGradient id="dgaMagH" x1="0" x2="1"><stop offset="0" stop-color="#3b3d41"/><stop offset=".4" stop-color="#121214"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="dgaMagR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c2e32"/><stop offset=".5" stop-color="#0a0a0b"/><stop offset="1" stop-color="#1d1e21"/></linearGradient></defs><circle cx="50" cy="50" r="46.5" fill="none" stroke="url(#dgaMagR)" stroke-width="5"/><circle cx="50" cy="50" r="43.6" fill="none" stroke="#d9dce0" stroke-opacity=".75" stroke-width="1.1"/><circle cx="50" cy="50" r="49.3" fill="none" stroke="#6b6e74" stroke-opacity=".55" stroke-width=".7"/><path d="M40 94.5Q50 101 60 94.5L56.5 110H43.5Z" fill="#0b0b0c"/><path d="M45 110H55L57.6 221Q57.6 229 50 229Q42.4 229 42.4 221Z" fill="url(#dgaMagH)"/></svg>';
    box.appendChild(mag);
    function put(x, y, s) {
      var b = box.getBoundingClientRect();
      box.style.setProperty("--gx", x.toFixed(1) + "px");
      box.style.setProperty("--gy", y.toFixed(1) + "px");
      box.style.setProperty("--gr", s.toFixed(1) + "px");
      cards.forEach(function (c) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (x - (r.left - b.left)).toFixed(1) + "px");
        c.style.setProperty("--my", (y - (r.top - b.top)).toFixed(1) + "px");
        c.style.setProperty("--lr", s.toFixed(1) + "px");
      });
    }
    function frame(now) {
      raf = 0;
      if (!seen || calm.matches || !fine.matches) { box.classList.remove("is-lens", "is-user"); p = null; return; }
      var tx, ty, tr, k = 1;
      if (user && ptr) {
        var b = box.getBoundingClientRect();
        tx = ptr.x - b.left; ty = ptr.y - b.top; tr = BIG; k = .3;
      } else {
        if (!to || now - t0 > hold) next();
        var q = Math.min(1, (now - t0) / MOVE), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
        var w = (now - t0) / 1000;
        tx = from.x + (to.x - from.x) * e + Math.sin(w * 1.7) * 10 * q; ty = from.y + (to.y - from.y) * e + Math.cos(w * 1.3) * 8 * q; tr = SMALL;
      }
      if (!p) p = { x: tx, y: ty };
      p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; rad += (tr - rad) * .16;
      put(p.x, p.y, rad);
      box.classList.toggle("is-lens", on || !user);
      box.classList.toggle("is-user", user && on);
      raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf) raf = requestAnimationFrame(frame); }
    box.addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") ptr = { x: e.clientX, y: e.clientY }; });
    cards.forEach(function (c) {
      c.addEventListener("pointerenter", function (e) { if (!fine.matches || e.pointerType === "touch") return; ptr = { x: e.clientX, y: e.clientY }; user = true; on = true; clearTimeout(idle); go(); });
      c.addEventListener("pointerleave", function () {
        on = false; clearTimeout(idle);
        idle = setTimeout(function () { user = false; to = p ? { x: p.x, y: p.y } : null; t0 = -1e9; go(); }, BACK);
      });
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) go(); }, { threshold: .35 }).observe(box);
    else { seen = true; go(); }
  })();

  /* Hero: office torch reveal + entrance (moved from the homepage hero; plain WebGL + CSS, no three.js/GSAP) */
  (function () {
    var hero = root.querySelector(".dga-hero");
    if (!hero) return;
    var h1 = hero.querySelector(".dga-split"), sub = hero.querySelector(".dga-hero__lead"), acts = hero.querySelectorAll(".dga-hero__acts > *");
    if (h1) {
      var out = [], k = 0;
      Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
        if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(function (t) { if (!t) return; if (/^\s+$/.test(t)) out.push(document.createTextNode(" ")); else { var w = document.createElement("span"); w.className = "dga-w"; var s = document.createElement("span"); s.textContent = t; s.style.setProperty("--k", k++); w.appendChild(s); out.push(w); } });
        else if (n.nodeName === "BR") out.push(n.cloneNode(false));
        else { var w2 = document.createElement("span"); w2.className = "dga-w"; var s2 = document.createElement("span"); s2.appendChild(n.cloneNode(true)); s2.style.setProperty("--k", k++); w2.appendChild(s2); out.push(w2); }
      });
      h1.textContent = ""; out.forEach(function (n) { h1.appendChild(n); });
    }
    if (sub) {
      var words = sub.textContent.split(/\s+/).filter(Boolean); sub.textContent = "";
      words.forEach(function (w, i) { var s = document.createElement("span"); s.className = "dga-sw"; s.textContent = w; sub.appendChild(s); if (i < words.length - 1) sub.appendChild(document.createTextNode(" ")); });
      var rowsOf = function () { var r = -1, top = null; sub.querySelectorAll(".dga-sw").forEach(function (s) { if (s.offsetTop !== top) { r++; top = s.offsetTop; } s.style.setProperty("--r", r); }); };
      rowsOf();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(rowsOf);
    }
    Array.prototype.forEach.call(acts, function (b, i) { b.style.setProperty("--k", i); });
    if (!reduce) hero.classList.add("is-go");

    if (!reduce && fine.matches) Array.prototype.forEach.call(acts, function (b) {
      var x = 0, y = 0, tx = 0, ty = 0, vx = 0, vy = 0, run = false;
      var step = function () {
        vx = (vx + (tx - x) * 0.16) * 0.78; vy = (vy + (ty - y) * 0.16) * 0.78; x += vx; y += vy;
        b.style.setProperty("--mx", x.toFixed(2) + "px"); b.style.setProperty("--my", y.toFixed(2) + "px");
        if (Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > 0.05) requestAnimationFrame(step); else run = false;
      };
      window.addEventListener("pointermove", function (e) {
        var rc = b.getBoundingClientRect(), dx = e.clientX - (rc.left + rc.width / 2 - x), dy = e.clientY - (rc.top + rc.height / 2 - y), dd = Math.sqrt(dx * dx + dy * dy), kk = Math.max(0, 1 - dd / 170);
        tx = dx * 0.28 * kk; ty = dy * 0.28 * kk; if (!run) { run = true; requestAnimationFrame(step); }
      }, { passive: true });
    });

    var hbg = hero.querySelector(".dga-hero__bg"), himg = hbg && hbg.querySelector("img");
    if (!reduce) {
      var pr = 0, par = function () { pr = 0; var y = Math.min(window.innerHeight, Math.max(0, window.scrollY)); hbg.style.transform = "translateY(" + (-0.05 * hbg.offsetHeight * y / window.innerHeight).toFixed(1) + "px)"; };
      window.addEventListener("scroll", function () { if (!pr) pr = requestAnimationFrame(par); }, { passive: true });
    }
    var hc = document.createElement("canvas"), gl = null;
    try { gl = hc.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); } catch (err) {}
    if (!gl || !himg) return;
    hc.className = "dga-hero__cv"; hc.setAttribute("aria-hidden", "true"); hbg.insertBefore(hc, hbg.firstChild);    var FS = "precision highp float; uniform sampler2D uTex; uniform float uIA; uniform float uSA; uniform vec2 uRes; uniform vec2 uM; uniform float uR; uniform float uOn; uniform vec2 uF; uniform vec2 uP; uniform float uZ; uniform sampler2D uTex2; uniform float uHas2; uniform float uLit; uniform float uT; uniform vec3 uTr[12]; varying vec2 vUv;\n" +
      "float dmask(vec2 uv){ vec3 a = texture2D(uTex, uv).rgb, b = texture2D(uTex2, uv).rgb; return smoothstep(0.28, 0.45, length(a - b)); }\n" +
      "float lum2(vec2 uv){ return dot(texture2D(uTex2, uv).rgb, vec3(0.299, 0.587, 0.114)); }\n" +
      "void main(){ vec2 span = (uSA > uIA ? vec2(1.0, uIA / uSA) : vec2(uSA / uIA, 1.0)) / uZ; vec2 f = vec2(uF.x, 1.0 - uF.y); vec2 p = vec2(uP.x, 1.0 - uP.y);\n" +
      "  vec2 c = f - (p - 0.5) * span; c = clamp(c, span * 0.5, 1.0 - span * 0.5); vec2 iuv = c + (vUv - 0.5) * span;\n" +
      "  vec3 src = texture2D(uTex, iuv).rgb; src = clamp((src - 0.5) * 1.08 + 0.5, 0.0, 1.0);\n" +
      "  vec3 src2 = texture2D(uTex2, iuv).rgb; src2 = clamp((src2 - 0.5) * 1.08 + 0.5, 0.0, 1.0);\n" +
      "  vec2 px = vUv * uRes; vec2 mp = uM * uRes; float d = length(px - mp); float rr = uR;\n" +
      "  float beam = exp(-pow(d / rr, 2.0) * 1.6) * uOn; float core = exp(-pow(d / (rr * 0.45), 2.0)) * uOn;\n" +
      "  float trl = 0.0; for (int i = 0; i < 12; i++) { vec2 tp = uTr[i].xy * uRes; trl = max(trl, exp(-pow(length(px - tp) / rr, 2.0) * 1.6) * uTr[i].z); }\n  float lightK = max(beam, trl * 0.55); float pk = smoothstep(0.0, 0.22, lightK) * uHas2;\n" +
      "  vec3 img = mix(src, src2, pk); vec3 dark = mix(src * 0.07 + vec3(0.012, 0.004, 0.01), src * mix(vec3(1.0), vec3(1.04, 0.99, 0.94), 0.6) * 0.92, uLit); vec3 lit = img * (1.05 + 0.35 * core) * mix(vec3(1.0), vec3(1.06, 0.98, 0.92), core);\n  vec3 col = mix(dark, lit, lightK); col += vec3(1.0, 0.9, 0.8) * exp(-pow(d / (rr * 2.6), 2.0)) * uOn * 0.04;\n" +
      "  vec2 tq = span / max(uRes, vec2(1.0)) * 2.0; vec2 ox = vec2(tq.x, 0.0), oy = vec2(0.0, tq.y);\n" +
      "  float m0 = dmask(iuv); float sil = abs(dmask(iuv + ox) - dmask(iuv - ox)) + abs(dmask(iuv + oy) - dmask(iuv - oy));\n" +
      "  float det = (abs(lum2(iuv + ox) - lum2(iuv - ox)) + abs(lum2(iuv + oy) - lum2(iuv - oy))) * m0;\n" +
      "  float edge = clamp(sil * 0.85 + smoothstep(0.08, 0.26, det) * 0.4, 0.0, 1.0) * uHas2 * (1.0 - smoothstep(0.05, 0.5, lightK));\n" +
      "  float br = 0.62 + 0.38 * sin(uT * 1.6 + iuv.x * 7.0 - iuv.y * 3.0); float sweep = exp(-pow((fract(uT * 0.09) * 1.6 - 0.3 - iuv.x) * 9.0, 2.0));\n" +
      "  vec3 ink = vec3(1.0, 0.16, 0.6); col += ink * edge * (0.3 + 0.42 * sweep) * br * (1.0 - uLit * 0.5); col = mix(col, ink * 0.85, edge * uLit * 0.26 * (0.7 + 0.3 * br));\n" +
      "  gl_FragColor = vec4(col, 1.0); }";
    var mk = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    var prog = gl.createProgram();
    try {
      gl.attachShader(prog, mk(gl.VERTEX_SHADER, "attribute vec2 aP; varying vec2 vUv; void main(){ vUv = aP * 0.5 + 0.5; gl_Position = vec4(aP, 0.0, 1.0); }"));
      gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) { hc.remove(); return; }
    gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var aP = gl.getAttribLocation(prog, "aP"); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uTex", "uIA", "uSA", "uRes", "uM", "uR", "uOn", "uF", "uP", "uZ", "uTex2", "uHas2", "uLit", "uT", "uTr"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n === "uTr" ? "uTr[0]" : n); });
    gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uTex2, 1); gl.uniform2f(U.uP, 0.5, 0.5); gl.uniform1f(U.uZ, 1);
    var V = { IA: 1.5, SA: 1, has2: 0, lit: 0, litT: 0, fx: 0.5, ready: false };
    var texOf = function (unit, img) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    var load = function (src, cb) { var im = new Image(); im.decoding = "async"; im.onload = function () { cb(im); }; im.src = src; };
    var sw = document.createElement("button"); sw.type = "button"; sw.className = "dga-hero__sw dga-nudge"; sw.setAttribute("aria-pressed", "false"); sw.setAttribute("aria-label", "Ανάψτε τα φώτα του γραφείου");
    sw.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.55 1.1 1.3 1.1 2.2h5c0-.9.4-1.65 1.1-2.2A6 6 0 0 0 12 3z"/></svg>';
    hero.appendChild(sw);
    sw.addEventListener("click", function () {
      var lit = sw.getAttribute("aria-pressed") !== "true"; sw.setAttribute("aria-pressed", lit ? "true" : "false"); sw.setAttribute("aria-label", lit ? "Σβήστε τα φώτα του γραφείου" : "Ανάψτε τα φώτα του γραφείου");
      hero.classList.toggle("dga-lit", lit); sw.classList.toggle("dga-nudge", !lit); V.litT = lit ? 1 : 0; if (reduce) V.lit = V.litT;
    });
    load(himg.currentSrc || himg.getAttribute("src"), function (im) { texOf(0, im); V.IA = im.width / Math.max(1, im.height); V.ready = true; hbg.classList.add("gl"); sw.classList.add("dga-rdy"); });
    load("assets/hero/office-team.webp", function (im) { texOf(1, im); V.has2 = 1; });
    var HALL = [{ cx: 250, cy: 700 }, { cx: 520, cy: 720 }, { cx: 960, cy: 720 }, { cx: 1150, cy: 560 }, { cx: 1285, cy: 560 }, { cx: 1570, cy: 520 }, { cx: 1480, cy: 740 }];
    var hW = 1, hH = 1, rw = 1, rh = 1, mobile = false, rad = 150, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    function imgToScr(ix, iy) { var IA = V.IA, SA = V.SA, sx = SA > IA ? 1 : SA / IA, sy = SA > IA ? IA / SA : 1, fx = V.fx, fy = 0.5, cx = Math.min(1 - sx / 2, Math.max(sx / 2, fx)), cy = Math.min(1 - sy / 2, Math.max(sy / 2, fy)), u = ix / 2000, v = 1 - iy / 1116; return { x: ((u - cx) / sx + 0.5) * hW, y: (1 - ((v - cy) / sy + 0.5)) * hH }; }
    function hsize() {
      hW = hbg.clientWidth; hH = hbg.clientHeight; rw = Math.max(1, Math.round(hW * DPR)); rh = Math.max(1, Math.round(hH * DPR)); hc.width = rw; hc.height = rh; gl.viewport(0, 0, rw, rh);
      V.SA = hW / Math.max(1, hH); mobile = window.innerWidth < 1034; rad = (mobile ? 150 : Math.max(170, Math.min(260, hW * 0.15))) * (rw / Math.max(1, hW)); V.fx = mobile ? 0.2 : 0.5;
    }
    hsize(); window.addEventListener("resize", hsize);
    var tgt = { x: 0.5, y: 0.5 }, cur = { x: 0.5, y: 0.5 }, act = false, last = -9, on = 0, t0 = performance.now(), hon = false, gWas = false, gK = -1, gT = 0, gS = { x: 0, y: 0 }, trail = [], lastPush = 0, trA = new Float32Array(36), lastF = t0;
    window.addEventListener("pointermove", function (e) { var b = hbg.getBoundingClientRect(); if (e.clientY > b.bottom || e.clientY < b.top) { act = false; return; } tgt.x = (e.clientX - b.left) / b.width; tgt.y = 1 - (e.clientY - b.top) / b.height; if (!act) { cur.x = tgt.x; cur.y = tgt.y; } act = true; last = performance.now(); }, { passive: true });
    document.addEventListener("pointerleave", function () { act = false; });
    function frame(now) {
      if (!hon) return; var t = (now - t0) / 1000, dt = Math.min(0.05, (now - lastF) / 1000); lastF = now;
      var ghost = !mobile && !reduce && V.has2 > 0 && (!act || now - last > 2200);
      if (mobile && !reduce && !(act && now - last < 2500)) { tgt.x = 0.5 + 0.28 * Math.sin(t * 0.32); tgt.y = 0.44 + 0.1 * Math.sin(t * 0.47 + 1.3); }
      if (ghost) {
        if (!gWas) { gK = -1; gT = 0; }
        if (now > gT) { var tries = 0, gp; do { gK = (gK + 1) % HALL.length; gp = imgToScr(HALL[gK].cx, HALL[gK].cy); tries++; } while ((gp.x < hW * 0.06 || gp.x > hW * 0.94 || gp.y < hH * 0.22 || gp.y > hH * 0.94) && tries < HALL.length); gT = now + 2600; gS = gp; }
        var wob = Math.min(1, (gT - now) / 2600); tgt.x = (gS.x + Math.sin(t * 1.3) * 26 * wob) / hW; tgt.y = 1 - (gS.y + Math.cos(t * 1.1) * 18 * wob) / hH;
      }
      gWas = ghost;
      var lk = ghost ? 0.035 : 0.07; cur.x += (tgt.x - cur.x) * lk; cur.y += (tgt.y - cur.y) * lk;
      if (now - lastPush > 60) { lastPush = now; trail.unshift({ x: cur.x, y: cur.y, t: now, o: on }); if (trail.length > 12) trail.pop(); }
      for (var i = 0; i < 12; i++) { var tr = trail[i]; trA[i * 3] = tr ? tr.x : 0; trA[i * 3 + 1] = tr ? tr.y : 0; trA[i * 3 + 2] = tr ? tr.o * Math.pow(Math.max(0, 1 - (now - tr.t) / 1200), 1.5) : 0; }
      var want = act || mobile || ghost; on += ((want ? 1 : 0) - on) * (want ? 0.08 : 0.035);
      if (V.lit !== V.litT) { var sp = V.litT ? dt / 0.7 : dt / 0.5; V.lit = V.litT ? Math.min(1, V.lit + sp) : Math.max(0, V.lit - sp); }
      var le = V.lit * V.lit * (3 - 2 * V.lit);
      if (V.ready) {
        gl.uniform1f(U.uIA, V.IA); gl.uniform1f(U.uSA, V.SA); gl.uniform2f(U.uRes, rw, rh); gl.uniform2f(U.uM, cur.x, cur.y); gl.uniform1f(U.uR, rad); gl.uniform1f(U.uOn, on);
        gl.uniform2f(U.uF, V.fx, 0.5); gl.uniform1f(U.uHas2, V.has2); gl.uniform1f(U.uLit, le); gl.uniform1f(U.uT, t); gl.uniform3fv(U.uTr, trA);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);      }
      requestAnimationFrame(frame);
    }
    var start = function (v) { var was = hon; hon = v; if (v && !was) { hsize(); lastF = performance.now(); requestAnimationFrame(frame); } };
    if (hasIO) new IntersectionObserver(function (es) { start(es[0].isIntersecting); }).observe(hero); else start(true);
  })();
})();

