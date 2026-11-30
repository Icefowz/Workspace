(function () {
  var root = document.querySelector(".dgs"); if (!root) return;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) root.querySelectorAll("video").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });

  root.querySelectorAll("[data-dgs-form]").forEach(function (form) {
    var err = form.querySelector(".dgs-form__err"), done = form.querySelector(".dgs-form__done");
    var field = function (n) { return form.querySelector('[name="' + n + '"]'); };
    var bad = function (el, msg) { el.closest(".dgs-fld").classList.add("is-bad"); err.textContent = msg; el.focus(); };
    form.addEventListener("input", function (e) { var f = e.target.closest(".dgs-fld"); if (f) f.classList.remove("is-bad"); err.textContent = ""; });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.querySelectorAll(".dgs-fld.is-bad").forEach(function (f) { f.classList.remove("is-bad"); });
      var name = field("name"), phone = field("phone"), email = field("email"), consent = field("consent");
      if (!name.value.trim()) return bad(name, "Συμπληρώστε το ονοματεπώνυμό σας");
      if (phone.value.replace(/\D/g, "").length < 10) return bad(phone, "Συμπληρώστε ένα σωστό τηλέφωνο");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return bad(email, "Συμπληρώστε ένα σωστό email");
      if (!consent.checked) { err.textContent = "Χρειαζόμαστε τη συγκατάθεσή σας για να σας απαντήσουμε"; return; }
      if (field("website").value) return;
      var finish = function () { form.classList.remove("is-sending"); form.classList.add("is-done"); done.hidden = false; };
      var url = form.getAttribute("data-endpoint");
      form.classList.add("is-sending");
      if (!url) { setTimeout(finish, 700); return; }
      fetch(url, { method: "POST", body: new FormData(form) }).then(function (r) { if (!r.ok) throw 0; finish(); }).catch(function () { form.classList.remove("is-sending"); err.textContent = "Κάτι πήγε στραβά, δοκιμάστε ξανά ή καλέστε μας στο +30 231 607 0788"; });
    });
  });

  /* pinned story: the step follows the scroll position inside the section */
  var wide = window.matchMedia("(min-width: 1034px) and (prefers-reduced-motion: no-preference)");
  root.querySelectorAll("[data-dgs-story]").forEach(function (sec) {
    var n = sec.querySelectorAll(".dgs-story__txt").length, fill = sec.querySelector("[data-dgs-story-fill]"), cur = -1, raf = 0;
    var set = function (i) {
      if (i === cur) return; cur = i;
      sec.querySelectorAll(".dgs-story__stage [data-i], .dgs-story__txt, .dgs-story__dot").forEach(function (el) { el.classList.toggle("is-on", +el.getAttribute("data-i") === i); });
      var t = sec.querySelector('.dgs-story__txt[data-i="' + i + '"]'); sec.setAttribute("data-side", t ? t.getAttribute("data-side") : "left");
      sec.querySelectorAll(".dgs-story__stage video").forEach(function (v) { var on = v.closest(".is-on"); if (on && !still) { v.play().catch(function () {}); } else v.pause(); });
    };
    var upd = function () {
      raf = 0; if (!wide.matches) return;
      var r = sec.getBoundingClientRect(), span = sec.offsetHeight - window.innerHeight, p = Math.min(1, Math.max(0, -r.top / (span || 1)));
      if (fill) fill.style.width = (p * 100).toFixed(2) + "%";
      set(Math.min(n - 1, Math.floor(p * n * 0.999)));
    };
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd);
    sec.querySelectorAll(".dgs-story__dot").forEach(function (d) {
      d.addEventListener("click", function () { var i = +d.getAttribute("data-i"), span = sec.offsetHeight - window.innerHeight; window.scrollTo({ top: sec.getBoundingClientRect().top + window.scrollY + span * (i + 0.5) / n, behavior: still ? "auto" : "smooth" }); });
    });
    sec.setAttribute("data-side", "left"); upd();
  });

  /* category offers in tabs */
  root.querySelectorAll("[data-dgs-tabs]").forEach(function (box) {
    var btns = box.querySelectorAll(".dgs-tabs__btn"), panels = box.querySelectorAll(".dgs-tabs__panel");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var i = b.getAttribute("data-i");
        btns.forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-expanded", on); });
        panels.forEach(function (p) { var on = p.getAttribute("data-i") === i; p.classList.toggle("is-on", on); p.hidden = !on; });
      });
    });
  });

  /* process line fills while the section scrolls through the screen */
  root.querySelectorAll("[data-dgs-tl]").forEach(function (tl) {
    var steps = tl.querySelectorAll(".dgs-tl__step"), n = steps.length, raf = 0;
    var upd = function () {
      raf = 0; var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      var p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (r.height + vh * 0.3)));
      tl.style.setProperty("--p", p.toFixed(3));
      steps.forEach(function (s, i) { s.classList.toggle("is-on", p >= (n > 1 ? i / (n - 1) : 0) - 0.02); });
    };
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", upd); upd();
  });

  /* projects carousel: arrows and drag */
  root.querySelectorAll("[data-dgs-carousel]").forEach(function (car) {
    var track = car.querySelector(".dgs-carousel__track"), sec = car.closest("section");
    var step = function () { var c = track.querySelector(".dgs-proj"); return c ? c.getBoundingClientRect().width + 22 : 300; };
    sec.querySelectorAll(".dgs-arrow").forEach(function (a) { a.addEventListener("click", function () { track.scrollBy({ left: step() * +a.getAttribute("data-dir"), behavior: still ? "auto" : "smooth" }); }); });
    var arrows = sec.querySelectorAll(".dgs-arrow");
    var fit = function () { var none = track.scrollWidth <= track.clientWidth + 2; arrows.forEach(function (a) { a.hidden = none; }); track.classList.toggle("is-static", none); };
    fit(); window.addEventListener("resize", fit); window.addEventListener("load", fit);
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; track.classList.add("is-drag"); } track.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", function () { if (!down) return; down = false; setTimeout(function () { track.classList.remove("is-drag"); }, 0); });
    track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  });

  var items = root.querySelectorAll("[data-dgs-reveal]");
  if (still || !("IntersectionObserver" in window)) return;
  root.classList.add("js");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach(function (el) { io.observe(el); });
})();
