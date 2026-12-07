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
    ["services", function () { return vals("services[]").length > 0; }, "Διαλέξτε τουλάχιστον μία υπηρεσία"]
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
  /* ?service= from the service pages ticks the matching service (keys = contactService in services-src/content.js) */
  var W = "Web Development", DM = "Digital Marketing";
  var pre = { web: W, eshop: W, support: W, hosting: W, social: DM, ads: DM, dm: DM, branding: "Branding & Design", reels: "Film Production", events: "Event Management", offline: "Offline Advertising", pr: "PR & Communication", strategy: "Business & Marketing Strategy" }[new URLSearchParams(window.location.search).get("service")];
  function pick(v) { form.querySelectorAll('input[name="services[]"]').forEach(function (c) { if (c.value === v && !c.checked) { c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); } }); }
  if (pre) pick(pre);

  /* section 2: "Θέλω αυτό" on a service card ticks it in the form and scrolls back up to it */
  var cards = root.querySelectorAll("[data-dgc-pick]");
  function syncCards() { cards.forEach(function (b) { var c = form.querySelector('input[name="services[]"][value="' + b.getAttribute("data-dgc-pick") + '"]'); b.closest(".dgc-card").classList.toggle("is-picked", !!(c && c.checked)); b.textContent = c && c.checked ? "Επιλέχθηκε" : "Θέλω αυτό"; }); }
  cards.forEach(function (b) {
    b.addEventListener("click", function () {
      if (form.classList.contains("is-done")) form.querySelector("[data-dgc-again]").click();
      pick(b.getAttribute("data-dgc-pick"));
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      form.classList.remove("is-flash"); void form.offsetWidth; form.classList.add("is-flash");
    });
  });
  /* "Τι κάνουμε" pills: a click selects the pill and moves it to the front, after the ones already selected (1st click = 1st place, 2nd = next to it ...);
     a second click unselects it and it slides back to its own place. Selected pills tick their service in the form and are sent as "needs" */
  var ul = root.querySelector(".dgc-tags");
  if (ul) {
    var lis = [].slice.call(ul.children), chosen = [], byPill = {};
    var still = window.matchMedia("(prefers-reduced-motion: reduce)");
    lis.forEach(function (li, i) { li.dataset.i = i; li.firstElementChild.setAttribute("aria-pressed", "false"); });
    var needs = document.createElement("input"); needs.type = "hidden"; needs.name = "needs"; form.appendChild(needs);
    var reorder = function (lead) {
      var first = lis.map(function (li) { return li.getBoundingClientRect(); });
      var rest = lis.filter(function (li) { return chosen.indexOf(li) < 0; }).sort(function (a, b) { return a.dataset.i - b.dataset.i; });
      chosen.concat(rest).forEach(function (li) { ul.appendChild(li); });
      needs.value = chosen.map(function (li) { return li.textContent.trim(); }).join(", ");
      if (still.matches) return;
      var moved = [];
      lis.forEach(function (li, k) {
        var l = li.getBoundingClientRect(), dx = first[k].left - l.left, dy = first[k].top - l.top;
        if (!dx && !dy) return;
        li.style.transition = "none"; li.style.transform = "translate(" + dx + "px," + dy + "px)"; moved.push(li);
      });
      if (!moved.length) return;
      ul.classList.add("is-moving"); lead.classList.add("is-lead");
      void ul.offsetWidth;
      moved.forEach(function (li) { li.style.transition = "transform " + (li === lead ? ".6s" : ".5s") + " cubic-bezier(.2, .8, .2, 1)"; li.style.transform = ""; });
      clearTimeout(reorder.t);
      reorder.t = setTimeout(function () { ul.classList.remove("is-moving"); lis.forEach(function (li) { li.style.transition = ""; li.classList.remove("is-lead"); }); }, 650);
    };
    lis.forEach(function (li) {
      var t = li.firstElementChild, svc = t.getAttribute("data-dgc-tag");
      t.addEventListener("click", function () {
        if (form.classList.contains("is-done")) form.querySelector("[data-dgc-again]").click();
        var on = chosen.indexOf(li) < 0;
        if (on) chosen.push(li); else chosen.splice(chosen.indexOf(li), 1);
        t.setAttribute("aria-pressed", String(on));
        var box = form.querySelector('input[name="services[]"][value="' + svc + '"]');
        if (on) { if (box && !box.checked) { byPill[svc] = true; pick(svc); } }
        else if (byPill[svc] && !chosen.some(function (x) { return x.firstElementChild.getAttribute("data-dgc-tag") === svc; })) { delete byPill[svc]; if (box) { box.checked = false; box.dispatchEvent(new Event("change", { bubbles: true })); } }
        reorder(li);
        if (on) { form.classList.remove("is-flash"); void form.offsetWidth; form.classList.add("is-flash"); }
      });
    });
    form.addEventListener("reset", function () { chosen = []; byPill = {}; lis.forEach(function (li) { li.firstElementChild.setAttribute("aria-pressed", "false"); }); setTimeout(function () { reorder(lis[0]); }, 0); });
  }
  form.addEventListener("change", syncCards);
  form.addEventListener("reset", function () { setTimeout(syncCards, 0); });
  syncCards();
  if (!/(^|\.)digiglowmedia\.gr$/.test(location.hostname)) document.querySelectorAll("[data-dgc-file]").forEach(function (a) { a.href = a.getAttribute("data-dgc-file"); });
})();
