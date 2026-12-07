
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
