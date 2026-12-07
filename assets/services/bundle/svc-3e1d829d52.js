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
  var root = document.querySelector(".dgs"); if (!root) return;
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) root.querySelectorAll("video").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });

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
    var focus = car.hasAttribute("data-dgs-focus"), cards = [].slice.call(track.querySelectorAll(".dgs-proj")), fill = sec.querySelector("[data-dgs-focus-fill]"), active = -1, near = !("IntersectionObserver" in window);
    /* focus slider: the card nearest the centre is active (bigger, with its details); its video plays, the others pause */
    var centerOf = function (c) { return c.offsetLeft + c.offsetWidth / 2; };
    var setActive = function () {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, dist = Infinity;
      cards.forEach(function (c, i) { var d = Math.abs(centerOf(c) - mid); if (d < dist) { dist = d; best = i; } });
      if (fill) fill.style.width = (cards.length > 1 ? (best / (cards.length - 1)) * 100 : 100) + "%";
      if (best === active) return; active = best;
      cards.forEach(function (c, i) { c.classList.toggle("is-active", i === best); c.querySelectorAll("video").forEach(function (v) { if (i === best && !still && near) v.play().catch(function () {}); else v.pause(); }); });
    };
    var go = function (i) { i = Math.max(0, Math.min(cards.length - 1, i)); track.scrollTo({ left: centerOf(cards[i]) - track.clientWidth / 2, behavior: still ? "auto" : "smooth" }); };
    if (focus) {
      var sraf = 0; track.addEventListener("scroll", function () { if (!sraf) sraf = requestAnimationFrame(function () { sraf = 0; setActive(); }); }, { passive: true });
      cards.forEach(function (c, i) { c.addEventListener("click", function (e) { if (i !== active) { e.preventDefault(); go(i); } }, true); });
      /* videos load only when their card is in front (play() fetches them); the others show their poster and download nothing.
         The first play waits until the slider is near the screen, so a page opened at the top downloads no video at all */
      if (!near) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { near = true; o.disconnect(); active = -1; setActive(); } }, { rootMargin: "300px 0px" }).observe(car);
      window.addEventListener("load", setActive); setActive();
    }
    /* more than 5 projects: the slider moves on its own (no arrows), also with the mouse over it; it only waits while a finger or the mouse drags it */
    var auto = focus && cards.length > 5 && !still;
    if (auto) {
      var hold = false, timer = 0, at = -1, was = -1;
      /* keeps its own position, and follows the active card again after a drag or a click */
      var tick = function () { clearTimeout(timer); timer = setTimeout(function () { if (!hold && !down) { if (active !== was) { at = was = active; } at = at >= cards.length - 1 ? 0 : at + 1; go(at); } tick(); }, 3500); };
      track.addEventListener("touchstart", function () { hold = true; }, { passive: true });
      track.addEventListener("touchend", function () { hold = false; tick(); }, { passive: true });
      window.addEventListener("pointerup", function () { tick(); });
      tick();
    }
    var fit = function () { var none = auto || (focus ? cards.length < 2 : track.scrollWidth <= track.clientWidth + 2); arrows.forEach(function (a) { a.hidden = none; }); track.classList.toggle("is-static", focus ? cards.length < 2 : none); };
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

/* Category page hero: the same hero as web-development.html (pages-src/webdev), with placeholders instead of the video and photos.
   Same behaviour as the hero part of webdev.js: scrambled title lines, GSAP entrance, scroll parallax and mouse parallax on desktop,
   simple reveal on tablets/phones and with reduced motion. The styles are copied from webdev.css by build-services.js */
