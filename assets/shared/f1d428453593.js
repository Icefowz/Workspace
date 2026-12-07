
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
  var root = document.querySelector(".dgw");
  if (root && window.matchMedia("(prefers-reduced-motion: reduce)").matches) root.querySelectorAll("video").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
  if (!root || !("IntersectionObserver" in window)) return;
  var cards = [].slice.call(root.querySelectorAll(".dgw-c"));
  root.classList.add("js");
  var io = new IntersectionObserver(function (en) {
    var k = 0;
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--dl", (k++ * .12) + "s");
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  cards.forEach(function (c) { io.observe(c); });

  var pills = [].slice.call(root.querySelectorAll(".dgw-f")), count = root.querySelector("[data-dgw-count]");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, run = 0;
  var SLOTS = ["dgw-c--a", "dgw-c--b", "dgw-c--c", "dgw-c--d", "dgw-c--e"];
  cards.forEach(function (c) { c.dataset.slot = SLOTS.filter(function (s) { return c.classList.contains(s); })[0] || ""; });
  function setSlot(c, s) { SLOTS.forEach(function (x) { c.classList.toggle(x, x === s); }); }
  function layout(list, all) {
    list.forEach(function (c, i) {
      if (all) return setSlot(c, c.dataset.slot);
      var row = Math.floor(i / 2), solo = i === list.length - 1 && i % 2 === 0;
      setSlot(c, solo ? "dgw-c--e" : row % 2 === 0 ? (i % 2 ? "dgw-c--b" : "dgw-c--a") : (i % 2 ? "dgw-c--d" : "dgw-c--c"));
    });
  }
  function media(c, on) { c.querySelectorAll("video").forEach(function (v) { if (on && !still) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!on) v.pause(); }); }
  var STEP = 7, shown = STEP, cur = "all", more = root.querySelector("[data-dgw-more]"), moreWrap = root.querySelector("[data-dgw-more-wrap]");
  function pick(f, keep) {
    var my = ++run;
    if (!keep) shown = STEP;
    cur = f;
    pills.forEach(function (p) { var on = p.dataset.f === f; p.classList.toggle("is-on", on); p.setAttribute("aria-pressed", String(on)); });
    var all = cards.filter(function (c) { return f === "all" || (" " + c.dataset.c + " ").indexOf(" " + f + " ") > -1; });
    var match = all.slice(0, shown);
    if (moreWrap) moreWrap.hidden = all.length <= shown;
    var leave = cards.filter(function (c) { return !c.hidden && match.indexOf(c) < 0; });
    var enter = match.filter(function (c) { return c.hidden; });
    var stay = match.filter(function (c) { return !c.hidden; });
    count.textContent = all.length + (all.length === 1 ? " project" : " projects");
    cards.forEach(function (c) { if (c.getAnimations) c.getAnimations().forEach(function (a) { a.cancel(); }); });
    var swap = function () {
      if (my !== run) return;
      var first = new Map(); stay.forEach(function (c) { first.set(c, c.getBoundingClientRect()); });
      leave.forEach(function (c) { c.hidden = true; media(c, false); });
      enter.forEach(function (c) { c.hidden = false; c.classList.add("in"); media(c, true); });
      match.forEach(function (c) { c.classList.add("in"); c.style.setProperty("--dl", "0s"); });
      layout(match, f === "all");
      if (still || !match[0] || !match[0].animate) return;
      stay.forEach(function (c) {
        var a = first.get(c), b = c.getBoundingClientRect(); if (!b.width) return;
        var dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
        c.animate([{ transformOrigin: "0 0", transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" }, { transformOrigin: "0 0", transform: "none" }], { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
      enter.forEach(function (c, i) { c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 480, delay: 120 + i * 50, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); });
    };
    if (still || !leave.length || !leave[0].animate) return swap();
    leave.forEach(function (c) { c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.94)" }], { duration: 220, easing: "ease-in", fill: "forwards" }); });
    setTimeout(swap, 230);
  }
  pills.forEach(function (p) { p.addEventListener("click", function () { if (!p.classList.contains("is-on")) pick(p.dataset.f); }); });
  if (more) more.addEventListener("click", function () { shown += STEP; pick(cur, true); });
  cards.forEach(function (c, i) { if (i >= STEP) { c.hidden = true; media(c, false); } });
  if (moreWrap) moreWrap.hidden = cards.length <= STEP;
  var want = new URLSearchParams(window.location.search).get("f");
  if (want && want !== "all" && pills.some(function (p) { return p.dataset.f === want; })) { var keep = still; still = true; pick(want); still = keep; }
})();

