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

  /* category cards: every offer on one line, one text size for the whole row (fits the longest line, never below 11px) */
  root.querySelectorAll(".dgs-route--grid").forEach(function (sec) {
    var lis = sec.querySelectorAll(".dgs-rcard__offers li"); if (!lis.length) return;
    var fit = function () {
      sec.style.removeProperty("--offer-fs"); sec.classList.add("is-fit");
      var base = parseFloat(getComputedStyle(lis[0]).fontSize), worst = 1;
      lis.forEach(function (li) { var pad = parseFloat(getComputedStyle(li).paddingLeft) || 0, r = (li.scrollWidth - pad) / Math.max(1, li.clientWidth - pad); if (r > worst) worst = r; });
      sec.style.setProperty("--offer-fs", Math.max(11, Math.floor(base / worst * 10) / 10) + "px");
      sec.classList.toggle("is-fit", ![].some.call(lis, function (li) { return li.scrollWidth > li.clientWidth + 1; }));
    };
    fit(); window.addEventListener("resize", fit); window.addEventListener("load", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  });

  /* category services route: pinned canvas, cards zig-zag and fill in, line and dot follow the scroll */
  root.querySelectorAll("[data-dgs-route]").forEach(function (sec) {
    if (sec.classList.contains("dgs-route--grid")) {
      var gcards = sec.querySelectorAll(".dgs-rcard");
      if (still || !("IntersectionObserver" in window)) { gcards.forEach(function (c) { c.classList.add("is-in"); }); return; }
      sec.classList.add("is-anim");
      var gio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); gio.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
      gcards.forEach(function (c, i) { c.style.setProperty("--d", (i % 2) * 0.15 + "s"); gio.observe(c); });
      return;
    }
    var canvas = sec.querySelector(".dgs-route__canvas"), cards = [].slice.call(sec.querySelectorAll(".dgs-rcard")), svg = sec.querySelector(".dgs-route__svg"), paths = svg.querySelectorAll("path"), prog = sec.querySelector(".dgs-route__prog"), ball = sec.querySelector(".dgs-route__ball"), len = 0, raf = 0, live = false;
    var upd = function () {
      raf = 0; if (!live) return;
      var vh = window.innerHeight, r = sec.getBoundingClientRect(), span = sec.offsetHeight - vh, p = Math.min(1, Math.max(0, -r.top / (span || 1)));
      var move = Math.max(0, canvas.offsetHeight - vh);
      canvas.style.transform = "translate3d(0," + (-move * p).toFixed(1) + "px,0)";
      cards.forEach(function (c) { if (c.getBoundingClientRect().top < vh * 0.8) c.classList.add("is-in"); });
      if (len) { var l = len * Math.min(1, p * 1.12); prog.style.strokeDashoffset = (len - l).toFixed(1); var pt = prog.getPointAtLength(l); ball.style.transform = "translate(" + pt.x.toFixed(1) + "px," + pt.y.toFixed(1) + "px)"; }
    };
    var layout = function () {
      live = wide.matches; sec.classList.toggle("is-live", live);
      if (!live) { sec.style.height = ""; canvas.style.transform = ""; cards.forEach(function (c) { c.classList.add("is-in"); }); return; }
      var w = canvas.offsetWidth, ch = canvas.offsetHeight, vh = window.innerHeight;
      sec.style.height = Math.round(Math.max(ch, vh) + vh * 0.35) + "px";
      var first = cards[0], prev = [w * 0.94, first ? first.offsetTop - 40 : 0], d = "M" + prev[0] + " " + prev[1];
      cards.forEach(function (c) {
        var right = c.getAttribute("data-side") === "right", pt = [right ? c.offsetLeft - 14 : c.offsetLeft + c.offsetWidth + 14, c.offsetTop + c.offsetHeight / 2], my = (prev[1] + pt[1]) / 2;
        d += " C" + prev[0] + " " + my + " " + pt[0] + " " + my + " " + pt[0] + " " + pt[1]; prev = pt;
      });
      svg.setAttribute("viewBox", "0 0 " + w + " " + ch); svg.style.height = ch + "px";
      paths.forEach(function (p) { p.setAttribute("d", d); });
      len = prog.getTotalLength(); prog.style.strokeDasharray = len.toFixed(1);
      upd();
    };
    window.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    window.addEventListener("resize", layout); window.addEventListener("load", layout);
    layout();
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