(() => {
  'use strict';
  const hero = document.querySelector('[data-dgw-web-hero]');
  if (!hero) return;
  const alphabet = Array.from('ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ');
  const tablet = matchMedia('(max-width: 1033px)');
  const laptop = matchMedia('(min-width: 1034px) and (max-width: 1536px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const syncMotion = () => hero.classList.toggle('is-dgw-reduced-motion', reduced.matches);
  const modeCleanups = [];
  let modeToken = 0;
  const clearMode = () => { while (modeCleanups.length) modeCleanups.pop()(); };
  const modeCleanup = task => modeCleanups.push(task);
  const loadScript = (url, ready) => ready() ? Promise.resolve() : new Promise((resolve, reject) => {
    const existing = [...document.scripts].find(item => item.src === url);
    const node = existing || Object.assign(document.createElement('script'), {src: url, async: true});
    let settled = false, timeout, poll;
    const failed = () => finish(new Error('Animation library could not load'));
    const finish = error => {
      if (settled) return;
      settled = true; clearTimeout(timeout); clearInterval(poll); node.removeEventListener('error', failed);
      if (error) { if (!existing) node.remove(); reject(error); } else resolve();
    };
    timeout = setTimeout(() => finish(new Error('Animation library timed out')), 10000);
    poll = setInterval(() => ready() && finish(), 50);
    node.addEventListener('error', failed, {once: true});
    if (!existing) document.head.append(node);
  });
  let libraries;
  const loadLibraries = () => libraries ||= loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => !!window.gsap)
    .then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', () => !!window.ScrollTrigger))
    .catch(error => { libraries = null; throw error; });
  const revealResponsive = () => {
    hero.classList.add('is-dgw-responsive-ready');
    const reveal = () => hero.classList.add('is-dgw-responsive-inview');
    if (reduced.matches || !window.IntersectionObserver) requestAnimationFrame(reveal);
    else {
      const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        reveal();
        observer.disconnect();
      }, {threshold: .08, rootMargin: '0px 0px -4%'});
      observer.observe(hero);
      modeCleanup(() => observer.disconnect());
    }
    modeCleanup(() => hero.classList.remove('is-dgw-responsive-ready', 'is-dgw-responsive-inview'));
  };
  const scrambleTitle = () => {
    const lines = [...hero.querySelectorAll('[data-dgw-scramble-line]')];
    let cancelled = false;
    const originals = lines.map(line => [line, line.innerHTML]);
    const keep = character => /\s|[.,·•:;!?&—–\-]/u.test(character);
    lines.forEach((line, lineIndex) => {
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let node;
      while (node = walker.nextNode()) nodes.push(node);
      const values = nodes.map(item => item.nodeValue || '');
      const finalText = values.join('').trim();
      const finalCharacters = Array.from(finalText);
      const write = value => {
        let offset = 0;
        nodes.forEach((item, index) => { item.nodeValue = value.slice(offset, offset + values[index].length); offset += values[index].length; });
      };
      const run = () => {
        if (cancelled) return;
        const width = Math.ceil(line.getBoundingClientRect().width);
        if (width) line.style.minInlineSize = width + 3 + 'px';
        line.classList.add('is-scrambling');
        line.animate([{opacity: 0, filter: 'blur(7px)', transform: 'translateY(18px)'}, {opacity: 1, filter: 'none', transform: 'none'}], {duration: 430, delay: 120 + lineIndex * 165, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards'});
        const begins = performance.now() + 120 + lineIndex * 165;
        const duration = 1120 + lineIndex * 70;
        const tick = now => {
          if (cancelled) return;
          const raw = Math.max(0, Math.min(1, (now - begins) / duration));
          const shown = Math.floor((1 - (1 - raw) ** 3) * finalCharacters.length);
          write(finalCharacters.map((character, index) => keep(character) || index < shown ? character : alphabet[Math.floor(Math.random() * alphabet.length)]).join(''));
          if (raw < 1) requestAnimationFrame(tick);
          else { write(finalText); line.classList.remove('is-scrambling'); line.style.removeProperty('min-inline-size'); }
        };
        requestAnimationFrame(tick);
      };
      document.fonts?.ready ? document.fonts.ready.then(run) : run();
    });
    modeCleanup(() => {
      cancelled = true;
      originals.forEach(([line, markup]) => { line.getAnimations().forEach(animation => animation.cancel()); line.innerHTML = markup; line.removeAttribute('style'); line.classList.remove('is-scrambling'); });
    });
  };
  const animateDesktop = () => {
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    const select = selector => hero.querySelector(selector);
    const content = select('.dgw-web-hero__content');
    const visual = select('.dgw-web-hero__visual');
    const lead = select('.dgw-web-hero__lead');
    const actions = select('.dgw-web-hero__actions');
    const benefits = [...hero.querySelectorAll('.dgw-web-hero__benefits li')];
    const videoCard = select('.dgw-web-hero__video-card');
    /* the side photo cards and the note are not used on the category/service pages any more: missing ones become empty
       lists, so every animation below simply skips them */
    const topPhoto = select('.dgw-web-hero__photo-card') || [];
    const bottomPhoto = select('.dgw-web-hero__mini-card') || [];
    const note = select('.dgw-web-hero__floating-note') || [];
    const art = [...hero.querySelectorAll('.dgw-web-hero__art > span')];
    const scene = !!document.querySelector('[data-dgs-case]');
    const context = gsap.context(() => {
      const intro = gsap.timeline({defaults: {ease: 'power3.out'}})
        .from(art, {autoAlpha: 0, scale: .94, stagger: .035, duration: .72}, 0)
        .from(lead, {y: 18, autoAlpha: 0, duration: .52}, .8)
        .from(actions, {y: 15, autoAlpha: 0, duration: .46}, .96)
        .from(benefits, {y: 10, autoAlpha: 0, stagger: .06, duration: .38}, 1.08)
        .from(videoCard, {y: 34, scale: .93, rotation: -3.4, autoAlpha: 0, duration: .9}, .18)
        .from(topPhoto, {x: 70, y: -30, scale: .88, rotation: 10, autoAlpha: 0, duration: .8}, .4)
        .from(bottomPhoto, {x: -64, y: 38, scale: .88, rotation: -10, autoAlpha: 0, duration: .8}, .5)
        .from(note, {x: 46, y: 28, scale: .9, autoAlpha: 0, duration: .66}, .64);
      /* on category pages the hero is part of the scroll section scene (case-web.js), which moves it instead of this
         parallax: when the entrance ends the scene measures the card again, and scrolling during the entrance finishes it
         at once so the two never fight */
      if (scene) {
        /* re-measure two frames later: refreshing inside the scroll event (before ScrollTrigger has read the new scroll
           position) shifted every start point by the distance scrolled */
        intro.eventCallback('onComplete', () => requestAnimationFrame(() => requestAnimationFrame(() => window.ScrollTrigger.refresh())));
        const finish = () => { if (intro.progress() < 1) intro.progress(1); };
        addEventListener('scroll', finish, {once: true, passive: true});
        modeCleanup(() => removeEventListener('scroll', finish));
      }
      if (!scene) gsap.timeline({scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: .8, invalidateOnRefresh: true}})
        .to(content, {y: -34, autoAlpha: .68, ease: 'none'}, 0)
        .to(visual, {y: -22, scale: .955, ease: 'none'}, 0)
        .to(topPhoto, {xPercent: 15, yPercent: -8, ease: 'none'}, 0)
        .to(bottomPhoto, {xPercent: -15, yPercent: 8, ease: 'none'}, 0)
        .to(note, {yPercent: -17, ease: 'none'}, 0);
    }, hero);
    if (finePointer.matches) {
      const quick = (target, property, duration) => target && target.nodeType ? gsap.quickTo(target, property, {duration, ease: 'power3.out'}) : () => {};
      const setters = {
        x: quick(videoCard, 'x', .55), y: quick(videoCard, 'y', .55), rx: quick(videoCard, 'rotationX', .68), ry: quick(videoCard, 'rotationY', .68),
        tx: quick(topPhoto, 'x', .72), ty: quick(topPhoto, 'y', .72), bx: quick(bottomPhoto, 'x', .78), by: quick(bottomPhoto, 'y', .78), nx: quick(note, 'x', .66), ny: quick(note, 'y', .66)
      };
      const move = event => {
        const bounds = visual.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
        setters.x(x * 5); setters.y(y * 4); setters.rx(-y * 2); setters.ry(x * 2.7); setters.tx(x * 15); setters.ty(y * 11); setters.bx(-x * 10); setters.by(-y * 8); setters.nx(x * 7); setters.ny(y * 5);
        const cardBounds = videoCard.getBoundingClientRect();
        videoCard.style.setProperty('--dgw-video-glow-x', Math.max(0, Math.min(100, (event.clientX - cardBounds.left) / cardBounds.width * 100)) + '%');
        videoCard.style.setProperty('--dgw-video-glow-y', Math.max(0, Math.min(100, (event.clientY - cardBounds.top) / cardBounds.height * 100)) + '%');
      };
      const leave = () => { Object.values(setters).forEach(setter => setter(0)); videoCard.style.setProperty('--dgw-video-glow-x', '50%'); videoCard.style.setProperty('--dgw-video-glow-y', '50%'); };
      visual.addEventListener('pointermove', move, {passive: true});
      visual.addEventListener('pointerleave', leave, {passive: true});
      modeCleanup(() => { visual.removeEventListener('pointermove', move); visual.removeEventListener('pointerleave', leave); });
    }
    modeCleanup(() => context.revert());
  };
  const mount = async () => {
    const token = ++modeToken;
    clearMode();
    if (tablet.matches || reduced.matches) { revealResponsive(); return; }
    try { await loadLibraries(); }
    catch (error) { if (token === modeToken) { hero.classList.add('is-dgw-reduced-motion'); revealResponsive(); } return; }
    if (token !== modeToken || !hero.isConnected) return;
    scrambleTitle();
    animateDesktop();
  };
  tablet.addEventListener('change', mount);
  laptop.addEventListener('change', mount);
  reduced.addEventListener('change', () => { syncMotion(); mount(); });
  finePointer.addEventListener('change', mount);
  document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
  syncMotion();
  mount();
})();

