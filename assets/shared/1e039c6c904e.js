
(function () {
  var root = document.querySelector(".dgp"); if (!root) return;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rv = root.querySelectorAll("[data-dgp-reveal]");
  if (!calm && "IntersectionObserver" in window) {
    root.classList.add("js-rv");
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }
  var btns = [].slice.call(root.querySelectorAll("[data-key]"));
  function show(key) {
    btns.forEach(function (b) {
      var on = b.dataset.key === key, p = document.getElementById("dgp-" + b.dataset.key);
      b.setAttribute("aria-pressed", String(on)); p.hidden = !on;
      if (on) { p.classList.remove("is-in"); void p.offsetWidth; p.classList.add("is-in"); }
    });
  }
  /* the work tabs as a slider: the next sample every 5 s, with a bar filling inside the active tab.
     It runs all the time while a sample is on screen (phones and long pages too); a click on a tab
     shows that sample and the timer starts again from it. It does not run at all with "reduce motion". The samples keep the height of the tallest one so the gallery below never jumps. */
  var STEP = 5000;
  var keys = btns.map(function (b) { return b.dataset.key; }), sw = root.querySelector(".dgp-switch");
  var panels = keys.map(function (k) { return document.getElementById("dgp-" + k); }).filter(Boolean);
  var timer = null, hold = false, stopped = calm, visible = {};
  function current() { var on = btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0]; return on ? on.dataset.key : keys[0]; }
  function seen() { return panels.some(function (p) { return !p.hidden && visible[p.id]; }) || !!visible.all; }
  function run() {
    clearTimeout(timer); timer = null;
    var go = keys.length > 1 && !stopped && !hold && !document.hidden && seen();
    if (sw) { sw.classList.remove("is-timing"); void sw.offsetWidth; sw.classList.toggle("is-timing", go); }
    if (go) timer = setTimeout(function () { swap(keys[(keys.indexOf(current()) + 1) % keys.length]); run(); }, STEP);
  }
  /* the next sample takes the place of the one on screen, so it counts as on screen too */
  function swap(key) { visible["dgp-" + key] = visible["dgp-" + current()]; show(key); }
  function pick(key) { swap(key); run(); }
  btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.key); }); });
  root.querySelectorAll("[data-show]").forEach(function (a) { a.addEventListener("click", function () { pick(a.dataset.show); }); });
  /* same height for every sample: measure each one while it is shown for a moment */
  function level() {
    if (panels.length < 2) return;
    var tallest = 0;
    panels.forEach(function (p) { p.style.minHeight = ""; });
    panels.forEach(function (p) { var h = p.hidden; p.hidden = false; tallest = Math.max(tallest, p.offsetHeight); p.hidden = h; });
    panels.forEach(function (p) { p.style.minHeight = tallest + "px"; });
  }
  if (panels.length > 1) {
    level();
    var lt; window.addEventListener("resize", function () { clearTimeout(lt); lt = setTimeout(level, 200); });
    window.addEventListener("load", level);
    root.querySelectorAll(".dgp-sample img").forEach(function (i) { if (!i.complete) i.addEventListener("load", level, { once: true }); });
    document.addEventListener("visibilitychange", run);
    if ("IntersectionObserver" in window) {
      /* restart only when the slider comes on or goes off screen, not when one sample swaps for the next */
      var was = false;
      var vo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.target.hidden) visible[e.target.id] = e.isIntersecting; }); var now = seen(); if (now !== was) { was = now; run(); } }, { threshold: 0.35 });
      panels.forEach(function (p) { vo.observe(p); });
    } else { visible.all = true; run(); }
  }
  /* sample videos: download and play only while their sample is the one shown and it is on screen; pause when the
     tab changes or the visitor scrolls away (a hidden sample counts as off screen, so tab changes need no extra code) */
  var sv = root.querySelectorAll("video[data-dgp-play]");
  if (sv.length) {
    if (!("IntersectionObserver" in window)) sv.forEach(function (v) { v.autoplay = true; });
    else {
      var so = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else if (!v.paused) v.pause(); });
      }, { threshold: 0.3 });
      sv.forEach(function (v) { so.observe(v); });
    }
  }
  /* gallery: a masonry of 3 columns (2 under 1034px) that shows 6 items, and 6 more on every "Δείτε περισσότερα";
     each item goes into the column that is shortest at that moment (worked out from its width and height in the
     figure's aspect-ratio), so the columns stay even and the items already shown never move; the button goes away
     after the last one. A video plays only while it is on screen and pauses when it leaves, so they never all play together */
  root.querySelectorAll(".dgp-gallery").forEach(function (gal) {
    var grid = gal.querySelector(".dgp-gallery__grid"), more = gal.querySelector("[data-dgp-more]");
    var figs = [].slice.call(grid.children), shown = more ? 6 : figs.length, cols = [], hs = [], n = 0;
    var narrow = window.matchMedia ? matchMedia("(max-width: 1033px)") : null;
    function tall(f) { var m = /([\d.]+)\s*\/\s*([\d.]+)/.exec(f.style.aspectRatio || ""); return m ? m[2] / m[1] : 1; }
    function place(from, to) {
      for (var i = from; i < to && i < figs.length; i++) {
        var k = 0; for (var c = 1; c < n; c++) if (hs[c] < hs[k] - 0.01) k = c;
        var v = figs[i].querySelector("video[data-poster]"); /* the poster of a video in a closed batch loads only now */
        if (v) { v.poster = v.getAttribute("data-poster"); v.removeAttribute("data-poster"); }
        figs[i].hidden = false; cols[k].appendChild(figs[i]); hs[k] += tall(figs[i]) + 0.04; /* 0.04 ≈ the gap under a figure */
      }
    }
    function layout() {
      var want = narrow && narrow.matches ? 2 : 3;
      if (want === n) return;
      figs.forEach(function (f) { grid.appendChild(f); f.hidden = true; });
      cols.forEach(function (c) { c.remove(); });
      cols = []; hs = []; n = want;
      for (var c = 0; c < n; c++) { var d = document.createElement("div"); d.className = "dgp-gallery__col"; grid.appendChild(d); cols.push(d); hs.push(0); }
      grid.classList.add("is-mas");
      place(0, shown);
    }
    layout();
    if (narrow) { if (narrow.addEventListener) narrow.addEventListener("change", layout); else if (narrow.addListener) narrow.addListener(layout); }
    if (more) more.addEventListener("click", function () {
      place(shown, shown + 6); shown = Math.min(shown + 6, figs.length);
      if (shown >= figs.length) more.parentNode.remove();
    });
    var vids = gal.querySelectorAll("video");
    if (!("IntersectionObserver" in window)) { vids.forEach(function (v) { v.autoplay = true; }); return; }
    var vo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else if (!v.paused) v.pause(); });
    }, { threshold: 0.4 });
    vids.forEach(function (v) { vo.observe(v); });
  });
  /* gallery 3D tilt: the picture under the cursor tilts toward it (up to 7 degrees) and a soft glare follows the cursor;
     mouse devices only, nothing with "reduce motion"; the look is in the gallery CSS (--rx, --ry, --gx, --gy, .is-tilt) */
  if (!calm && window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    root.querySelectorAll(".dgp-gallery__grid figure").forEach(function (fig) {
      var raf = 0, ev = null;
      function apply() {
        raf = 0; if (!ev) return;
        var r = fig.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        fig.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
        fig.style.setProperty("--rx", ((0.5 - y) * 14).toFixed(2) + "deg");
        fig.style.setProperty("--gx", (x * 100).toFixed(1) + "%");
        fig.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      }
      fig.addEventListener("pointerenter", function () { fig.classList.add("is-tilt"); fig.style.setProperty("--ts", "1.03"); });
      fig.addEventListener("pointermove", function (e) { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
      fig.addEventListener("pointerleave", function () { ev = null; fig.classList.remove("is-tilt"); ["--rx", "--ry", "--ts"].forEach(function (k) { fig.style.removeProperty(k); }); });
    });
  }
  var f = document.getElementById("dgpForm"), err = document.getElementById("dgpErr");
  if (!f) return; /* project pages use the service pages request form (dgpf.js) instead */
  f.querySelectorAll("[data-req] input, [data-req] textarea").forEach(function (i) { i.addEventListener("input", function () { i.parentNode.classList.remove("is-bad"); err.textContent = ""; }); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var miss = 0;
    f.querySelectorAll("[data-req]").forEach(function (l) {
      var i = l.querySelector("input, textarea"), v = i.value.trim(), bad = !v || (l.hasAttribute("data-mail") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));
      l.classList.toggle("is-bad", bad); if (bad) miss++;
    });
    err.textContent = miss ? "Συμπληρώστε τα υποχρεωτικά πεδία" : "Προεπισκόπηση μόνο · το αίτημα δεν στάλθηκε";
  });
})();
