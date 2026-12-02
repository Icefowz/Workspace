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

  /* tools row: slides on its own, pauses on hover, drag or swipe to move it, tiles tilt towards the mouse */
  root.querySelectorAll("[data-dgs-marquee]").forEach(function (row) {
    var track = row.querySelector(".dgs-marquee__track");
    var orig = [].slice.call(track.children).filter(function (li) { return !li.hasAttribute("aria-hidden"); });
    track.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var tile = e.target.closest(".dgs-mtool__tile"); if (!tile) return;
      var r = tile.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      tile.style.setProperty("--ry", (px * 26).toFixed(1) + "deg"); tile.style.setProperty("--rx", (-py * 26).toFixed(1) + "deg");
      tile.style.setProperty("--mx", ((px + 0.5) * 100).toFixed(0) + "%"); tile.style.setProperty("--my", ((py + 0.5) * 100).toFixed(0) + "%");
    });
    track.addEventListener("pointerout", function (e) {
      var tile = e.target.closest(".dgs-mtool__tile"); if (!tile || tile.contains(e.relatedTarget)) return;
      ["--rx", "--ry", "--mx", "--my"].forEach(function (k) { tile.style.removeProperty(k); });
    });
    if (still) return;
    row.classList.add("is-js");
    var setW = 0, x = 0, speed = 0.045, vel = 0, hover = false, drag = false, sx = 0, start = 0, lx = 0, lt = 0, last = 0, on = false, raf = 0, moved = false;
    var measure = function () {
      var first = orig[0], clone = track.children[orig.length];
      setW = clone ? clone.offsetLeft - first.offsetLeft : track.scrollWidth;
      for (var g = 0; g < 6 && setW > 50 && track.scrollWidth < setW + Math.min(row.clientWidth, window.innerWidth) + 40; g++) orig.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); track.appendChild(c); });
    };
    var frame = function (t) {
      raf = 0; var dt = last ? Math.min(50, t - last) : 16; last = t;
      if (!drag) { if (Math.abs(vel) > 0.005) { x += vel * dt; vel *= Math.pow(0.94, dt / 16); } else if (!hover) x -= speed * dt; }
      if (setW) { x = x % setW; if (x > 0) x -= setW; }
      track.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      if (on) raf = requestAnimationFrame(frame);
    };
    var run = function (v) { on = v; last = 0; if (on && !raf) raf = requestAnimationFrame(frame); };
    row.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    row.addEventListener("pointerleave", function () { hover = false; });
    row.addEventListener("pointerdown", function (e) {
      if (e.button || (row.closest(".is-3d") && e.target.closest(".dgs-mtool__tile"))) return; drag = true; moved = false; vel = 0; sx = lx = e.clientX; lt = performance.now(); start = x;
      row.classList.add("is-drag"); if (row.setPointerCapture) row.setPointerCapture(e.pointerId);
    });
    row.addEventListener("pointermove", function (e) {
      if (!drag) return; var now = performance.now();
      if (Math.abs(e.clientX - sx) > 4) moved = true;
      x = start + (e.clientX - sx); vel = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    });
    var end = function () { if (!drag) return; drag = false; row.classList.remove("is-drag"); if (performance.now() - lt > 80) vel = 0; };
    row.addEventListener("pointerup", end); row.addEventListener("pointercancel", end);
    row.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    row.addEventListener("dragstart", function (e) { e.preventDefault(); });
    measure(); window.addEventListener("resize", measure); window.addEventListener("load", measure);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { run(es[0].isIntersecting); }).observe(row); else run(true);

    /* real 3D logos (Three.js), loaded only when the row gets close to the screen */
    var marq = row.parentNode, loaded = false;
    var load = function (src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
    var go3d = function () {
      if (loaded) return; loaded = true; var v = "assets/vendor/three/";
      (window.THREE ? Promise.resolve() : load(v + "three.min.js"))
        .then(function () { return Promise.all([window.THREE.RoomEnvironment ? 0 : load(v + "RoomEnvironment.js"), window.THREE.SVGLoader ? 0 : load(v + "SVGLoader.js"), load("assets/services/tools3d.js")]); })
        .then(function () { return window.dgsTools3D ? window.dgsTools3D(marq) : false; })
        .catch(function () {});
    };
    if ("IntersectionObserver" in window) { var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); go3d(); } }, { rootMargin: "600px 0px" }); near.observe(marq); }
  });

  /* projects carousel: arrows and drag */
  root.querySelectorAll("[data-dgs-carousel]").forEach(function (car) {
    var track = car.querySelector(".dgs-carousel__track"), sec = car.closest("section");
    var step = function () { var c = track.querySelector(".dgs-proj"); return c ? c.getBoundingClientRect().width + 22 : 300; };
    sec.querySelectorAll(".dgs-arrow").forEach(function (a) { a.addEventListener("click", function () { if (car.hasAttribute("data-dgs-focus")) { var cs = track.querySelectorAll(".dgs-proj"), now = [].indexOf.call(cs, track.querySelector(".dgs-proj.is-active")); var j = Math.max(0, Math.min(cs.length - 1, now + +a.getAttribute("data-dir"))); track.scrollTo({ left: cs[j].offsetLeft + cs[j].offsetWidth / 2 - track.clientWidth / 2, behavior: still ? "auto" : "smooth" }); return; } track.scrollBy({ left: step() * +a.getAttribute("data-dir"), behavior: still ? "auto" : "smooth" }); }); });
    var arrows = sec.querySelectorAll(".dgs-arrow");
    var focus = car.hasAttribute("data-dgs-focus"), cards = [].slice.call(track.querySelectorAll(".dgs-proj")), fill = sec.querySelector("[data-dgs-focus-fill]"), active = -1;
    /* focus slider: the card nearest the centre is active (bigger, with its details); its video plays, the others pause */
    var centerOf = function (c) { return c.offsetLeft + c.offsetWidth / 2; };
    var setActive = function () {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, dist = Infinity;
      cards.forEach(function (c, i) { var d = Math.abs(centerOf(c) - mid); if (d < dist) { dist = d; best = i; } });
      if (fill) fill.style.width = (cards.length > 1 ? (best / (cards.length - 1)) * 100 : 100) + "%";
      if (best === active) return; active = best;
      cards.forEach(function (c, i) { c.classList.toggle("is-active", i === best); c.querySelectorAll("video").forEach(function (v) { if (i === best && !still) v.play().catch(function () {}); else v.pause(); }); });
    };
    var go = function (i) { i = Math.max(0, Math.min(cards.length - 1, i)); track.scrollTo({ left: centerOf(cards[i]) - track.clientWidth / 2, behavior: still ? "auto" : "smooth" }); };
    if (focus) {
      var sraf = 0; track.addEventListener("scroll", function () { if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; setActive(); }); }, { passive: true });
      cards.forEach(function (c, i) { c.addEventListener("click", function (e) { if (i !== active) { e.preventDefault(); go(i); } }, true); });
      /* paused videos at the sides show their first frame instead of an empty box */
      track.querySelectorAll("video").forEach(function (v) { if (v.preload === "none" || !v.preload) v.preload = "metadata"; v.addEventListener("loadedmetadata", function () { if (v.paused && !v.currentTime) v.currentTime = 0.1; }, { once: true }); if (v.readyState < 1) v.load(); });
      window.addEventListener("load", setActive); setActive();
    }
    var fit = function () { var none = focus ? cards.length < 2 : track.scrollWidth <= track.clientWidth + 2; arrows.forEach(function (a) { a.hidden = none; }); track.classList.toggle("is-static", none); };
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
