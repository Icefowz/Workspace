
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
/* ========== DigiGlow Contact page ========== */
(function () {
  "use strict";
  var root = document.querySelector(".dgc"); if (!root) return;

  /* reveal on scroll */
  var rv = root.querySelectorAll("[data-dgc-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("is-in"); });

  /* open / closed status (Athens time, Mon to Fri 09:30 to 17:30) */
  var st = root.querySelector("[data-dgc-status]");
  if (st) {
    var t = st.querySelector("[data-dgc-status-t]");
    var upd = function () {
      var p = {}; try { new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Athens", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); } catch (e) { return; }
      var mins = (+p.hour % 24) * 60 + +p.minute, wk = ["Mon", "Tue", "Wed", "Thu", "Fri"].indexOf(p.weekday) > -1, open = wk && mins >= 570 && mins < 1050;
      st.classList.toggle("is-open", open);
      t.textContent = open ? "Είμαστε στο γραφείο τώρα" : "Εκτός ωραρίου, θα σας απαντήσουμε την επόμενη εργάσιμη";
    };
    upd(); setInterval(upd, 60000);
  }

  /* project brief: one form */
  var form = root.querySelector("[data-dgc-form]"); if (!form) return;
  var err = form.querySelector("[data-dgc-err]"), done = form.querySelector("[data-dgc-done]");

  var tiltOk = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1034px) and (prefers-reduced-motion: no-preference)");
  form.addEventListener("pointermove", function (e) {
    var r = form.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    form.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); form.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    if (!tiltOk.matches) return;
    form.classList.add("is-tilt");
    form.style.setProperty("--ry", ((x - 0.5) * 6).toFixed(2) + "deg"); form.style.setProperty("--rx", ((0.5 - y) * 3).toFixed(2) + "deg");
  });
  form.addEventListener("pointerleave", function () { form.style.setProperty("--rx", "0deg"); form.style.setProperty("--ry", "0deg"); });
  form.addEventListener("focusin", function (e) { if (/^(text|email|tel)$/.test(e.target.type) || e.target.tagName === "TEXTAREA") form.classList.add("is-typing"); });
  form.addEventListener("focusout", function () { form.classList.remove("is-typing"); });

  form.addEventListener("change", function (e) { if (e.target.type === "checkbox") err.textContent = ""; });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.querySelector('[name="name"]'), email = form.querySelector('[name="email"]'), phone = form.querySelector('[name="phone"]'), consent = form.querySelector('[name="consent"]');
    [name, email, phone].forEach(function (f) { f.closest(".dgc-f").classList.remove("is-bad"); });
    if (!name.value.trim()) { name.closest(".dgc-f").classList.add("is-bad"); err.textContent = "Συμπληρώστε το ονοματεπώνυμό σας"; name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { email.closest(".dgc-f").classList.add("is-bad"); err.textContent = "Συμπληρώστε ένα σωστό email"; email.focus(); return; }
    if (phone.value.replace(/\D/g, "").length < 10) { phone.closest(".dgc-f").classList.add("is-bad"); err.textContent = "Συμπληρώστε ένα σωστό τηλέφωνο"; phone.focus(); return; }
    if (!consent.checked) { err.textContent = "Χρειαζόμαστε τη συγκατάθεσή σας για να σας απαντήσουμε"; return; }
    if (form.querySelector('[name="website"]').value) return; /* honeypot: bots fill it */
    var finish = function () { form.classList.remove("is-sending"); form.classList.add("is-done"); done.hidden = false; };
    var url = form.getAttribute("data-endpoint");
    if (!url) { /* design preview: no backend yet */ form.classList.add("is-sending"); setTimeout(finish, 700); return; }
    form.classList.add("is-sending");
    fetch(url, { method: "POST", body: new FormData(form) }).then(function (r) { if (!r.ok) throw 0; finish(); }).catch(function () { form.classList.remove("is-sending"); err.textContent = "Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας στο +30 231 607 0788"; });
  });
  form.querySelector("[data-dgc-again]").addEventListener("click", function () { form.reset(); form.classList.remove("is-done"); done.hidden = true; err.textContent = ""; });
  /* ?service= from the "Ζητήστε προσφορά" links of the service pages (keys = contactService in services-src/content.js):
     sent with the form as a hidden "service" field, so you know which page the visitor came from */
  var svc = {
    web: "Web Development", support: "Τεχνική Υποστήριξη & Συντήρηση", social: "Digital Marketing", ads: "Google/Meta Ads", dm: "Digital Marketing",
    branding: "Branding & Design", reels: "Film Production", events: "Event Management", offline: "Offline Advertising", pr: "PR & Communication", strategy: "Business & Marketing Strategy"
  }[new URLSearchParams(window.location.search).get("service")];
  if (svc) { var hid = document.createElement("input"); hid.type = "hidden"; hid.name = "service"; hid.value = svc; form.appendChild(hid); }
  if (!/(^|\.)digiglowmedia\.gr$/.test(location.hostname)) document.querySelectorAll("[data-dgc-file]").forEach(function (a) { a.href = a.getAttribute("data-dgc-file"); });
})();