/* Category page second section = the SUGARTIA section of web-development.html (pages-src/webdev), with this category's 2 or 3 steps.
   Same behaviour as the Sugartia part of webdev.js: pinned scroll, screens flip in 3D, story titles scramble, progress line,
   mouse parallax, and the bridge that flies the hero card into this section's browser. Tablets/phones and reduced motion
   get the stacked responsive version. The styles are copied from webdev.css by build-services.js */
(() => {
  'use strict';
  const section = document.querySelector('[data-dgs-case]');
  if (!section) return;
  const hero = document.querySelector('[data-dgw-web-hero]');
  const alphabet = Array.from('ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ');
  const tablet = matchMedia('(max-width: 1033px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const cleanups = [];
  let token = 0;
  const clear = () => { while (cleanups.length) cleanups.pop()(); };
  const later = task => cleanups.push(task);
  section.querySelectorAll('img').forEach(image => {
    const done = () => { image.classList.toggle('is-loaded', image.naturalWidth > 0); image.classList.toggle('is-broken', !image.naturalWidth); };
    if (image.complete) done(); else { image.addEventListener('load', done, {once: true}); image.addEventListener('error', done, {once: true}); }
  });
  const loadScript = (url, ready) => ready() ? Promise.resolve() : new Promise((resolve, reject) => {
    const existing = [...document.scripts].find(item => item.src === url);
    const node = existing || Object.assign(document.createElement('script'), {src: url, async: true});
    const poll = setInterval(() => { if (ready()) { clearInterval(poll); clearTimeout(stop); resolve(); } }, 50);
    const stop = setTimeout(() => { clearInterval(poll); reject(new Error('Animation library timed out')); }, 10000);
    if (!existing) document.head.append(node);
  });
  const loadLibraries = () => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => !!window.gsap)
    .then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', () => !!window.ScrollTrigger));

  /* tablets, phones, reduced motion: stacked version, items reveal when seen */
  const responsive = () => {
    const items = [...section.querySelectorAll('[data-dg-rs-reveal]')];
    section.classList.add('dg-case--rs-js');
    if (reduced.matches || !window.IntersectionObserver) items.forEach(item => item.classList.add('is-inview'));
    else {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) return; entry.target.classList.add('is-inview'); observer.unobserve(entry.target); }), {threshold: .15, rootMargin: '0px 0px -7%'});
      items.forEach(item => observer.observe(item));
      later(() => observer.disconnect());
    }
    later(() => { section.classList.remove('dg-case--rs-js'); items.forEach(item => item.classList.remove('is-inview')); });
  };

  const desktop = () => {
    const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    const select = name => section.querySelector('.dg-case__' + name);
    const pin = select('pin'), projectMark = select('project-mark'), browserTarget = select('browser-target'), browser = select('browser');
    const stories = [...section.querySelectorAll('.dg-case__story')], screens = [...section.querySelectorAll('.dg-case__screen-card')];
    const progressFill = select('progress-fill'), dots = [...section.querySelectorAll('.dg-case__progress-dot')];
    const n = stories.length;
    const originalText = new Map([...section.querySelectorAll('[data-case-scramble]')].map(node => [node, node.textContent]));
    const pending = new Set();
    let active = -1, disposed = false;
    const activate = index => {
      stories.forEach((story, i) => { story.classList.toggle('is-active', i === index); story.inert = i !== index; });
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
      if (index === active) return;
      active = index;
      stories[index].querySelectorAll('[data-case-scramble]').forEach((node, line) => {
        const text = originalText.get(node), characters = Array.from(text), start = performance.now() + line * 85;
        const tick = now => {
          if (disposed || active !== index) { node.textContent = text; return; }
          const progress = Math.max(0, Math.min(1, (now - start) / 510));
          const shown = Math.floor((1 - (1 - progress) ** 3) * characters.length);
          node.textContent = characters.map((char, i) => i < shown || /[\s.,;:!?&]/u.test(char) ? char : alphabet[Math.random() * alphabet.length | 0]).join('');
          if (progress < 1) { const id = requestAnimationFrame(time => { pending.delete(id); tick(time); }); pending.add(id); }
        };
        tick(performance.now());
      });
    };
    const starts = stories.map((s, i) => i === 0 ? 0 : 2.1 + (i - 1));
    const context = gsap.context(() => {
      gsap.set(projectMark, {autoAlpha: 0, y: -12});
      gsap.set(browserTarget, {scale: .985, rotationX: 1.2, rotationY: -2.8, transformPerspective: 1700});
      gsap.set(browser, {autoAlpha: 1});
      gsap.set(stories, {autoAlpha: 0, y: 20, filter: 'blur(8px)'});
      screens.forEach((screen, index) => gsap.set(screen, {autoAlpha: index === 0 ? 1 : 0, rotationX: 0, rotationY: index === 0 ? 0 : 94, z: index === 0 ? 0 : -90, scale: index === 0 ? 1 : .94, filter: index === 0 ? 'blur(0px)' : 'blur(8px)', transformOrigin: '50% 50%', zIndex: index === 0 ? 3 : 1}));
      const master = gsap.timeline({paused: true, defaults: {ease: 'none'}});
      master.to(projectMark, {autoAlpha: 1, y: 0, duration: .25}, .02)
        .to(stories[0], {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .3}, .04)
        .to(browserTarget, {scale: 1, rotationX: 0, rotationY: 0, duration: .40, ease: 'power2.out'}, 1.00)
        .to(browserTarget, {y: '+=0', duration: .54}, 1.42);
      /* each next step: the old story fades, the screen flips like a page (alternating sides), the new story comes in */
      for (let i = 1; i < n; i += 1) {
        const t = 1.8 + (i - 1), fromRight = i % 2 === 1;
        master
          .to(stories[i - 1], {autoAlpha: 0, y: -16, filter: 'blur(7px)', duration: .22, ease: 'power2.in'}, t)
          .set(screens[i], {autoAlpha: 1, rotationY: fromRight ? 96 : -96, rotationX: 0, z: -110, scale: .94, filter: 'blur(9px)', transformOrigin: fromRight ? '100% 50%' : '0% 50%', zIndex: 3 + i}, t + .02)
          .to(screens[i - 1], {rotationY: fromRight ? -96 : 96, z: -110, scale: .94, filter: 'blur(9px)', autoAlpha: 0, duration: .54, ease: 'power3.inOut', transformOrigin: fromRight ? '0% 50%' : '100% 50%'}, t + .02)
          .to(screens[i], {rotationY: 0, z: 0, scale: 1, filter: 'blur(0px)', duration: .56, ease: 'power3.inOut'}, t + .04)
          .to(browserTarget, {rotationY: fromRight ? 4.5 : -4.5, scale: 1.025, duration: .20, ease: 'power2.out'}, t + .04)
          .to(browserTarget, {rotationY: 0, scale: 1, duration: .25, ease: 'power2.inOut'}, t + .24)
          .to(stories[i], {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .28, ease: 'power3.out'}, t + .3)
          .to(browserTarget, {y: '+=0', duration: .52}, t + .48);
      }
      master.to(browserTarget, {y: '+=0', duration: .8}, 1.8 + (n - 1) + .2);
      master.eventCallback('onUpdate', () => {
        const t = master.time();
        let index = 0;
        starts.forEach((s, i) => { if (t >= s) index = i; });
        activate(index);
        gsap.set(progressFill, {scaleX: master.progress(), transformOrigin: '0% 50%'});
      });
      activate(0);

      /* ONE SCENE (desktop): the hero lives inside this section's pinned frame (moved there by enterScene), so the hero leaving,
         the card flying into the browser and the steps are all one scrubbed timeline on real elements. Scrolling back plays the
         same frames in reverse, so nothing can jump. Phones/tablets keep the hero and the stacked section as separate blocks */
      let timeline = master;
      const sceneHero = hero && hero.parentElement === pin ? hero : null;
      const heroBg = sceneHero && pin.querySelector('.dgs-scene-bg');
      if (sceneHero && heroBg) {
        const inHero = selector => sceneHero.querySelector(selector);
        const card = inHero('.dgw-web-hero__video-card'), heroVisual = inHero('.dgw-web-hero__visual'), caseVisual = select('visual');
        const content = inHero('.dgw-web-hero__content');
        const extras = ['.dgw-web-hero__art', '.dgw-web-hero__scroll-guide', '.dgw-web-hero__photo-card', '.dgw-web-hero__mini-card', '.dgw-web-hero__floating-note'].map(inHero).filter(Boolean);
        const progress = select('progress');
        const fadeOwn = ['.dgw-web-hero__photo-card', '.dgw-web-hero__mini-card', '.dgw-web-hero__floating-note'].map(inHero).filter(Boolean);
        /* where the card and the browser really are without the flight: read their real boxes on screen, then undo only the
           flight transform of their wrapper (translate + scale around its origin; the CSS centring xPercent/yPercent of the
           browser wrapper stays). Works at any scroll position, measured once per refresh */
        const layoutPos = el => { let x = 0, y = 0, e = el; while (e && e !== pin) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const p = pin.getBoundingClientRect(); return {x: p.left + x, y: p.top + y}; };
        const unfly = (el, wrap) => {
          const r = el.getBoundingClientRect(), w = layoutPos(wrap), get = key => +gsap.getProperty(wrap, key) || 0;
          const sx = get('scaleX') || 1, sy = get('scaleY') || 1, tx = get('x'), ty = get('y'), xp = get('xPercent') / 100 * wrap.offsetWidth, yp = get('yPercent') / 100 * wrap.offsetHeight;
          const [ox, oy] = getComputedStyle(wrap).transformOrigin.split(' ').map(parseFloat);
          const Ox = w.x + ox, Oy = w.y + oy;
          const cx = Ox + (r.left + r.width / 2 - Ox - xp - tx) / sx, cy = Oy + (r.top + r.height / 2 - Oy - yp - ty) / sy;
          return {x: cx + xp, y: cy + yp, localX: cx - w.x, localY: cy - w.y, w: r.width / sx, h: r.height / sy};
        };
        let cached = null;
        /* width and height are matched separately, so during the crossfade the browser has exactly the card's shape */
        const geo = () => {
          if (cached) return cached;
          const c = unfly(card, heroVisual), b = unfly(browser, caseVisual);
          return cached = {dx: c.x - b.x, dy: c.y - b.y, sx: c.w / b.w, sy: c.h / b.h, browserOrigin: b.localX + 'px ' + b.localY + 'px', cardOrigin: c.localX + 'px ' + c.localY + 'px'};
        };
        const forget = () => { cached = null; };
        ScrollTrigger.addEventListener('refreshInit', forget);
        later(() => ScrollTrigger.removeEventListener('refreshInit', forget));
        /* the browser wrapper is centred by CSS translate(-50%, -50%); GSAP can misread that as pixels when the box has a
           fractional size (e.g. 68vh on a 932px window), and the flight would then drop the browser off centre, so set it as % */
        gsap.set(caseVisual, {xPercent: -50, yPercent: -50, x: 0, y: 0});
        const H = master.duration() / n;
        master.paused(false);
        const fly = {duration: H, ease: 'power3.inOut'};
        timeline = gsap.timeline({paused: true, defaults: {ease: 'none'}})
          /* the hero text and the small cards leave first */
          .fromTo(content, {autoAlpha: 1, y: 0}, {autoAlpha: 0, y: -40, duration: .36 * H, ease: 'power2.in', immediateRender: false}, 0)
          /* the hero entrance animates the opacity of the cards and the note, so the scene fades them through its own CSS
             variable (filter: opacity in services.css); sharing opacity made rewinding restore the entrance's hidden state */
          .fromTo(extras.filter(el => !fadeOwn.includes(el)), {autoAlpha: 1}, {autoAlpha: 0, duration: .3 * H, immediateRender: false}, 0)
          .fromTo(extras.filter(el => fadeOwn.includes(el)), {'--dgs-fade': 1}, {'--dgs-fade': 0, duration: .3 * H, immediateRender: false}, 0)
          /* the real browser starts exactly on the hero card, both fly together to the browser's place and crossfade early */
          .fromTo(caseVisual, {x: () => geo().dx, y: () => geo().dy, scaleX: () => geo().sx, scaleY: () => geo().sy, transformOrigin: () => geo().browserOrigin}, {x: 0, y: 0, scaleX: 1, scaleY: 1, ...fly}, 0)
          .fromTo(heroVisual, {x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: () => geo().cardOrigin}, {x: () => -geo().dx, y: () => -geo().dy, scaleX: () => 1 / geo().sx, scaleY: () => 1 / geo().sy, ...fly}, 0)
          .fromTo(caseVisual, {autoAlpha: 0}, {autoAlpha: 1, duration: .3 * H}, .08 * H)
          /* starts at 0 (eased, so it is still ~95% at the old 10% start): a fade starting later was not rewound when the
             scene jumped straight back to the top, which left the card hidden */
          .fromTo(card, {'--dgs-fade': 1}, {'--dgs-fade': 0, duration: .4 * H, ease: 'power2.in', immediateRender: false}, 0)
          /* the light hero background fades away and reveals the section's own dark background underneath */
          .fromTo(heroBg, {autoAlpha: 1}, {autoAlpha: 0, duration: .62 * H}, .16 * H)
          .fromTo(sceneHero, {'--dgs-scene-bg': 1}, {'--dgs-scene-bg': 0, duration: .62 * H}, .16 * H)
          .fromTo(progress, {autoAlpha: 0}, {autoAlpha: 1, duration: .16 * H}, .84 * H)
          .set(sceneHero, {autoAlpha: 0}, H)
          .add(master, H);
        /* the header reads the hero's theme while the hero is on top: light until its background is mostly gone */
        /* the header only re-checks its colour on scroll, but this switch happens while the scrub is still catching up after
           the scroll stopped, so tell the header to look again whenever it flips */
        const theme = () => {
          /* white header text only once the light hero background is mostly gone (at 50% the screen still reads light) */
          const next = gsap.getProperty(heroBg, 'opacity') > .3 ? 'light' : 'dark';
          if (sceneHero.dataset.dgNavTheme === next) return;
          sceneHero.dataset.dgNavTheme = next;
          window.dispatchEvent(new Event('scroll'));
        };
        timeline.eventCallback('onUpdate', theme);
        later(() => { sceneHero.dataset.dgNavTheme = 'light'; });
      }
      /* start and end are read straight from the page (live scroll position), not from ScrollTrigger's cached scroll value,
         which could be stale during a refresh and shift the whole scene so the hero card was already fading at the top */
      const pageTop = () => section.getBoundingClientRect().top + (window.scrollY || document.documentElement.scrollTop || 0);
      ScrollTrigger.create({trigger: section, start: () => pageTop(), end: () => pageTop() + section.offsetHeight - innerHeight, scrub: 1.1, animation: timeline, invalidateOnRefresh: true});
      /* the scene now controls what is visible, so the "still loading" hiding can go */
      section.classList.remove('dgs-scene-pending');
    }, section);
    if (finePointer.matches) {
      const visual = select('visual-parallax');
      const rx = gsap.quickTo(visual, 'rotationX', {duration: .65, ease: 'power3.out'}), ry = gsap.quickTo(visual, 'rotationY', {duration: .65, ease: 'power3.out'});
      const move = event => { const rect = pin.getBoundingClientRect(), x = (event.clientX - rect.left) / rect.width, y = (event.clientY - rect.top) / rect.height; pin.style.setProperty('--dg-mx', x * 100 + '%'); pin.style.setProperty('--dg-my', y * 100 + '%'); rx((.5 - y) * 3); ry((x - .5) * 4); };
      const enter = () => pin.classList.add('is-dg-pointer-active');
      const leave = () => { pin.classList.remove('is-dg-pointer-active'); rx(0); ry(0); };
      pin.addEventListener('pointermove', move, {passive: true}); pin.addEventListener('pointerenter', enter); pin.addEventListener('pointerleave', leave);
      later(() => { pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointerleave', leave); rx.tween.kill(); ry.tween.kill(); visual.style.removeProperty('transform'); pin.classList.remove('is-dg-pointer-active'); });
    }
    later(() => { disposed = true; pending.forEach(cancelAnimationFrame); context.revert(); originalText.forEach((text, node) => node.textContent = text); stories.forEach(story => { story.inert = false; story.classList.remove('is-active'); }); dots.forEach(dot => dot.classList.remove('is-active')); });
  };

  /* desktop: put the hero inside this section's pin (top layer) and make the section one screen taller for the hero part.
     Done synchronously before the libraries load, so the page never shifts; undone for tablets/phones and if GSAP fails */
  const scenePin = section.querySelector('.dg-case__pin');
  const canScene = !!(hero && hero.nextElementSibling === section && scenePin);
  const home = {height: section.style.height, minHeight: section.style.minHeight};
  let sceneBg = null;
  const enterScene = () => {
    if (!canScene || hero.parentElement === scenePin) return;
    const look = getComputedStyle(hero).background;
    sceneBg = Object.assign(document.createElement('div'), {className: 'dgs-scene-bg'});
    sceneBg.setAttribute('aria-hidden', 'true');
    sceneBg.style.background = look;
    sceneBg.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
    scenePin.prepend(hero, sceneBg);
    hero.classList.add('dgs-scene-hero');
    section.classList.add('dgs-scene');
    /* until GSAP has loaded and the scene timeline exists, keep this section's own content (browser, stories, progress) hidden,
       otherwise its browser showed next to the hero card for a moment after opening the page */
    section.classList.add('dgs-scene-pending');
    /* the header takes its colour at the very top from the first themed section, which is now this one (the hero is inside
       it): mark the section light and its pin dark, so the hero and the dark part each report their own colour */
    section.dataset.dgNavTheme = 'light';
    scenePin.dataset.dgNavTheme = 'dark';
    section.style.height = 'calc(' + (home.height || '100svh') + ' + 100svh)';
    if (home.minHeight) section.style.minHeight = 'calc(' + home.minHeight + ' + 900px)';
  };
  const leaveScene = () => {
    if (!canScene || hero.parentElement !== scenePin) return;
    section.before(hero);
    if (sceneBg) sceneBg.remove();
    sceneBg = null;
    hero.classList.remove('dgs-scene-hero');
    hero.dataset.dgNavTheme = 'light';
    section.classList.remove('dgs-scene', 'dgs-scene-pending');
    section.dataset.dgNavTheme = 'dark';
    delete scenePin.dataset.dgNavTheme;
    section.style.height = home.height; section.style.minHeight = home.minHeight;
  };

  const mount = async () => {
    const mine = ++token;
    clear();
    if (tablet.matches || reduced.matches) { leaveScene(); responsive(); return; }
    enterScene();
    try { await loadLibraries(); } catch (error) { if (mine === token) { leaveScene(); responsive(); } return; }
    if (mine !== token) return;
    desktop();
    window.ScrollTrigger.refresh();
  };
  tablet.addEventListener('change', mount);
  reduced.addEventListener('change', mount);
  finePointer.addEventListener('change', mount);
  window.addEventListener('load', () => window.ScrollTrigger?.refresh(), {once: true});
  mount();
})();

