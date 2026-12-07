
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
  var root = document.querySelector(".dgr");
  if (!root) return;
  root.classList.add("dgr-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (v, a, b) { return clamp((v - a) / (b - a)); };
  var ss = function (t) { return t * t * (3 - 2 * t); };

  var flow = document.getElementById("dgrFlow");
  var hero = document.getElementById("dgrHero");
  var merge = document.getElementById("dgrMerge");
  var proc = document.getElementById("dgrProcess");
  var stage = flow.querySelector(".dgr-flow__view");
  var back = merge.querySelector(".dgr-merge__back");
  var glow = merge.querySelector(".dgr-merge__glow");
  var result = merge.querySelector(".dgr-result");
  var phone = merge.querySelector(".dgr-phone");
  var player = hero.querySelector(".dgr-player");
  var reels = [0, 1, 2].map(function (i) { return merge.querySelector('[data-reel="' + i + '"]'); });
  var slots = [0, 1, 2].map(function (i) { return hero.querySelector('[data-slot="' + i + '"]'); });

  var videos = Array.prototype.slice.call(root.querySelectorAll("video"));
  var seen = new Map(), userPaused = false;
  var playBtn = hero.querySelector(".dgr-play");
  function wantPlay(v) { return !userPaused && seen.get(v) && !v.closest('[data-off="1"]'); }
  function syncVideo(v) {
    if (wantPlay(v)) { if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    else if (!v.paused) v.pause();
  }
  function syncAll() { videos.forEach(syncVideo); }
  var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); syncVideo(e.target); }); }, { rootMargin: "200px 0px" });
  videos.forEach(function (v) { seen.set(v, false); vio.observe(v); });
  if (playBtn) playBtn.addEventListener("click", function () {
    userPaused = !userPaused;
    playBtn.setAttribute("aria-pressed", String(userPaused));
    playBtn.setAttribute("aria-label", userPaused ? "Αναπαραγωγή όλων των βίντεο" : "Παύση όλων των βίντεο");
    syncAll();
  });
  var mainV = reels[0].querySelector("video"), cur = hero.querySelector(".dgr-player__cur"), tot = hero.querySelector(".dgr-player__tot"), bar = hero.querySelector(".dgr-player__bar");
  var fmt = function (s) { if (!isFinite(s)) return "00:00"; var m = Math.floor(s / 60), x = Math.floor(s % 60); return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; };
  mainV.addEventListener("loadedmetadata", function () { tot.textContent = fmt(mainV.duration); });
  mainV.addEventListener("timeupdate", function () { cur.textContent = fmt(mainV.currentTime); if (mainV.duration) bar.style.width = (mainV.currentTime / mainV.duration * 100) + "%"; });
  function setOff(el, off) { var v = off ? "1" : "0"; if (el.dataset.off !== v) { el.dataset.off = v; syncVideo(el.querySelector("video")); } }

  var num = result.querySelector(".dgr-result__num"), views = Number(num.dataset.views), counted = false;
  var dots = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  num.parentNode.setAttribute("aria-label", dots(views) + " views");
  if (!reduce) num.textContent = "0";
  function countUp() {
    if (counted) return; counted = true;
    if (reduce) { num.textContent = dots(views); return; }
    var t0 = performance.now();
    (function tick(now) { var p = Math.min(1, (now - t0) / 2400); num.textContent = dots(Math.round(views * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); })(t0);
  }

  var M = null, lastW = 0;
  function measure() {
    var vw = stage.clientWidth, vh = stage.clientHeight, sr = stage.getBoundingClientRect();
    var stacked = vw <= 1033, phoneS = vw <= 768;
    var pr = player.getBoundingClientRect(), src;
    if (!stacked) {
      src = slots.map(function (s) { var r = s.getBoundingClientRect(); return { x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height }; });
    } else {
      var cw = Math.min(phoneS ? Math.min(330, vw * .82) : Math.min(370, vw * .72), Math.min(vw * .46, Math.max(vw * .3, vh * .33 - 100)));
      var lw = Math.min(phoneS ? vw * .44 : Math.min(215, vw * .42), Math.min(vw * .34, Math.max(vw * .24, vh * .22 - 53)));
      var rw = Math.min(phoneS ? vw * .38 : Math.min(175, vw * .35), Math.min(vw * .34, Math.max(vw * .24, vh * .22 - 53)));
      var shift = 0;
      if (!phoneS) { var cTop = vh - Math.min(vw * .46, Math.max(vw * .3, vh * .33 - 100)) * 16 / 9 - 18; shift = Math.max(0, pr.bottom - sr.top + 28 - cTop); }
      src = [cw, lw, rw].map(function (w, i) { var h = w * 16 / 9; return { w: w, h: h, x: i === 0 ? (vw - w) / 2 : i === 1 ? vw * .12 : vw - w - vw * .12, y: vh - h - (i === 0 ? 18 : 24) + shift }; });
    }
    M = { vw: vw, vh: vh, stacked: stacked, phoneS: phoneS, src: src, ph: phone.offsetHeight, pcw: phone.clientWidth, pch: phone.clientHeight };
  }

  function renderMerge() {
    if (!M) measure();
    var b = flow.getBoundingClientRect();
    if (b.bottom <= 0 || b.top >= M.vh) return;
    var vw = M.vw, vh = M.vh, raw = clamp(-b.top / Math.max(1, flow.offsetHeight - vh));
    var mp = M.stacked ? seg(raw, 0, .92) : raw;
    if (reduce && (M.stacked || raw > .001)) mp = 1;
    hero.classList.toggle("is-off", raw > .001);
    var dark = ss(seg(mp, .04, .34)), reveal = ss(seg(mp, 0, .2)), rise = ss(seg(mp, 0, .92)), gather = ss(seg(mp, 0, .27));
    var tw = M.phoneS ? Math.min(vw * .32, 150) : Math.min(Math.max(vw * .22, 210), 300), th = tw * 16 / 9;
    var pStart = vh * .5 + M.ph * .5 + 24, pty = lerp(pStart, 0, rise), pTop = vh * .5 - M.ph * .5;
    var stackBottom = vh * .42 + th * .5, gap = pTop + pty - stackBottom, endGap = 5, startGap = Math.max(160, vh * .2);
    var collapse = ss(clamp((startGap - gap) / Math.max(1, startGap - endGap)));
    var fit = ss(clamp((endGap - gap) / Math.max(1, stackBottom + endGap - pTop)));
    var res = ss(seg(fit, .18, .68)), fan = Math.min(vw * .085, 115);
    var offs = M.stacked ? [0, -fan, fan] : [-fan, 0, fan], rots = M.stacked ? [0, -11, 11] : [-11, 0, 11];
    var rad = M.phoneS ? 34 : 38;
    reels.forEach(function (el, i) {
      var s = M.src[i];
      var w = lerp(s.w, tw, gather), h = lerp(s.h, th, gather);
      var x = lerp(s.x, vw / 2 + offs[i] * (1 - collapse) - w / 2, gather), y = lerp(s.y, vh * .42 - h / 2, gather);
      var rot = rots[i] * (M.stacked ? 1 : gather) * (1 - collapse), sc = 1, op = 1;
      if (i === 0) {
        w = lerp(w, M.pcw, fit); h = lerp(h, M.pch, fit);
        x = lerp(x, vw / 2 - w / 2, fit); y = lerp(y, vh / 2 - h / 2, fit);
        el.style.borderRadius = lerp(24, rad, fit) + "px";
        el.style.borderColor = "rgba(255,255,255," + lerp(.9, 0, fit) + ")";
        el.style.boxShadow = "0 " + lerp(30, 0, fit) + "px " + lerp(70, 0, fit) + "px rgba(40,55,95," + lerp(.18, 0, fit) + ")";
      } else { sc = lerp(1, .68, collapse); op = 1 - collapse; }
      el.style.width = w + "px"; el.style.height = h + "px";
      el.style.opacity = op;
      el.style.transform = "translate3d(" + x + "px," + y + "px,0) rotate(" + rot + "deg) scale(" + sc + ")";
      setOff(el, op < .02);
    });
    phone.style.visibility = reveal > 0 ? "visible" : "hidden";
    phone.style.opacity = reveal;
    phone.style.transform = "translate(-50%,-50%) translateY(" + pty + "px) scale(" + lerp(.9, 1, reveal) + ")";
    back.style.opacity = dark;
    glow.style.opacity = lerp(.2, .36, dark);
    glow.style.transform = "translate(-50%,-50%) scale(" + lerp(.82, 1.04, dark) + ")";
    result.style.opacity = res;
    result.style.setProperty("--shift", lerp(34, 0, res) + "px");
    if (res >= .5) countUp();
  }

  var tl = proc.querySelector(".dgr-tl"), fill = proc.querySelector(".dgr-tl__fill"), line = proc.querySelector(".dgr-tl__line");
  var rows = Array.prototype.slice.call(proc.querySelectorAll(".dgr-row"));
  var phones = rows.map(function (r) { return r.querySelector(".dgr-pphone"); });
  var track = [];
  function docTop(el) { var t = 0; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; }
  function measureTrack() {
    rows.forEach(function (r) { var s = r.querySelector(".dgr-step"); s.style.setProperty("--ty", "0px"); s.querySelector(".dgr-num").style.setProperty("--ny", "0px"); });
    track = [];
    if (window.innerWidth <= 768 || reduce) return;
    rows.forEach(function (r, i) {
      var step = r.querySelector(".dgr-step"), n = step.querySelector(".dgr-num"), copy = step.querySelector(".dgr-step__copy"), ps = copy.querySelectorAll("p"), lastP = ps[ps.length - 1];
      var next = rows[i + 1], stop = next ? docTop(next.querySelector(".dgr-pphone")) : docTop(line) + line.offsetHeight;
      var nTop = docTop(n), nC = nTop + n.offsetHeight / 2, lh = parseFloat(getComputedStyle(lastP).lineHeight) || 24;
      track.push({ step: step, n: n, nC: nC, nMax: Math.max(0, docTop(lastP) + lastP.offsetHeight - lh / 2 - nC), max: Math.max(0, stop - 36 - Math.max(docTop(copy) + copy.offsetHeight, nTop + n.offsetHeight)) });
    });
  }
  function renderProc() {
    if (window.innerWidth <= 768) return;
    var r = tl.getBoundingClientRect(), vh = window.innerHeight;
    if (r.bottom < -vh || r.top > vh * 2) return;
    var p = reduce ? 1 : clamp((vh * .65 - r.top) / Math.max(1, r.height - vh * .27));
    fill.style.transform = "scaleY(" + p + ")";
    if (reduce) return;
    var head = fill.getBoundingClientRect().bottom + window.scrollY;
    track.forEach(function (t) {
      var tv = Math.max(0, Math.min(t.max, head - t.nC)), nv = Math.max(0, Math.min(t.nMax, head - t.nC - tv));
      t.step.style.setProperty("--ty", tv.toFixed(1) + "px");
      t.n.style.setProperty("--ny", nv.toFixed(1) + "px");
    });
    phones.forEach(function (ph, i) {
      var rr = rows[i].getBoundingClientRect(), k = clamp((vh - rr.top) / (vh + rr.height)), a = i % 2 ? 75 : 50, z = i % 2 ? -20 : -35;
      ph.style.setProperty("--py", lerp(a, z, k).toFixed(1) + "px");
    });
  }

  var rvs = Array.prototype.slice.call(root.querySelectorAll(".dgr-rv"));
  var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("is-in", e.isIntersecting); }); }, { threshold: .12, rootMargin: "0px 0px -12% 0px" });
  rvs.forEach(function (el) { rio.observe(el); });

  var cta = root.querySelector(".dgr-cta");
  if (cta && !reduce && window.innerWidth > 768) {
    cta.classList.add("is-wait");
    var rt = 0, cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !rt) rt = setTimeout(function () { cta.classList.add("is-shown"); cio.disconnect(); }, 2000);
        else if (!e.isIntersecting && rt) { clearTimeout(rt); rt = 0; }
      });
    }, { threshold: .45, rootMargin: "0px 0px -8% 0px" });
    cio.observe(cta);
  }

  root.querySelectorAll(".dgr-card").forEach(function (card) {
    var tog = card.querySelector(".dgr-card__tog"), front = card.querySelector(".dgr-card__front"), backF = card.querySelector(".dgr-card__back");
    var pinned = false, hover = false;
    function show() {
      var b = pinned || hover;
      card.classList.toggle("is-back", b);
      tog.setAttribute("aria-pressed", String(pinned));
      front.setAttribute("aria-hidden", String(b));
      backF.setAttribute("aria-hidden", String(!b));
    }
    tog.addEventListener("click", function () {
      if (hover && !pinned) pinned = true; else pinned = !pinned;
      if (!pinned) hover = false;
      root.querySelectorAll(".dgr-card").forEach(function (c) { if (c !== card && c.dgrReset) c.dgrReset(); });
      show();
    });
    tog.addEventListener("keydown", function (e) { if (e.key === "Escape") { pinned = false; hover = false; show(); } });
    card.addEventListener("pointerenter", function (e) { if (fine.matches && e.pointerType !== "touch") { hover = true; show(); } });
    card.addEventListener("pointerleave", function (e) { if (fine.matches && e.pointerType !== "touch") { hover = false; show(); } });
    card.dgrReset = function () { pinned = false; hover = false; show(); };
  });

  var raf = 0;
  function frame() { raf = 0; renderMerge(); renderProc(); }
  function req() { if (!raf) raf = requestAnimationFrame(frame); }
  window.addEventListener("scroll", req, { passive: true });
  window.addEventListener("resize", function () {
    var w = window.innerWidth;
    if (w !== lastW) { lastW = w; measure(); measureTrack(); }
    else if (M) { M.vh = stage.clientHeight; }
    req();
  });
  function boot() { lastW = window.innerWidth; measure(); measureTrack(); merge.classList.add("is-ready"); frame(); }
  boot();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); measureTrack(); req(); });
  window.addEventListener("load", function () { measure(); measureTrack(); req(); });

})();

