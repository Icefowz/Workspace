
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