/* Category page services = the "Χτίζουμε ψηφιακές βάσεις" section of web-development.html (pages-src/webdev), with this category's services.
   Same behaviour as the services part of webdev.js: pinned canvas that scrolls up, a glowing road drawn while a gradient ball rolls along it,
   each card fills with its colour when the ball passes and its icon builds in, the previous section folds away, light follows the mouse.
   Differences: the road is computed from where the cards actually are (2, 3 or 4 cards), and each card has its service's 3D icon.
   Tablets/phones and reduced motion get the stacked version. The styles are copied from webdev.css by build-services.js */
(() => {
  'use strict';
  const services = document.querySelector('[data-dgs-sv]');
  if (!services) return;
  const tablet = matchMedia('(max-width: 1033px)');
  const laptop = matchMedia('(min-width: 1034px) and (max-width: 1536px)');
  /* the two roads of web-development.html (webdev.js), used as they are when a category has 3 services */
  const DESKTOP_ROUTE = 'M1320 800 C1160 790 1010 760 860 760 C790 760 740 845 740 955 C740 1080 760 1160 760 1260 C760 1370 705 1430 620 1430 C565 1430 545 1360 505 1320 C465 1280 210 1320 90 1360 C10 1387 -45 1430 -50 1510 C-60 1660 -20 1790 80 1860 C250 1975 520 1995 700 1985 C750 1980 780 1920 830 1920 C960 1920 1120 1920 1300 1920';
  /* 4 cards (tops 17, 35, 55, 73% of the canvas): the same kind of road, drawn for one more card. It crosses card 1 to the left,
     drops down the gap, curls into card 2 and crosses it, sweeps down the left edge and crosses card 3 to the right,
     sweeps down the right edge, curls into card 4 and stops inside it */
  const FOUR_ROUTE = 'M1320 640 C1160 630 1010 600 860 600 C790 600 740 685 740 795 C740 900 760 960 760 1040 C760 1140 705 1190 620 1190 C565 1190 545 1130 505 1100 C465 1070 210 1100 90 1130 C10 1155 -45 1200 -50 1270 C-60 1400 -20 1500 80 1560 C250 1660 520 1680 700 1670 C750 1665 780 1610 830 1610 C960 1610 1120 1610 1300 1610 C1380 1610 1450 1660 1450 1740 C1460 1880 1410 1960 1310 2010 C1160 2070 900 2060 700 2050 C620 2045 570 2010 520 2010 C400 2010 260 2010 150 2010';
  const LAPTOP_ROUTE = 'M1320 900 C1160 900 1010 900 860 900 C790 900 740 960 740 1050 C740 1170 700 1260 620 1320 C550 1380 300 1370 90 1360 C10 1387 -45 1430 -50 1510 C-60 1660 -20 1790 80 1860 C250 1975 520 1995 700 1985 C750 1980 780 1920 830 1920 C960 1920 1120 1920 1300 1920';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const cleanups = [];
  let token = 0;
  const clear = () => { while (cleanups.length) cleanups.pop()(); };
  const later = task => cleanups.push(task);
  const loadScript = (url, ready) => ready() ? Promise.resolve() : new Promise((resolve, reject) => {
    const existing = [...document.scripts].find(item => item.src === url);
    const node = existing || Object.assign(document.createElement('script'), {src: url, async: true});
    const poll = setInterval(() => { if (ready()) { clearInterval(poll); clearTimeout(stop); resolve(); } }, 50);
    const stop = setTimeout(() => { clearInterval(poll); reject(new Error('Animation library timed out')); }, 10000);
    if (!existing) document.head.append(node);
  });
  const loadLibraries = () => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js', () => !!window.gsap)
    .then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js', () => !!window.ScrollTrigger));

  const responsive = () => {
    const items = [...services.querySelectorAll('[data-dgw-sv-reveal]')];
    services.classList.add('is-dgw-responsive');
    if (reduced.matches || !window.IntersectionObserver) items.forEach(item => item.classList.add('is-dgw-inview'));
    else {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (!entry.isIntersecting) return; entry.target.classList.add('is-dgw-inview'); observer.unobserve(entry.target); }), {threshold: .15, rootMargin: '0px 0px -7%'});
      items.forEach(item => observer.observe(item));
      later(() => observer.disconnect());
    }
    later(() => { services.classList.remove('is-dgw-responsive'); items.forEach(item => item.classList.remove('is-dgw-inview')); });
  };

  const desktop = () => {
    const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    const pin = services.querySelector('.dgw-services__pin');
    const canvas = services.querySelector('.dgw-services__canvas');
    const intro = services.querySelector('.dgw-services__intro');
    const cards = [...services.querySelectorAll('.dgw-services__card')];
    const glasses = cards.map(card => card.querySelector('.dgs-sv__glass'));
    const pics = cards.map(card => card.querySelector('.dgs-sv__glass > img, .dgs-sv__glass > svg'));
    /* an icon counts as ready only when it is downloaded AND decoded (ready to paint); until then its glass ball stays hidden,
       so a slow PC never shows an empty ball. When it becomes ready, the ball shows at the current scroll state */
    const painted = pics.map(pic => !pic || pic.tagName !== 'IMG');
    pics.forEach((pic, index) => {
      if (painted[index]) return;
      const done = () => { painted[index] = true; try { syncCards(); } catch (error) {} };
      const decode = () => (pic.decode ? pic.decode() : Promise.resolve()).then(done, () => { if (pic.naturalWidth) done(); });
      if (pic.complete && pic.naturalWidth) decode(); else pic.addEventListener('load', decode, {once: true});
    });
    const routePath = services.querySelector('.dgw-services__route-guide');
    const routePaths = [...services.querySelectorAll('.dgw-services__route-guide,.dgw-services__route-glow,.dgw-services__route-base,.dgw-services__route-reflection,.dgw-services__route-progress')];
    const routeVisuals = [...services.querySelectorAll('.dgw-services__route-glow,.dgw-services__route-base,.dgw-services__route-reflection')];
    const ball = services.querySelector('.dgw-services__ball');
    const ballImage = ball.querySelector('img');
    const fills = cards.map(card => card.querySelector('.dgw-services__fill'));
    const routeBox = routePath.ownerSVGElement.viewBox.baseVal;
    const routeState = {value: 0};
    const trailSteps = 700;
    let routeLength = 1, routeSamples = [], fillSamples = [], trailPath = '', trailEnds = [], drawnTrailStep = -1;
    let fillWindows = cards.map((c, i) => [i / cards.length, (i + .6) / cards.length]);
    let directions = cards.map(() => -1);

    /* the road: starts inside the first card at its right edge, crosses each card, curves down to the next one */
    const buildRoute = () => {
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (!W || !H) return;
      const sx = 1400 / W, sy = 2500 / H;
      const box = card => ({l: card.offsetLeft * sx, r: (card.offsetLeft + card.offsetWidth) * sx, y: (card.offsetTop + card.offsetHeight * .7) * sy, right: card.offsetLeft + card.offsetWidth / 2 > W / 2});
      const boxes = cards.map(box);
      directions = boxes.map((b, i) => (i === 0 || !b.right) ? -1 : 1);
      let d = '', prev = null;
      boxes.forEach((b, i) => {
        const dir = directions[i];
        const entry = dir < 0 ? [b.r - 10, b.y] : [b.l + 10, b.y];
        const exit = dir < 0 ? [b.l + 40, b.y + 40] : [b.r - 40, b.y + 40];
        if (!prev) d = `M${entry[0].toFixed(1)} ${entry[1].toFixed(1)}`;
        else {
          const [px, py, pdir] = prev, mid = (py + entry[1]) / 2;
          d += ` C${(px + pdir * 140).toFixed(1)} ${mid.toFixed(1)} ${(entry[0] - dir * 140).toFixed(1)} ${mid.toFixed(1)} ${entry[0].toFixed(1)} ${entry[1].toFixed(1)}`;
        }
        const span = exit[0] - entry[0];
        d += ` C${(entry[0] + span * .35).toFixed(1)} ${(b.y - 18).toFixed(1)} ${(entry[0] + span * .7).toFixed(1)} ${(b.y + 26).toFixed(1)} ${exit[0].toFixed(1)} ${exit[1].toFixed(1)}`;
        prev = [exit[0], exit[1], dir];
      });
      /* the road ends inside the last card, so the ball stops there; with 3 cards it is exactly the web-dev road (desktop and laptop versions) */
      if (cards.length === 3) d = laptop.matches ? LAPTOP_ROUTE : DESKTOP_ROUTE;
      else if (cards.length === 4) d = FOUR_ROUTE;
      routePaths.forEach(path => path.setAttribute('d', d));
      routeLength = routePath.getTotalLength();
      routeSamples = Array.from({length: 1401}, (_, index) => routePath.getPointAtLength(routeLength * index / 1400));
      fillSamples = routeSamples.filter((p, i) => i % 7 !== 3).slice(0, 1201);
      const trailPoints = routeSamples.filter((point, index) => index % 2 === 0).map(point => point.x.toFixed(2) + ' ' + point.y.toFixed(2));
      trailPath = 'M' + trailPoints.join(' L');
      let end = 1;
      trailEnds = trailPoints.map((point, index) => { end += point.length + (index ? 2 : 0); return end; });
      drawnTrailStep = -1;
      /* where the ball is inside each card */
      fillWindows = cards.map((card, index) => {
        const left = card.offsetLeft, top = card.offsetTop, right = left + card.offsetWidth, bottom = top + card.offsetHeight;
        let start = 1, stop = 0;
        for (let step = 0; step <= 1400; step++) {
          const point = routeSamples[step], x = point.x / routeBox.width * W, y = point.y / routeBox.height * H;
          if (x >= left && x <= right && y >= top && y <= bottom) { start = Math.min(start, step / 1400); stop = step / 1400; }
        }
        return stop > start ? [start, Math.min(1, Math.max(stop, start + .1))] : [index / cards.length, (index + .6) / cards.length];
      });
    };
    const syncTrail = () => {
      const step = Math.floor(routeState.value * trailSteps);
      if (step === drawnTrailStep || !trailEnds.length) return;
      drawnTrailStep = step;
      const trail = trailPath.slice(0, trailEnds[Math.min(step, trailEnds.length - 1)]);
      routeVisuals.forEach(path => path.setAttribute('d', trail));
    };
    const syncCards = () => fills.forEach((fill, index) => {
      const [start, end] = fillWindows[index];
      const progress = clamp((routeState.value - start) / Math.max(.001, end - start));
      const inset = `${(1 - progress) * 100}%`;
      gsap.set(fill, {opacity: progress ? 1 : 0, clipPath: directions[index] < 0 ? `inset(0 0 0 ${inset})` : `inset(0 ${inset} 0 0)`});
      gsap.set(cards[index], {color: progress > .16 ? '#fff' : '#211823'});
      /* the ball and its icon build in together, starting exactly when the card starts to fill (not before) */
      const build = gsap.parseEase('power3.out')(clamp((routeState.value - start) / .08));
      if (glasses[index]) gsap.set(glasses[index], {opacity: painted[index] ? build : 0, scale: .45 + build * .55, transformOrigin: '50% 50%'});
      if (pics[index]) gsap.set(pics[index], {rotation: (1 - build) * -120, scale: .6 + build * .4, transformOrigin: '50% 50%'});
    });
    const placeBall = () => {
      if (!routeSamples.length) return;
      const point = routePath.getPointAtLength(routeLength * routeState.value);
      gsap.set(ball, {left: point.x / 14 + '%', top: point.y / 25 + '%'});
      gsap.set(ballImage, {rotation: routeState.value * 2520});
      syncTrail();
      syncCards();
    };
    const step = 5.5 / cards.length;
    const context = gsap.context(() => {
      buildRoute();
      gsap.set(cards, {autoAlpha: 0, y: 38, scale: .965, filter: 'blur(8px)', color: '#211823'});
      gsap.set(fills, {opacity: 0, clipPath: 'circle(0 at 50% 50%)'});
      gsap.set(intro, {autoAlpha: 0, y: 30, filter: 'blur(8px)'});
      gsap.set(ball, {autoAlpha: 0, scale: .62});
      placeBall();
      const sequence = gsap.timeline({paused: true})
        .to(canvas, {y: () => -Math.max(0, canvas.offsetHeight - innerHeight), duration: 5.8, ease: 'none'}, 0)
        .to(routeState, {value: 1, duration: 5.3, ease: 'none', onUpdate: placeBall}, .24)
        .to(intro, {autoAlpha: 1, y: 0, filter: 'none', duration: .38, ease: 'power3.out'}, .04)
        .to(ball, {autoAlpha: 1, scale: 1, duration: .34, ease: 'back.out(1.7)'}, .28);
      cards.forEach((card, i) => sequence.to(card, {autoAlpha: 1, y: 0, scale: 1, filter: 'none', duration: .44, ease: 'power3.out'}, .12 + i * step));
      sequence.to({}, {duration: .55}, 5.25);
      ScrollTrigger.create({trigger: services, start: 'top top', end: 'bottom bottom', scrub: 1.35, animation: sequence, invalidateOnRefresh: true, onRefresh: self => { buildRoute(); sequence.progress(self.progress, true); placeBall(); }});
    }, services);
    if (finePointer.matches) {
      let frame = 0, targetX = .5, targetY = .38, currentX = .5, currentY = .38;
      const render = () => {
        currentX += (targetX - currentX) * .07; currentY += (targetY - currentY) * .07;
        pin.style.setProperty('--dgw-sv-x', (currentX * 100).toFixed(2) + '%'); pin.style.setProperty('--dgw-sv-y', (currentY * 100).toFixed(2) + '%');
        frame = Math.abs(targetX - currentX) > .0005 || Math.abs(targetY - currentY) > .0005 ? requestAnimationFrame(render) : 0;
      };
      const start = () => frame ||= requestAnimationFrame(render);
      const enter = () => { pin.classList.add('is-dgw-pointer-active'); start(); };
      const move = event => { const bounds = pin.getBoundingClientRect(); targetX = clamp((event.clientX - bounds.left) / bounds.width); targetY = clamp((event.clientY - bounds.top) / bounds.height); start(); };
      const leave = () => { targetX = .5; targetY = .38; pin.classList.remove('is-dgw-pointer-active'); start(); };
      pin.addEventListener('pointerenter', enter, {passive: true}); pin.addEventListener('pointermove', move, {passive: true}); pin.addEventListener('pointerleave', leave, {passive: true});
      later(() => { pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); pin.classList.remove('is-dgw-pointer-active'); });
    }
    later(() => { context.revert(); routeState.value = 0; drawnTrailStep = -1; [ball, ...routeVisuals, ballImage, ...glasses, ...pics].forEach(element => element && element.removeAttribute('style')); });
  };

  const mount = async () => {
    const mine = ++token;
    clear();
    if (tablet.matches || reduced.matches) { responsive(); return; }
    try { await loadLibraries(); } catch (error) { if (mine === token) responsive(); return; }
    if (mine !== token) return;
    desktop();
    window.ScrollTrigger.refresh();
  };
  tablet.addEventListener('change', mount);
  laptop.addEventListener('change', mount);
  reduced.addEventListener('change', mount);
  finePointer.addEventListener('change', mount);
  window.addEventListener('load', () => window.ScrollTrigger?.refresh(), {once: true});
  mount();
})();

