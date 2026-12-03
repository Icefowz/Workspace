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

  form.addEventListener("click", function (e) {
    var r = e.target; if (r.type !== "radio") return;
    if (r.dataset.on) { r.checked = false; delete r.dataset.on; return; }
    form.querySelectorAll('[name="' + r.name + '"]').forEach(function (o) { delete o.dataset.on; });
    r.dataset.on = "1";
  });
  form.addEventListener("reset", function () { form.querySelectorAll("[data-on]").forEach(function (o) { delete o.dataset.on; }); });
  function vals(name) { return [].slice.call(form.querySelectorAll('[name="' + name + '"]:checked')).map(function (i) { return i.value; }); }
  var CHECKS = [
    ["services", function () { return vals("services[]").length > 0; }, "Διαλέξτε τουλάχιστον μία υπηρεσία"],
    ["timeline", function () { return vals("timeline").length > 0; }, "Διαλέξτε πότε θέλετε να ξεκινήσουμε"]
  ];
  form.addEventListener("change", function (e) { if (e.target.type === "radio" || e.target.type === "checkbox") { err.textContent = ""; var s = e.target.closest(".dgc-sec"); if (s) s.classList.remove("is-bad"); } });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    form.querySelectorAll(".dgc-sec.is-bad").forEach(function (s) { s.classList.remove("is-bad"); });
    for (var k = 0; k < CHECKS.length; k++) {
      if (!CHECKS[k][1]()) {
        var sec = form.querySelector('[data-q="' + CHECKS[k][0] + '"]');
        sec.classList.add("is-bad"); err.textContent = CHECKS[k][2];
        sec.scrollIntoView({ behavior: "smooth", block: "center" });
        var first = sec.querySelector("input"); if (first) first.focus({ preventScroll: true });
        return;
      }
    }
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
  var pre = { reels: "Reels & Video", web: "Website", eshop: "E-shop", branding: "Branding", social: "Social Media", ads: "Καμπάνιες", support: "Support", hosting: "Hosting" }[new URLSearchParams(window.location.search).get("service")];
  if (pre) form.querySelectorAll('input[name="services[]"]').forEach(function (c) { if (c.value === pre) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } });
  if (!/(^|\.)digiglowmedia\.gr$/.test(location.hostname)) document.querySelectorAll("[data-dgc-file]").forEach(function (a) { a.href = a.getAttribute("data-dgc-file"); });
})();