/* Project request form script, copied from the live digiglowmedia.gr website form (dgpf).
   Changes: it looks for the form inside #dgs-form (the section id the category pages use), and the Meta pixel lead event was removed (no tracking) */
(() => {
  const form = document.querySelector("#dgs-form .dgpf-form");
  if (!form || form.dataset.mailReady === "true") return;

  form.dataset.mailReady = "true";
  const button = form.querySelector(".dgpf-submit");
  const status = form.querySelector(".dgpf-form-status");
  const labels = form.querySelectorAll(".dgpf-submit-label");
  const defaultLabel = labels[0]?.textContent || "Ας ξεκινήσουμε το project σας";

  const setStatus = (message = "", type = "") => {
    status.textContent = message;
    status.className = `dgpf-form-status${type ? ` is-${type}` : ""}`;
  };

  const setBusy = busy => {
    button.disabled = busy;
    form.setAttribute("aria-busy", String(busy));
    labels.forEach(label => { label.textContent = busy ? "Αποστολή..." : defaultLabel; });
  };

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity() || button.disabled) return;

    setBusy(true);
    setStatus();

    try {
      const fields = new URLSearchParams();
      new FormData(form).forEach((value, name) => {
        fields.append(name, String(value));
      });

      fields.set("action", "digiglow_send_website_form");

      const response = await fetch("/wp-admin/admin-ajax.php", {
        method: "POST",
        body: fields.toString(),
        credentials: "same-origin",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
        }
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        const fallback = response.status
          ? `Η αποστολή απέτυχε (κωδικός ${response.status}). Δοκιμάστε ξανά.`
          : "Η αποστολή απέτυχε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.";
        throw new Error(result?.data?.message || fallback);
      }

      form.reset();
      setStatus(result.data.message, "success");
    } catch (error) {
      setStatus(error.message || "Η αποστολή απέτυχε. Δοκιμάστε ξανά.", "error");
    } finally {
      setBusy(false);

      if (window.turnstile) {
        const widget = form.querySelector(".cf-turnstile");

        if (widget) {
          window.turnstile.reset(widget);
        }
      }
    }
  });
})();
