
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
(() => {
  'use strict';
  const hero = document.querySelector('[data-dgw-web-hero]');
  const avenue = document.querySelector('[data-dgw-avenue]');
  const sugartia = document.querySelector('[data-dg-case]');
  const techstars = document.querySelector('[data-dgw-techstars]');
  const services = document.querySelector('[data-dgw-services]');
  if (!hero || !sugartia || !avenue || !techstars || !services) return;
  window.DGWWebPage?.destroy?.();
  const sections = [hero, sugartia, avenue, techstars, services];
  const alphabet = Array.from('ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ');
  const clamp = value => Math.max(0, Math.min(1, value));
  const tablet = matchMedia('(max-width: 1033px)');
  const laptop = matchMedia('(min-width: 1034px) and (max-width: 1536px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const syncMotion = () => sections.forEach(section => section.classList.toggle('is-dgw-reduced-motion', reduced.matches));
  const mainController = window.AbortController ? new AbortController() : {abort() {}, signal: null};
  const modeCleanups = [];
  let modeToken = 0;
  const listen = (target, type, handler, options = {}) => target.addEventListener(type, handler, mainController.signal ? {...options, signal: mainController.signal} : options);
  const clearMode = () => { while (modeCleanups.length) modeCleanups.pop()(); };
  const modeCleanup = task => modeCleanups.push(task);
  let refreshFrame = 0, destroyed = false;
  const scheduleRefresh = () => {
    if (destroyed || refreshFrame) return;
    refreshFrame = requestAnimationFrame(() => { refreshFrame = 0; if (!destroyed) window.ScrollTrigger?.refresh(); });
  };
  const mountOrbCursor = () => {
    if (document.body.dataset.dgrCursorReady === 'true' || document.querySelector('.dgr-orb-cursor')) return () => {};
    document.body.dataset.dgrCursorReady = 'true';
    const cursorMedia = matchMedia('(min-width: 1034px) and (hover: hover) and (pointer: fine)');
    const cursor = document.createElement('div');
    cursor.className = 'dgr-orb-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = '<span class="dgr-orb-cursor__orb"></span>';
    const trail = document.createElement('div');
    trail.className = 'dgr-orb-cursor-trail';
    trail.setAttribute('aria-hidden', 'true');
    const trailPoints = [];
    for (let index = 0; index < 6; index += 1) {
      const point = document.createElement('span');
      point.style.setProperty('--dgr-trail-opacity', String(.3 - index * .038));
      trail.append(point);
      trailPoints.push({element: point, x: -100, y: -100});
    }
    document.body.append(cursor, trail);
    let pointerX = -100, pointerY = -100, cursorX = -100, cursorY = -100;
    let visible = false, cursorFrame = 0;
    const setCursorPalette = (color1, color2, color3) => {
      const colors = [color1 || '#b90073', color2 || '#ef3b9f', color3 || '#f17a9e'];
      [cursor, trail].forEach(node => colors.forEach((color, index) => node.style.setProperty('--dgr-cursor-c' + (index + 1), color)));
    };
    const parseCursorRgb = value => {
      const match = String(value || '').match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\)/i);
      if (!match || (match[4] != null && Number(match[4]) < .18)) return null;
      return {css: `rgb(${match[1]} ${match[2]} ${match[3]})`, luminance: (Number(match[1]) * .2126 + Number(match[2]) * .7152 + Number(match[3]) * .0722) / 255};
    };
    const deriveCursorPalette = target => {
      if (!target) return ['#b90073', '#ef3b9f', '#f17a9e'];
      const {dgCursorColor, dgCursorAccent, dgCursorThird} = target.dataset;
      if (dgCursorColor || dgCursorAccent || dgCursorThird) return [dgCursorColor || '#b90073', dgCursorAccent || dgCursorColor || '#ef3b9f', dgCursorThird || dgCursorAccent || '#f17a9e'];
      const style = getComputedStyle(target);
      const background = parseCursorRgb(style.backgroundColor);
      const foreground = parseCursorRgb(style.color);
      if (background && background.luminance < .86) return [background.css, foreground?.css || '#fff', '#f17a9e'];
      if (foreground && foreground.luminance < .78) return [foreground.css, '#b90073', '#ef3b9f'];
      return ['#b90073', '#ef3b9f', '#f17a9e'];
    };
    const updateCursorHover = target => {
      const element = target instanceof Element ? target : null;
      const interactive = element?.closest('.dgw-web-hero__button,.dgw-avenue__live-button,.dgw-techstars__live-button,[data-dgw-cursor-expand]') || null;
      cursor.classList.toggle('is-expanded', Boolean(interactive));
      setCursorPalette(...deriveCursorPalette(interactive || element));
    };
    const renderOrbCursor = () => {
      cursorX += (pointerX - cursorX) * .24;
      cursorY += (pointerY - cursorY) * .24;
      cursor.style.transform = `translate3d(${cursorX}px,${cursorY}px,0) translate(-50%,-50%)`;
      let followX = cursorX, followY = cursorY;
      let moving = Math.abs(pointerX - cursorX) > .1 || Math.abs(pointerY - cursorY) > .1;
      trailPoints.forEach((point, index) => {
        const speed = .19 - index * .018;
        point.x += (followX - point.x) * speed;
        point.y += (followY - point.y) * speed;
        const scale = 1 - index * .105;
        point.element.style.transform = `translate3d(${point.x}px,${point.y}px,0) translate(-50%,-50%) scale(${scale})`;
        moving ||= Math.abs(followX - point.x) > .1 || Math.abs(followY - point.y) > .1;
        followX = point.x;
        followY = point.y;
      });
      cursorFrame = visible && moving ? requestAnimationFrame(renderOrbCursor) : 0;
    };
    const hideOrbCursor = () => {
      visible = false;
      cursor.classList.remove('is-visible', 'is-expanded');
      document.body.classList.remove('dgr-orb-cursor-ready');
      cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
    };
    listen(document, 'pointermove', event => {
      if (!cursorMedia.matches || reduced.matches || event.pointerType === 'touch') { hideOrbCursor(); return; }
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!visible) {
        visible = true;
        cursorX = pointerX;
        cursorY = pointerY;
        trailPoints.forEach(point => { point.x = pointerX; point.y = pointerY; });
        cursor.classList.add('is-visible');
        document.body.classList.add('dgr-orb-cursor-ready');
      }
      updateCursorHover(event.target);
      if (!cursorFrame) cursorFrame = requestAnimationFrame(renderOrbCursor);
    }, {passive: true});
    listen(document, 'pointerout', event => { if (!event.relatedTarget) hideOrbCursor(); }, {passive: true});
    listen(document, 'pointercancel', hideOrbCursor, {passive: true});
    listen(window, 'scroll', () => { if (visible) updateCursorHover(document.elementFromPoint(pointerX, pointerY)); }, {passive: true});
    listen(window, 'blur', hideOrbCursor);
    listen(document, 'visibilitychange', () => { if (document.hidden) hideOrbCursor(); });
    listen(cursorMedia, 'change', hideOrbCursor);
    return () => {
      hideOrbCursor();
      cursor.remove();
      trail.remove();
      delete document.body.dataset.dgrCursorReady;
    };
  };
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
    const keep = character => /\s|[.,·•:;!?—–\-]/u.test(character);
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
  let heroEntrance;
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
    const topPhoto = select('.dgw-web-hero__photo-card');
    const bottomPhoto = select('.dgw-web-hero__mini-card');
    const note = select('.dgw-web-hero__floating-note');
    const art = [...hero.querySelectorAll('.dgw-web-hero__art > span')];
    const context = gsap.context(() => {
      heroEntrance = gsap.timeline({defaults: {ease: 'power3.out'}})
        .from(art, {autoAlpha: 0, scale: .94, stagger: .035, duration: .72}, 0)
        .from(lead, {y: 18, autoAlpha: 0, duration: .52}, .8)
        .from(actions, {y: 15, autoAlpha: 0, duration: .46}, .96)
        .from(benefits, {y: 10, autoAlpha: 0, stagger: .06, duration: .38}, 1.08)
        .from(videoCard, {y: 34, scale: .93, rotation: -3.4, autoAlpha: 0, duration: .9}, .18)
        .from(topPhoto, {x: 70, y: -30, scale: .88, rotation: 10, autoAlpha: 0, duration: .8}, .4)
        .from(bottomPhoto, {x: -64, y: 38, scale: .88, rotation: -10, autoAlpha: 0, duration: .8}, .5)
        .from(note, {x: 46, y: 28, scale: .9, autoAlpha: 0, duration: .66}, .64);
      gsap.timeline({scrollTrigger: {trigger: hero, start: 'top top', end: 'bottom top', scrub: .8, invalidateOnRefresh: true}})
        .to(content, {y: -34, autoAlpha: .68, ease: 'none'}, 0)
        .to(visual, {y: -22, scale: .955, ease: 'none'}, 0)
        .to(topPhoto, {xPercent: 15, yPercent: -8, ease: 'none'}, 0)
        .to(bottomPhoto, {xPercent: -15, yPercent: 8, ease: 'none'}, 0)
        .to(note, {yPercent: -17, ease: 'none'}, 0);
    }, hero);
    if (finePointer.matches) {
      const quick = (target, property, duration) => gsap.quickTo(target, property, {duration, ease: 'power3.out'});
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
  const revealSection = (section, selector, readyClass = 'is-dgw-responsive', inviewClass = 'is-dgw-inview') => {
    const items = [...section.querySelectorAll(selector)];
    section.classList.add(readyClass);
    if (reduced.matches || !window.IntersectionObserver) items.forEach(item => item.classList.add(inviewClass));
    else {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(inviewClass);
        observer.unobserve(entry.target);
      }), {threshold: .15, rootMargin: '0px 0px -7%'});
      items.forEach(item => observer.observe(item));
      modeCleanup(() => observer.disconnect());
    }
    modeCleanup(() => { section.classList.remove(readyClass); items.forEach(item => item.classList.remove(inviewClass)); });
  };
  const trackImage = (image, refresh = false, scoped = false) => {
    const update = () => {
      image.classList.toggle('is-loaded', image.naturalWidth > 0);
      image.classList.toggle('is-broken', !image.naturalWidth);
      if (refresh) scheduleRefresh();
    };
    if (image.complete) update();
    else if (scoped) {
      image.addEventListener('load', update, {once: true});
      image.addEventListener('error', update, {once: true});
      modeCleanup(() => { image.removeEventListener('load', update); image.removeEventListener('error', update); });
    } else {
      listen(image, 'load', update, {once: true});
      listen(image, 'error', update, {once: true});
    }
  };
  sugartia.querySelectorAll('img').forEach(image => trackImage(image, true));
  const revealSugartiaResponsive = () => revealSection(sugartia, '[data-dg-rs-reveal]', 'dg-case--rs-js', 'is-inview');
  const animateSugartiaDesktop = () => {
    const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    const section = sugartia;
    const select = selector => section.querySelector('.dg-case__' + selector);
    const pin = select('pin'), projectMark = select('project-mark'), browserTarget = select('browser-target'), browser = select('browser');
    const stories = [...section.querySelectorAll('.dg-case__story')], screens = [...section.querySelectorAll('.dg-case__screen-card')];
    const mascots = [...section.querySelectorAll('.dg-case__mascot')];
    const tablet = select('device--tablet'), phone = select('device--phone'), productCard = select('float-card--products'), recipeCard = select('float-card--recipes');
    const progressFill = select('progress-fill'), dots = [...section.querySelectorAll('.dg-case__progress-dot')];
    const originalText = new Map([...section.querySelectorAll('[data-case-scramble]')].map(node => [node, node.textContent]));
    const pendingFrames = new Set();
    let activeFrame = -1, disposed = false;
    const activate = index => {
      stories.forEach((story, i) => { story.classList.toggle('is-active', i === index); story.inert = i !== index; });
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
      if (index === activeFrame) return;
      activeFrame = index;
      stories[index].querySelectorAll('[data-case-scramble]').forEach((node, line) => {
        const text = originalText.get(node), characters = Array.from(text), start = performance.now() + line * 85;
        const tick = now => {
          if (disposed || activeFrame !== index) { node.textContent = text; return; }
          const progress = Math.max(0, Math.min(1, (now - start) / 510));
          const shown = Math.floor((1 - (1 - progress) ** 3) * characters.length);
          node.textContent = characters.map((char, i) => i < shown || /[\s.,;:!?]/u.test(char) ? char : alphabet[Math.random() * alphabet.length | 0]).join('');
          if (progress < 1) { const id = requestAnimationFrame(time => { pendingFrames.delete(id); tick(time); }); pendingFrames.add(id); }
        };
        tick(performance.now());
      });
    };
    const portals = [];
    let master;
    const context = gsap.context(() => {
      gsap.set(projectMark, {autoAlpha: 0, y: -12});
      gsap.set(browserTarget, {scale: .985, rotationX: 1.2, rotationY: -2.8, transformPerspective: 1700});
      gsap.set(browser, {autoAlpha: 1});
      gsap.set(stories, {autoAlpha: 0, y: 20, filter: 'blur(8px)'});
      screens.forEach((screen, index) => gsap.set(screen, {autoAlpha: index === 0 ? 1 : 0, rotationX: 0, rotationY: index === 0 ? 0 : 94, z: index === 0 ? 0 : -90, scale: index === 0 ? 1 : .94, filter: index === 0 ? 'blur(0px)' : 'blur(8px)', transformOrigin: '50% 50%', zIndex: index === 0 ? 3 : 1}));
      gsap.set([tablet, phone, productCard, recipeCard], {autoAlpha: 0});
      mascots.forEach((mascot, index) => gsap.set(mascot, {autoAlpha: 0, y: 26, rotation: index % 2 ? -8 : 8, scale: index === 3 ? .86 : .9}));
      master = gsap.timeline({paused: true, defaults: {ease: 'none'}});
      master.to(projectMark, {autoAlpha: 1, y: 0, duration: .25}, .02)
        .to(stories[0], {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .3}, .04);
          
    master
      .to(browserTarget, { scale:1, rotationX:0, rotationY:0, duration:.40, ease:'power2.out' }, 1.00)
      .to(mascots[0], { autoAlpha:1, y:0, rotation:0, scale:1, duration:.36, ease:'back.out(1.7)' }, 1.08)
      .to(browserTarget, { y:'+=0', duration:.54 }, 1.42);
    
    master
      .to(stories[0], { autoAlpha:0, y:-16, filter:'blur(7px)', duration:.22, ease:'power2.in' }, 1.80)
      .to(mascots[0], { autoAlpha:0, y:14, rotation:9, scale:.88, duration:.22 }, 1.80)
      .set(screens[1], { autoAlpha:1, rotationY:96, rotationX:0, z:-110, scale:.94, filter:'blur(9px)', transformOrigin:'100% 50%', zIndex:4 }, 1.82)
      .to(screens[0], { rotationY:-96, z:-110, scale:.94, filter:'blur(9px)', autoAlpha:0, duration:.54, ease:'power3.inOut', transformOrigin:'0% 50%' }, 1.82)
      .to(screens[1], { rotationY:0, z:0, scale:1, filter:'blur(0px)', duration:.56, ease:'power3.inOut' }, 1.84)
      .to(browserTarget, { rotationY:4.5, scale:1.025, duration:.20, ease:'power2.out' }, 1.84)
      .to(browserTarget, { rotationY:0, scale:1, duration:.25, ease:'power2.inOut' }, 2.04)
      .to(stories[1], { autoAlpha:1, y:0, filter:'blur(0px)', duration:.28, ease:'power3.out' }, 2.10)
      .to(productCard, { autoAlpha:1, x:0, y:0, duration:.30, ease:'power3.out' }, 2.12)
      .to(mascots[1], { autoAlpha:1, y:0, rotation:0, scale:1, duration:.36, ease:'back.out(1.7)' }, 2.15)
      .to(browserTarget, { y:'+=0', duration:.52 }, 2.28);
    
    master
      .to(stories[1], { autoAlpha:0, y:-16, filter:'blur(7px)', duration:.22, ease:'power2.in' }, 2.80)
      .to(productCard, { autoAlpha:0, x:-18, y:-8, duration:.22 }, 2.80)
      .to(mascots[1], { autoAlpha:0, y:14, rotation:-9, scale:.88, duration:.22 }, 2.80)
      .set(screens[2], { autoAlpha:1, rotationY:-96, rotationX:0, z:-110, scale:.94, filter:'blur(9px)', transformOrigin:'0% 50%', zIndex:5 }, 2.82)
      .to(screens[1], { rotationY:96, z:-110, scale:.94, filter:'blur(9px)', autoAlpha:0, duration:.54, ease:'power3.inOut', transformOrigin:'100% 50%' }, 2.82)
      .to(screens[2], { rotationY:0, z:0, scale:1, filter:'blur(0px)', duration:.56, ease:'power3.inOut' }, 2.84)
      .to(browserTarget, { rotationY:-4.5, scale:.86, duration:.22, ease:'power2.out' }, 2.84)
      .to(browserTarget, { rotationY:0, scale:.84, duration:.25, ease:'power2.inOut' }, 3.05)
      .to(stories[2], { autoAlpha:1, y:0, filter:'blur(0px)', duration:.28, ease:'power3.out' }, 3.10)
      .fromTo(tablet,
        { autoAlpha:0, x:-38, y:28, rotation:-8, scale:.92 },
        { autoAlpha:1, x:0, y:0, rotation:-3, scale:1, duration:.38, ease:'power3.out' },
        3.10
      )
      .fromTo(phone,
        { autoAlpha:0, x:38, y:-20, rotation:9, scale:.92 },
        { autoAlpha:1, x:0, y:0, rotation:4, scale:1, duration:.38, ease:'power3.out' },
        3.16
      )
      .to(mascots[2], { autoAlpha:1, y:0, rotation:0, scale:1, duration:.36, ease:'back.out(1.7)' }, 3.18)
      .to(browserTarget, { y:'+=0', duration:.50 }, 3.30);
    
    master
      .to(stories[2], { autoAlpha:0, y:-16, filter:'blur(7px)', duration:.22, ease:'power2.in' }, 3.80)
      .to([tablet, phone], { autoAlpha:0, y:18, scale:.92, duration:.24 }, 3.80)
      .to(mascots[2], { autoAlpha:0, y:14, rotation:9, scale:.88, duration:.22 }, 3.80)
      .set(screens[3], { autoAlpha:1, rotationX:92, rotationY:0, z:-120, scale:.94, filter:'blur(9px)', transformOrigin:'50% 0%', zIndex:6 }, 3.82)
      .to(screens[2], { rotationX:-92, z:-120, scale:.94, filter:'blur(9px)', autoAlpha:0, duration:.54, ease:'power3.inOut', transformOrigin:'50% 100%' }, 3.82)
      .to(screens[3], { rotationX:0, z:0, scale:1, filter:'blur(0px)', duration:.56, ease:'power3.inOut' }, 3.84)
      .to(browserTarget, { rotationX:4, scale:.93, duration:.20, ease:'power2.out' }, 3.84)
      .to(browserTarget, { rotationX:0, scale:.93, duration:.25, ease:'power2.inOut' }, 4.04)
      .to(stories[3], { autoAlpha:1, y:0, filter:'blur(0px)', duration:.28, ease:'power3.out' }, 4.10)
      .to(recipeCard, { autoAlpha:1, x:0, y:0, duration:.32, ease:'power3.out' }, 4.12)
      .to(mascots[3], { autoAlpha:1, y:0, rotation:0, scale:1, duration:.36, ease:'back.out(1.7)' }, 4.16)
      .to([browserTarget, recipeCard, mascots[3]], { y:'+=0', duration:.90 }, 4.30);
    
    master.to(
      [browserTarget, recipeCard, mascots[3]],
      { y:'+=0', duration:.64 },
      5.18
    );
      master.eventCallback('onUpdate', () => {
        const t = master.time(); activate(t < 2.1 ? 0 : t < 3.1 ? 1 : t < 4.1 ? 2 : 3);
        gsap.set(progressFill, {scaleX: master.progress(), transformOrigin: '0% 50%'});
      });
      ScrollTrigger.create({id: 'dgw-sugartia-master', trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1.1, animation: master, invalidateOnRefresh: true});
      activate(0);
      const bridge = ({trigger, source, sourcePin, target, targetPin, outgoingImage, incomingImage, heroMode = false}) => {
        const backdrop = document.createElement('div');
        backdrop.className = 'dgw-sugartia-backdrop'; backdrop.setAttribute('aria-hidden', 'true');
        const backdropIncoming = document.createElement('div'); backdropIncoming.style.cssText = 'position:absolute;inset:0;opacity:0';
        backdrop.append(backdropIncoming); document.body.append(backdrop); portals.push(backdrop);
        const portal = document.createElement('div'); portal.className = 'dgw-sugartia-transfer'; portal.setAttribute('aria-hidden', 'true');
        const copy = (heroMode ? target : source).cloneNode(true);
        copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        copy.removeAttribute('id'); copy.inert = true;
        if (!heroMode) {
          copy.querySelectorAll('.dg-case__screen-card').forEach((card, i) => { card.style.cssText = 'opacity:' + (i === 3 ? 1 : 0) + ';visibility:' + (i === 3 ? 'visible' : 'hidden') + ';transform:none'; });
        } else copy.querySelectorAll('.dg-case__screen-card').forEach((card, i) => { card.style.cssText = 'opacity:' + (i === 0 ? 1 : 0) + ';visibility:' + (i === 0 ? 'visible' : 'hidden') + ';transform:none'; });
        copy.querySelectorAll('img').forEach(image => {
          image.loading = 'eager';
          image.classList.remove('is-broken', 'is-loaded');
          trackImage(image, false, true);
        });
        portal.append(copy);
        const layer = document.createElement(heroMode ? 'video' : 'img');
        layer.className = 'dgw-sugartia-transfer__incoming';
        if (heroMode) { layer.muted = true; layer.playsInline = true; layer.loop = true; layer.src = outgoingImage?.currentSrc || outgoingImage?.src || ''; layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1'; }
        else layer.src = incomingImage?.currentSrc || incomingImage?.src || '';
        const syncVideo = () => {
          if (!heroMode || !outgoingImage || layer.readyState < 1) return;
          layer.playbackRate = outgoingImage.playbackRate;
          const time = outgoingImage.currentTime;
          if (Number.isFinite(time) && Math.abs(layer.currentTime - time) > .08) {
            layer.style.visibility = 'hidden';
            try { layer.currentTime = time; } catch { layer.style.visibility = 'visible'; }
          } else if (!layer.seeking) layer.style.visibility = 'visible';
        };
        let videoActive = false;
        if (heroMode) {
          layer.preload = 'auto'; layer.poster = outgoingImage?.poster || '';
          layer.style.visibility = 'hidden';
          const metadata = () => { if (videoActive) syncVideo(); };
          const seeked = () => { if (videoActive) layer.style.visibility = 'visible'; };
          layer.addEventListener('loadedmetadata', metadata);
          layer.addEventListener('seeked', seeked);
          modeCleanup(() => { layer.removeEventListener('loadedmetadata', metadata); layer.removeEventListener('seeked', seeked); });
        }
        const still = heroMode ? document.createElement('canvas') : null;
        let posterImage = null;
        const paintStill = () => {
          if (!still || !outgoingImage) return;
          const live = outgoingImage.readyState >= 2 && outgoingImage.videoWidth;
          if (!live && !posterImage && outgoingImage.poster) { posterImage = new Image(); posterImage.onload = paintStill; posterImage.src = outgoingImage.poster; }
          const frame = live ? outgoingImage : (posterImage?.complete && posterImage.naturalWidth ? posterImage : null);
          if (!frame) return;
          still.width = live ? outgoingImage.videoWidth : posterImage.naturalWidth;
          still.height = live ? outgoingImage.videoHeight : posterImage.naturalHeight;
          try { still.getContext('2d').drawImage(frame, 0, 0, still.width, still.height); } catch {}
        };
        if (still) { still.className = 'dgw-sugartia-transfer__incoming'; still.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1'; portal.append(still); paintStill(); }
        portal.append(layer); document.body.append(portal); portals.push(portal);
        let geometry, triggerInstance, visited = false;
        const measure = () => {
          const a = source.getBoundingClientRect(), b = target.getBoundingClientRect();
          geometry = {
            a: {left: a.left, top: a.top - sourcePin.getBoundingClientRect().top, width: a.width, height: a.height, borderRadius: getComputedStyle(source).borderTopLeftRadius},
            b: {left: b.left, top: b.top - targetPin.getBoundingClientRect().top, width: b.width, height: b.height, borderRadius: getComputedStyle(target).borderTopLeftRadius}
          };
          backdrop.style.background = getComputedStyle(sourcePin).background;
          backdropIncoming.style.background = getComputedStyle(targetPin).background;
        };
        measure();
        const hide = () => { gsap.set([portal, backdrop], {autoAlpha: 0, display: 'none'}); if (heroMode) { videoActive = false; layer.pause(); } };
        const timeline = gsap.timeline({paused: true, defaults: {ease: 'none'}})
          .fromTo(portal, {...geometry.a, autoAlpha: 1}, {...geometry.b, autoAlpha: 1, duration: 1, ease: 'power3.inOut', immediateRender: false}, 0);
        const moveTween = timeline.getChildren()[0];
        Object.keys(geometry.b).forEach(key => { moveTween.vars[key] = () => geometry.b[key]; moveTween.vars.startAt[key] = () => geometry.a[key]; });
        timeline.to(still ? [layer, still] : layer, {opacity: heroMode ? 0 : 1, duration: .42, ease: 'power2.inOut'}, .34);
        if (!heroMode) {
          timeline.to(copy, {opacity: 0, duration: .28}, .63);
          const address = copy.querySelector('.dg-case__address');
          if (address) timeline.to(address, {opacity: 0, duration: .1, onComplete: () => { address.textContent = 'avenuethess.gr'; }, onReverseComplete: () => { address.textContent = 'sugartia.gr'; }}, .42).to(address, {opacity: 1, duration: .1}, .54);
        }
        const sync = self => {
          const p = self.progress;
          if (!heroMode) section.classList.toggle('is-dgw-leaving', p > 0);
          if (p <= 0 || p >= 1) {
            hide();
            if (heroMode || visited) { gsap.set(source, {autoAlpha: p >= 1 ? 0 : 1}); gsap.set(target, {autoAlpha: p >= 1 ? 1 : 0}); }
            return;
          }
          gsap.set(portal, {display: 'block', visibility: 'visible', opacity: 1});
          gsap.set(backdrop, {display: 'block', visibility: 'visible', opacity: Math.min(1, p * 10, (1 - p) * 10)});
          gsap.set(backdropIncoming, {opacity: p});
          gsap.set([source, target], {autoAlpha: 0});
          if (heroMode) { if (!videoActive || layer.paused) { paintStill(); videoActive = true; syncVideo(); layer.play().catch(() => {}); } }
        };
        triggerInstance = ScrollTrigger.create({trigger, start: 'top bottom', end: 'top top', scrub: 1.1, animation: timeline, invalidateOnRefresh: true,
          onRefresh: self => { measure(); timeline.invalidate().progress(self.progress, true); sync(self); },
          onEnter: () => { visited = true; if (heroMode) { heroEntrance?.progress(1); measure(); timeline.invalidate(); } }, onEnterBack: () => { visited = true; },
          onUpdate: sync, onLeave: self => { timeline.progress(1); sync(self); }, onLeaveBack: self => { timeline.progress(0); sync(self); }
        });
        timeline.eventCallback('onUpdate', () => {
          if (triggerInstance && !triggerInstance.isActive) hide();
        });
        hide();
      };
      bridge({trigger: section, source: hero.querySelector('.dgw-web-hero__video-card'), sourcePin: hero, target: browser, targetPin: pin, outgoingImage: hero.querySelector('video'), heroMode: true});
      bridge({trigger: avenue, source: browser, sourcePin: pin, target: avenue.querySelector('.dgw-avenue__browser'), targetPin: avenue.querySelector('.dgw-avenue__pin'), incomingImage: avenue.querySelector('.dgw-avenue__screen-card img')});
    }, section);
    if (finePointer.matches) {
      const visual = select('visual-parallax');
      const rx = gsap.quickTo(visual, 'rotationX', {duration: .65, ease: 'power3.out'}), ry = gsap.quickTo(visual, 'rotationY', {duration: .65, ease: 'power3.out'});
      const move = event => { const rect = pin.getBoundingClientRect(), x = (event.clientX - rect.left) / rect.width, y = (event.clientY - rect.top) / rect.height; pin.style.setProperty('--dg-mx', x * 100 + '%'); pin.style.setProperty('--dg-my', y * 100 + '%'); rx((.5 - y) * 3); ry((x - .5) * 4); };
      const enter = () => pin.classList.add('is-dg-pointer-active');
      const leave = () => { pin.classList.remove('is-dg-pointer-active'); rx(0); ry(0); };
      pin.addEventListener('pointermove', move, {passive: true}); pin.addEventListener('pointerenter', enter); pin.addEventListener('pointerleave', leave);
      modeCleanup(() => { pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointerleave', leave); rx.tween.kill(); ry.tween.kill(); visual.style.removeProperty('transform'); pin.classList.remove('is-dg-pointer-active'); pin.style.removeProperty('--dg-mx'); pin.style.removeProperty('--dg-my'); });
    }
    modeCleanup(() => { disposed = true; pendingFrames.forEach(cancelAnimationFrame); context.revert(); section.classList.remove('is-dgw-leaving'); portals.forEach(portal => { portal.querySelector('video')?.pause(); portal.remove(); }); originalText.forEach((text, node) => node.textContent = text); stories.forEach(story => { story.inert = false; story.classList.remove('is-active'); }); dots.forEach(dot => dot.classList.remove('is-active')); });
  };
  const animateAvenueDesktop = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const mark = avenue.querySelector('.dgw-avenue__project-mark');
    const pin = avenue.querySelector('.dgw-avenue__pin');
    const visual = avenue.querySelector('.dgw-avenue__visual-parallax');
    const browserTarget = avenue.querySelector('.dgw-avenue__browser-target');
    const browser = avenue.querySelector('.dgw-avenue__browser');
    const stories = [...avenue.querySelectorAll('.dgw-avenue__story')];
    const screens = [...avenue.querySelectorAll('.dgw-avenue__screen-card')];
    const photo = avenue.querySelector('.dgw-avenue__photo-card');
    const phone = avenue.querySelector('.dgw-avenue__phone');
    const action = avenue.querySelector('.dgw-avenue__action-card');
    const reflection = avenue.querySelector('.dgw-avenue__reflection');
    const progress = avenue.querySelector('.dgw-avenue__progress-fill');
    const dots = [...avenue.querySelectorAll('.dgw-avenue__progress-dot')];
    const activate = frame => {
      stories.forEach((story, index) => story.classList.toggle('is-dgw-active', index === frame));
      dots.forEach((dot, index) => dot.classList.toggle('is-dgw-active', index === frame));
    };
    const context = gsap.context(() => {
      gsap.set(mark, {autoAlpha: 0, y: -12});
      gsap.set(stories, {autoAlpha: 0, y: 24, filter: 'blur(8px)'});
      gsap.set(screens, {autoAlpha: 0, rotationX: 0, rotationY: 0, z: 0, scale: 1, filter: 'none'});
      gsap.set(screens[0], {autoAlpha: 1});
      gsap.set([photo, phone, action], {autoAlpha: 0});
      const sequence = gsap.timeline({paused: true, defaults: {ease: 'none'}})
        .to(browser, {y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: .46, ease: 'power3.out'}, 0)
        .to(mark, {autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out'}, .04)
        .to(stories[0], {autoAlpha: 1, y: 0, filter: 'none', duration: .3, ease: 'power3.out'}, .08)
        .fromTo(photo, {x: 70, y: -30, rotation: 10, scale: .88}, {autoAlpha: 1, x: 0, y: 0, rotation: 5, scale: 1, duration: .48, ease: 'power3.out'}, .12)
        .to(stories[0], {autoAlpha: 0, y: -14, filter: 'blur(7px)', duration: .24, ease: 'power2.in'}, 1.14)
        .to(photo, {autoAlpha: 0, x: 18, y: -12, duration: .22}, 1.14)
        .set(screens[1], {autoAlpha: 1, rotationY: 96, z: -110, scale: .95, filter: 'blur(9px)', transformOrigin: '100% 50%', zIndex: 5}, 1.17)
        .to(screens[0], {rotationY: -96, z: -110, scale: .95, filter: 'blur(9px)', autoAlpha: 0, duration: .6, ease: 'power3.inOut', transformOrigin: '0% 50%'}, 1.17)
        .to(screens[1], {rotationY: 0, z: 0, scale: 1, filter: 'none', duration: .62, ease: 'power3.inOut'}, 1.2)
        .to(browserTarget, {rotationY: 3.7, scale: .96, duration: .26, ease: 'power2.out'}, 1.2)
        .to(browserTarget, {rotationY: 0, duration: .3, ease: 'power2.inOut'}, 1.45)
        .to(stories[1], {autoAlpha: 1, y: 0, filter: 'none', duration: .3, ease: 'power3.out'}, 1.52)
        .fromTo(phone, {x: -64, y: 38, rotation: -10, scale: .88}, {autoAlpha: 1, x: 0, y: 0, rotation: -4, scale: 1, duration: .45, ease: 'power3.out'}, 1.57)
        .to(stories[1], {autoAlpha: 0, y: -14, filter: 'blur(7px)', duration: .24, ease: 'power2.in'}, 2.38)
        .to(phone, {autoAlpha: 0, x: -16, y: 14, duration: .22}, 2.38)
        .set(screens[2], {autoAlpha: 1, rotationX: 92, z: -115, scale: .95, filter: 'blur(9px)', transformOrigin: '50% 0%', zIndex: 6}, 2.41)
        .to(screens[1], {rotationX: -92, z: -115, scale: .95, filter: 'blur(9px)', autoAlpha: 0, duration: .6, ease: 'power3.inOut', transformOrigin: '50% 100%'}, 2.41)
        .to(screens[2], {rotationX: 0, z: 0, scale: 1, filter: 'none', duration: .62, ease: 'power3.inOut'}, 2.44)
        .to(browserTarget, {rotationX: 3.6, scale: .99, duration: .26, ease: 'power2.out'}, 2.44)
        .to(browserTarget, {rotationX: 0, duration: .3, ease: 'power2.inOut'}, 2.69)
        .to(stories[2], {autoAlpha: 1, y: 0, filter: 'none', duration: .3, ease: 'power3.out'}, 2.76)
        .fromTo(action, {x: 46, y: 28, scale: .9}, {autoAlpha: 1, x: 0, y: 0, scale: 1, duration: .42, ease: 'power3.out'}, 2.8)
        .to({}, {duration: .86}, 3.05);
      ScrollTrigger.create({trigger: avenue, start: 'top top', end: 'bottom bottom', scrub: 1.15, animation: sequence, invalidateOnRefresh: true, onUpdate: self => {
        gsap.set(progress, {scaleX: self.progress});
        const time = sequence.duration() * self.progress;
        activate(time < 1.48 ? 0 : time < 2.72 ? 1 : 2);
      }});
      gsap.to(reflection, {rotation: 4, scale: 1.05, ease: 'none', scrollTrigger: {trigger: avenue, start: 'top bottom', end: 'bottom top', scrub: 1.4}});
    }, avenue);
    activate(0);
    if (finePointer.matches) {
      let targetX = .5, targetY = .5, currentX = .5, currentY = .5, frame = 0;
      const decorative = [photo, phone, action, reflection];
      const render = () => {
        currentX += (targetX - currentX) * .064;
        currentY += (targetY - currentY) * .064;
        const x = (currentX - .5) * 2, y = (currentY - .5) * 2;
        pin.style.setProperty('--dgw-av-x', (currentX * 100).toFixed(2) + '%');
        pin.style.setProperty('--dgw-av-y', (currentY * 100).toFixed(2) + '%');
        visual.style.transform = 'translate3d(' + (x * 9).toFixed(2) + 'px,' + (y * 6.8).toFixed(2) + 'px,0) rotateX(' + (-y * 3.55).toFixed(3) + 'deg) rotateY(' + (x * 4.25).toFixed(3) + 'deg)';
        decorative.forEach((element, index) => element && (element.style.translate = (x * (6 + index * 3.2) * (index % 2 ? -.72 : 1)).toFixed(2) + 'px ' + (y * (6 + index * 3.2) * .68 * (index % 2 ? -.72 : 1)).toFixed(2) + 'px'));
        frame = Math.abs(targetX - currentX) > .00045 || Math.abs(targetY - currentY) > .00045 ? requestAnimationFrame(render) : 0;
      };
      const start = () => frame ||= requestAnimationFrame(render);
      const enter = () => { pin.classList.add('is-dgw-pointer-active'); start(); };
      const move = event => { const bounds = pin.getBoundingClientRect(); targetX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)); targetY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)); start(); };
      const leave = () => { targetX = targetY = .5; pin.classList.remove('is-dgw-pointer-active'); start(); };
      pin.addEventListener('pointerenter', enter, {passive: true});
      pin.addEventListener('pointermove', move, {passive: true});
      pin.addEventListener('pointerleave', leave, {passive: true});
      modeCleanup(() => { pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); visual.removeAttribute('style'); decorative.forEach(element => element?.style.removeProperty('translate')); pin.classList.remove('is-dgw-pointer-active'); pin.style.removeProperty('--dgw-av-x'); pin.style.removeProperty('--dgw-av-y'); });
    }
    modeCleanup(() => { context.revert(); activate(0); });
  };
  const animateTechstarsDesktop = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const pin = techstars.querySelector('.dgw-techstars__pin');
    const mark = techstars.querySelector('.dgw-techstars__project-mark');
    const heading = techstars.querySelector('.dgw-techstars__heading');
    const units = [...techstars.querySelectorAll('.dgw-techstars__unit')];
    const browsers = [...techstars.querySelectorAll('.dgw-techstars__browser')];
    const copies = [...techstars.querySelectorAll('.dgw-techstars__copy')];
    const cta = techstars.querySelector('.dgw-techstars__cta-wrap');
    const spheres = [...techstars.querySelectorAll('.dgw-techstars__dg-sphere')];
    const accents = [...techstars.querySelectorAll('.dgw-techstars__accent-line')];
    const avenueBrowser = avenue.querySelector('.dgw-avenue__browser');
    const avenueImage = [...avenue.querySelectorAll('.dgw-avenue__screen-card img')].at(-1);
    const scrambleNodes = [...techstars.querySelectorAll('[data-dgw-ts-scramble]')];
    const originals = scrambleNodes.map(node => [node, node.innerHTML]);
    let scrambled = false, cancelled = false;
    const scramble = () => {
      if (scrambled || cancelled) return;
      scrambled = true;
      scrambleNodes.forEach((node, index) => {
        const final = node.textContent.trim(), characters = Array.from(final), begins = performance.now() + index * 90, duration = 680 + index * 60;
        const tick = now => {
          if (cancelled) return;
          const progress = Math.max(0, Math.min(1, (now - begins) / duration));
          const shown = Math.floor((1 - (1 - progress) ** 3) * characters.length);
          node.textContent = characters.map((character, position) => /\s|[.,·•:;!?—–\-]/u.test(character) || position < shown ? character : alphabet[Math.floor(Math.random() * alphabet.length)]).join('');
          if (progress < 1) requestAnimationFrame(tick); else node.textContent = final;
        };
        requestAnimationFrame(tick);
      });
    };
    const backdrop = Object.assign(document.createElement('div'), {className: 'dgw-techstars__transfer-bg'});
    const transfer = Object.assign(document.createElement('div'), {className: 'dgw-techstars__transfer'});
    const seam = Object.assign(document.createElement('i'), {className: 'dgw-techstars__transfer-seam'});
    [backdrop, transfer, seam].forEach(element => element.setAttribute('aria-hidden', 'true'));
    const createPortal = side => {
      const panel = Object.assign(document.createElement('div'), {className: 'dgw-techstars__transfer-panel dgw-techstars__transfer-panel--' + side});
      panel.innerHTML = '<div class="dgw-techstars__transfer-bar"><span class="dgw-techstars__transfer-dots"><i></i><i></i><i></i></span><span class="dgw-techstars__transfer-address">avenuethess.gr</span><span class="dgw-techstars__transfer-live">LIVE PROJECT</span></div><div class="dgw-techstars__transfer-screen"><div class="dgw-techstars__transfer-layer dgw-techstars__transfer-layer--avenue"></div><div class="dgw-techstars__transfer-layer dgw-techstars__transfer-layer--tech"></div></div>';
      return panel;
    };
    const portals = [createPortal('left'), createPortal('right')];
    transfer.append(...portals);
    document.body.append(backdrop, transfer, seam);
    const avenueLayers = portals.map(portal => portal.querySelector('.dgw-techstars__transfer-layer--avenue'));
    const techLayers = portals.map(portal => portal.querySelector('.dgw-techstars__transfer-layer--tech'));
    const addresses = portals.map(portal => portal.querySelector('.dgw-techstars__transfer-address'));
    const mediaSource = image => image?.currentSrc || image?.src || image?.getAttribute('src') || '';
    [...avenueLayers, ...techLayers].forEach((layer, index) => {
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'eager';
      image.decoding = 'async';
      image.src = index < 2 ? mediaSource(avenueImage) : mediaSource(browsers[index - 2]?.querySelector('img'));
      layer.append(image);
    });
    let geometry, handoff;
    const measure = () => {
      const source = avenueBrowser.getBoundingClientRect();
      const avenuePinTop = avenue.querySelector('.dgw-avenue__pin').getBoundingClientRect().top;
      const pinRect = pin.getBoundingClientRect();
      const targets = browsers.map(browser => { const rect = browser.getBoundingClientRect(); return {left: rect.left, top: rect.top - pinRect.top, width: rect.width, height: rect.height, radius: parseFloat(getComputedStyle(browser).borderTopLeftRadius) || 23}; });
      const sourceTop = source.top - Math.min(0, avenuePinTop);
      geometry = {source: {left: source.left, top: sourceTop, width: source.width, height: source.height, radius: parseFloat(getComputedStyle(avenueBrowser).borderTopLeftRadius) || 24, centerX: source.left + source.width / 2, centerY: sourceTop + source.height / 2}, targets};
      portals.forEach(portal => gsap.set(portal, {left: geometry.source.left, top: geometry.source.top, width: geometry.source.width, height: geometry.source.height, borderRadius: geometry.source.radius, rotationX: 0, rotationY: 0, scale: 1}));
      gsap.set(backdrop, {left: geometry.source.centerX, top: geometry.source.centerY});
    };
    const hideTransfer = () => gsap.set([transfer, backdrop, seam], {display: 'none', autoAlpha: 0, visibility: 'hidden'});
    const resetTransfer = () => {
      gsap.set([transfer, backdrop, seam], {display: 'block', pointerEvents: 'none'});
      gsap.set([transfer, backdrop], {autoAlpha: 1, visibility: 'visible'});
      gsap.set(backdrop, {scale: .001});
      gsap.set(portals[0], {opacity: 1, visibility: 'visible', scaleX: 1});
      gsap.set(portals[1], {opacity: 0, visibility: 'visible', scaleX: .88, transformOrigin: '0% 50%'});
      gsap.set(avenueLayers, {opacity: 1});
      gsap.set(techLayers, {opacity: 0});
      gsap.set(seam, {autoAlpha: 0, scaleY: .05});
      addresses.forEach(address => address.textContent = 'avenuethess.gr');
    };
    const completeReverse = () => {
      if (handoff?.isActive || handoff?.progress > .0005) return;
      gsap.set(avenueBrowser, {autoAlpha: 1});
      gsap.set(units, {autoAlpha: 0});
      hideTransfer();
    };
    const context = gsap.context(() => {
      gsap.set([mark, heading, ...units, ...copies, cta], {autoAlpha: 0});
      measure();
      resetTransfer();
      hideTransfer();
      const bridge = gsap.timeline({paused: true, defaults: {ease: 'none'}})
        .to(backdrop, {scale: 1, duration: 1, ease: 'power2.inOut'}, 0)
        .to(portals[1], {opacity: 1, scaleX: 1, duration: .34, ease: 'power2.inOut'}, .18)
        .to(seam, {autoAlpha: 1, visibility: 'visible', scaleY: 1, duration: .18, ease: 'power2.inOut'}, .12)
        .to(portals[0], {left: () => geometry.targets[0].left, top: () => geometry.targets[0].top, width: () => geometry.targets[0].width, height: () => geometry.targets[0].height, borderRadius: () => geometry.targets[0].radius, rotationY: -3.2, rotationX: 1, duration: .76, ease: 'power3.inOut'}, .2)
        .to(portals[1], {left: () => geometry.targets[1].left, top: () => geometry.targets[1].top, width: () => geometry.targets[1].width, height: () => geometry.targets[1].height, borderRadius: () => geometry.targets[1].radius, rotationY: 3.2, rotationX: 1, duration: .76, ease: 'power3.inOut'}, .2)
        .to(seam, {autoAlpha: 0, scaleY: .28, duration: .16, ease: 'power2.inOut'}, .82)
        .to(avenueLayers, {opacity: 0, duration: .54, ease: 'power2.inOut'}, .34)
        .to(techLayers, {opacity: 1, duration: .54, ease: 'power2.inOut'}, .34)
        .to(addresses, {opacity: 0, duration: .11, ease: 'power2.in', onComplete: () => { addresses[0].textContent = 'swthessaloniki.com'; addresses[1].textContent = 'swthessaloniki.com/agenda'; }, onReverseComplete: () => addresses.forEach(address => address.textContent = 'avenuethess.gr')}, .47)
        .to(addresses, {opacity: 1, duration: .13, ease: 'power2.out'}, .58)
        .to(portals, {rotationX: 0, rotationY: 0, duration: .25, ease: 'power2.inOut'}, .69)
        .to(units, {autoAlpha: 1, y: 0, scale: 1, filter: 'none', duration: .18, ease: 'power2.inOut'}, .8)
        .to(portals, {opacity: 0, duration: .17, ease: 'power2.inOut'}, .83);
      bridge.eventCallback('onReverseComplete', completeReverse);
      handoff = ScrollTrigger.create({trigger: techstars, start: 'top bottom', end: 'top top', scrub: 1.42, animation: bridge, invalidateOnRefresh: true, refreshPriority: 1, onRefresh: self => { measure(); bridge.invalidate().progress(self.progress, true); }, onEnter: () => { measure(); resetTransfer(); gsap.set(avenueBrowser, {autoAlpha: 0}); gsap.set(units, {autoAlpha: 0}); }, onLeave: () => { gsap.set(units, {autoAlpha: 1}); hideTransfer(); }, onEnterBack: () => { measure(); resetTransfer(); bridge.progress(1, true); gsap.set(units, {autoAlpha: 1}); gsap.set(avenueBrowser, {autoAlpha: 0}); }, onLeaveBack: completeReverse});
      const sequence = gsap.timeline({paused: true})
        .set(units, {autoAlpha: 1}, 0)
        .fromTo(mark, {y: -12}, {autoAlpha: 1, y: 0, duration: .18, ease: 'power2.out'}, .02)
        .fromTo(heading, {y: 22, filter: 'blur(8px)'}, {autoAlpha: 1, y: 0, filter: 'none', duration: .3, ease: 'power3.out'}, .06)
        .fromTo(copies, {y: 20, filter: 'blur(6px)'}, {autoAlpha: 1, y: 0, filter: 'none', duration: .28, stagger: .08, ease: 'power3.out'}, .23)
        .fromTo(cta, {y: 14}, {autoAlpha: 1, y: 0, duration: .25, ease: 'power2.out'}, .36)
        .to({}, {duration: .64}, .52);
      ScrollTrigger.create({trigger: techstars, start: 'top top', end: 'bottom bottom', scrub: 1.05, animation: sequence, invalidateOnRefresh: true, onEnter: scramble, onEnterBack: scramble});
    }, techstars);
    if (finePointer.matches) {
      let targetX = .5, targetY = .5, currentX = .5, currentY = .5, frame = 0;
      const movers = [...units, ...spheres, ...accents];
      const render = () => {
        currentX += (targetX - currentX) * .064;
        currentY += (targetY - currentY) * .064;
        const x = (currentX - .5) * 2, y = (currentY - .5) * 2;
        pin.style.setProperty('--dgw-ts-x', (currentX * 100).toFixed(2) + '%');
        pin.style.setProperty('--dgw-ts-y', (currentY * 100).toFixed(2) + '%');
        movers.forEach((element, index) => element.style.translate = (x * (5 + index * 1.7) * (index % 2 ? -.8 : 1)).toFixed(2) + 'px ' + (y * (4 + index * 1.4) * (index % 2 ? -.7 : 1)).toFixed(2) + 'px');
        frame = Math.abs(targetX - currentX) > .00045 || Math.abs(targetY - currentY) > .00045 ? requestAnimationFrame(render) : 0;
      };
      const start = () => frame ||= requestAnimationFrame(render);
      const enter = () => { pin.classList.add('is-dgw-pointer-active'); start(); };
      const move = event => { const bounds = pin.getBoundingClientRect(); targetX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)); targetY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)); start(); };
      const leave = () => { targetX = targetY = .5; pin.classList.remove('is-dgw-pointer-active'); start(); };
      pin.addEventListener('pointerenter', enter, {passive: true});
      pin.addEventListener('pointermove', move, {passive: true});
      pin.addEventListener('pointerleave', leave, {passive: true});
      modeCleanup(() => { pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); movers.forEach(element => element.style.removeProperty('translate')); pin.classList.remove('is-dgw-pointer-active'); pin.style.removeProperty('--dgw-ts-x'); pin.style.removeProperty('--dgw-ts-y'); });
    }
    modeCleanup(() => { cancelled = true; originals.forEach(([node, markup]) => node.innerHTML = markup); context.revert(); [backdrop, transfer, seam].forEach(element => element.remove()); });
  };
  const animateServicesDesktop = () => {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const pin = services.querySelector('.dgw-services__pin');
    const canvas = services.querySelector('.dgw-services__canvas');
    const intro = services.querySelector('.dgw-services__intro');
    const cards = [...services.querySelectorAll('.dgw-services__card')];
    const [cms, api, performanceCard] = cards;
    const icons = cards.map(card => card.querySelector('.dgw-services__icon'));
    const cmsSvg = icons[0].querySelector('svg');
    const cmsOrbit = icons[0].querySelector('.dg-cms-orbit');
    const [cmsSurface, cmsBody, cmsHandle, cmsDot, cmsRing] = [...cmsSvg.children].filter(element => element.matches('path,circle'));
    const apiSvg = icons[1].querySelector('svg');
    const apiLines = [...apiSvg.children].find(element => element.matches('path'));
    const apiNodes = [...apiSvg.children].filter(element => element.matches('rect'));
    const apiNodeCenters = apiNodes.map(node => [node, +node.getAttribute('x') + +node.getAttribute('width') / 2, +node.getAttribute('y') + +node.getAttribute('height') / 2]);
    const apiCore = [...apiSvg.children].find(element => element.matches('g'));
    const apiText = apiSvg.querySelector('text');
    const routePath = services.querySelector('.dgw-services__route-guide');
    const routePaths = [...services.querySelectorAll('.dgw-services__route-guide,.dgw-services__route-glow,.dgw-services__route-base,.dgw-services__route-reflection,.dgw-services__route-progress')];
    const desktopRouteD = routePath.getAttribute('d');
    const laptopRouteD = 'M1320 900 C1160 900 1010 900 860 900 C790 900 740 960 740 1050 C740 1170 700 1260 620 1320 C550 1380 300 1370 90 1360 C10 1387 -45 1430 -50 1510 C-60 1660 -20 1790 80 1860 C250 1975 520 1995 700 1985 C750 1980 780 1920 830 1920 C960 1920 1120 1920 1300 1920';
    routePaths.forEach(path => path.setAttribute('d', laptop.matches ? laptopRouteD : desktopRouteD));
    const routeVisuals = [...services.querySelectorAll('.dgw-services__route-glow,.dgw-services__route-base,.dgw-services__route-reflection')];
    const ball = services.querySelector('.dgw-services__ball');
    const ballImage = ball.querySelector('img');
    const gauge = services.querySelector('.dgw-services__gauge-progress');
    const needle = services.querySelector('.dgw-services__gauge-needle');
    const techPin = techstars.querySelector('.dgw-techstars__pin');
    const routeLength = routePath.getTotalLength();
    const gaugeLength = gauge.getTotalLength();
    const routeSamples = Array.from({length: 1401}, (_, index) => routePath.getPointAtLength(routeLength * index / 1400));
    const fillSamples = Array.from({length: 1201}, (_, index) => routePath.getPointAtLength(routeLength * index / 1200));
    const trailSteps = 700;
    const trailPoints = routeSamples.filter((point, index) => index % 2 === 0).map(point => point.x.toFixed(2) + ' ' + point.y.toFixed(2));
    const trailPath = 'M' + trailPoints.join(' L');
    let trailEnd = 1;
    const trailEnds = trailPoints.map((point, index) => { trailEnd += point.length + (index ? 2 : 0); return trailEnd; });
    let drawnTrailStep = -1;
    const routeBox = routePath.ownerSVGElement.viewBox.baseVal;
    const routeState = {value: 0};
    const fills = cards.map(card => card.querySelector('.dgw-services__fill'));
    const defaultFillWindows = [[0, .2], [.48, .7], [.86, 1]];
    const minimumFillSpans = [.08, .1, .14];
    let fillWindows = defaultFillWindows.map(window => [...window]);
    let iconStops = [.1, .43];
    const measureFillWindows = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      fillWindows = cards.map((card, index) => {
        const left = card.offsetLeft, top = card.offsetTop, right = left + card.offsetWidth, bottom = top + card.offsetHeight;
        let start = 1, end = 0;
        for (let step = 0; step <= 1200; step++) {
          const progress = step / 1200, point = fillSamples[step];
          const x = point.x / routeBox.width * width, y = point.y / routeBox.height * height;
          if (x >= left && x <= right && y >= top && y <= bottom) { start = Math.min(start, progress); end = progress; }
        }
        return end > start ? [start, Math.min(1, Math.max(end, start + minimumFillSpans[index]))] : defaultFillWindows[index];
      });
    };
    const measureIconStops = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      iconStops = icons.slice(0, 2).map((icon, index) => {
        const centerX = cards[index].offsetLeft + icon.offsetLeft + icon.offsetWidth / 2;
        const centerY = cards[index].offsetTop + icon.offsetTop;
        const reach = (Math.max(icon.offsetWidth, icon.offsetHeight) + ball.offsetWidth) / 2;
        let hit = null, closest = iconStops[index], closestDistance = Infinity;
        for (let step = 0; step <= 1400; step++) {
          const progress = step / 1400, point = routeSamples[step];
          const x = point.x / routeBox.width * width, y = point.y / routeBox.height * height;
          const distance = Math.hypot(x - centerX, y - centerY);
          if (distance < closestDistance) { closestDistance = distance; closest = progress; }
          if (hit === null && distance <= reach) hit = progress;
        }
        return hit ?? closest;
      });
    };
    const measureInteractions = () => { measureFillWindows(); measureIconStops(); };
    const syncCardFill = () => fills.forEach((fill, index) => { const [start, end] = fillWindows[index]; const progress = Math.max(0, Math.min(1, (routeState.value - start) / Math.max(.001, end - start))); const inset = `${(1 - progress) * 100}%`; gsap.set(fill, {opacity: progress ? 1 : 0, clipPath: index < 2 ? `inset(0 0 0 ${inset})` : `inset(0 ${inset} 0 0)`}); gsap.set(cards[index], {color: progress > .16 ? '#fff' : '#211823'}); });
    const easeOut = gsap.parseEase('power3.out');
    const accelerate = gsap.parseEase('power2.in');
    const cmsBodyLength = cmsBody.getTotalLength(), cmsHandleLength = cmsHandle.getTotalLength();
    const syncIconBuild = () => {
      const bag = clamp((routeState.value - iconStops[0]) / .075);
      const surface = easeOut(clamp(bag / .3));
      const body = easeOut(clamp((bag - .08) / .55));
      const handle = easeOut(clamp((bag - .32) / .43));
      const details = easeOut(clamp((bag - .7) / .3));
      gsap.set(cmsOrbit, {opacity: surface, scale: .45 + surface * .55});
      gsap.set(cmsSurface, {opacity: surface, scale: .4 + surface * .6, transformOrigin: '50% 50%'});
      gsap.set(cmsBody, {strokeDasharray: cmsBodyLength, strokeDashoffset: cmsBodyLength * (1 - body), fillOpacity: body});
      gsap.set(cmsHandle, {strokeDasharray: cmsHandleLength, strokeDashoffset: cmsHandleLength * (1 - handle)});
      gsap.set([cmsDot, cmsRing], {opacity: details, scale: details, transformOrigin: '50% 50%'});
      const apiProgress = clamp((routeState.value - iconStops[1]) / .075);
      const nodesProgress = easeOut(apiProgress);
      apiNodeCenters.forEach(([node, centerX, centerY]) => {
        gsap.set(node, {x: (80 - centerX) * (1 - nodesProgress), y: (80 - centerY) * (1 - nodesProgress), opacity: clamp(apiProgress * 4), scale: .35 + nodesProgress * .65, transformOrigin: '50% 50%'});
      });
      const connections = easeOut(clamp((apiProgress - .12) / .78));
      gsap.set(apiLines, {opacity: connections, clipPath: `circle(${connections * 72}% at 50% 50%)`});
      gsap.set([apiCore, apiText], {scale: 1 + Math.sin(apiProgress * Math.PI) * .12, transformOrigin: '50% 50%'});
    };
    const syncSpeedometer = () => {
      const start = fillWindows[2][0], duration = Math.max(.001, Math.min(.065, 1 - start));
      const speed = accelerate(clamp((routeState.value - start) / duration));
      gsap.set(gauge, {strokeDasharray: gaugeLength, strokeDashoffset: gaugeLength * (1 - speed)});
      gsap.set(needle, {rotation: -120 + speed * 240, svgOrigin: '60 60'});
    };
    const syncTrail = () => {
      const step = Math.floor(routeState.value * trailSteps);
      if (step === drawnTrailStep) return;
      drawnTrailStep = step;
      const trail = trailPath.slice(0, trailEnds[step]);
      routeVisuals.forEach(path => path.setAttribute('d', trail));
    };
    const placeBall = () => {
      const point = routePath.getPointAtLength(routeLength * routeState.value);
      gsap.set(ball, {left: point.x / 14 + '%', top: point.y / 25 + '%'});
      gsap.set(ballImage, {rotation: routeState.value * 2520});
      syncTrail();
      syncCardFill();
      syncIconBuild();
      syncSpeedometer();
    };
    const context = gsap.context(() => {
      measureInteractions();
      syncTrail();
      gsap.set(gauge, {strokeDasharray: gaugeLength, strokeDashoffset: gaugeLength});
      gsap.set(needle, {rotation: -120, svgOrigin: '60 60'});
      gsap.set(cards, {autoAlpha: 0, y: 38, scale: .965, filter: 'blur(8px)', color: '#211823'});
      gsap.set(fills, {opacity: 0, clipPath: 'circle(0 at 50% 50%)'});
      gsap.set(intro, {autoAlpha: 0, y: 30, filter: 'blur(8px)'});
      gsap.set(ball, {autoAlpha: 0, scale: .62});
      placeBall();
      const fold = gsap.timeline({paused: true})
        .fromTo(techPin, {rotationX: 0, yPercent: 0, scale: 1}, {rotationX: -11, yPercent: -9, scale: .955, transformOrigin: '50% 100%', duration: 1, ease: 'power2.inOut'}, 0)
        .fromTo(pin, {rotationX: 3, yPercent: 7, scale: .982}, {rotationX: 0, yPercent: 0, scale: 1, transformOrigin: '50% 0%', duration: 1, ease: 'power2.inOut'}, 0);
      ScrollTrigger.create({trigger: services, start: 'top bottom', end: 'top top', scrub: 1.15, animation: fold, invalidateOnRefresh: true});
      const sequence = gsap.timeline({paused: true})
        .to(canvas, {y: () => -Math.max(0, canvas.offsetHeight - innerHeight), duration: 5.8, ease: 'none'}, 0)
        .to(routeState, {value: 1, duration: 5.3, ease: 'none', onUpdate: placeBall}, .24)
        .to(intro, {autoAlpha: 1, y: 0, filter: 'none', duration: .38, ease: 'power3.out'}, .04)
        .to(cms, {autoAlpha: 1, y: 0, scale: 1, filter: 'none', duration: .42, ease: 'power3.out'}, .12)
        .to(ball, {autoAlpha: 1, scale: 1, duration: .34, ease: 'back.out(1.7)'}, .28)
        .to(api, {autoAlpha: 1, y: 0, scale: 1, filter: 'none', duration: .46, ease: 'power3.out'}, 1.86)
        .to(performanceCard, {autoAlpha: 1, y: 0, scale: 1, filter: 'none', duration: .46, ease: 'power3.out'}, 3.78)
        .to({}, {duration: .55}, 5.25);
      ScrollTrigger.create({trigger: services, start: 'top top', end: 'bottom bottom', scrub: 1.35, animation: sequence, invalidateOnRefresh: true, onRefresh: self => { measureInteractions(); sequence.progress(self.progress, true); }});
    }, services);
    if (finePointer.matches) {
      let frame = 0, targetX = .5, targetY = .38, currentX = .5, currentY = .38;
      const render = () => {
        currentX += (targetX - currentX) * .07;
        currentY += (targetY - currentY) * .07;
        pin.style.setProperty('--dgw-sv-x', (currentX * 100).toFixed(2) + '%');
        pin.style.setProperty('--dgw-sv-y', (currentY * 100).toFixed(2) + '%');
        frame = Math.abs(targetX - currentX) > .0005 || Math.abs(targetY - currentY) > .0005 ? requestAnimationFrame(render) : 0;
      };
      const start = () => frame ||= requestAnimationFrame(render);
      const enter = () => { pin.classList.add('is-dgw-pointer-active'); start(); };
      const move = event => { const bounds = pin.getBoundingClientRect(); targetX = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)); targetY = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)); start(); };
      const leave = () => { targetX = .5; targetY = .38; pin.classList.remove('is-dgw-pointer-active'); start(); };
      pin.addEventListener('pointerenter', enter, {passive: true});
      pin.addEventListener('pointermove', move, {passive: true});
      pin.addEventListener('pointerleave', leave, {passive: true});
      modeCleanup(() => { pin.removeEventListener('pointerenter', enter); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame); pin.classList.remove('is-dgw-pointer-active'); pin.style.removeProperty('--dgw-sv-x'); pin.style.removeProperty('--dgw-sv-y'); });
    }
    modeCleanup(() => { context.revert(); routeState.value = 0; drawnTrailStep = -1; routePaths.forEach(path => path.setAttribute('d', desktopRouteD)); [ball, ...routeVisuals, gauge, needle, ballImage, cmsOrbit, cmsSurface, cmsBody, cmsHandle, cmsDot, cmsRing, apiLines, apiCore, apiText, ...apiNodes].forEach(element => element.removeAttribute('style')); });
  };
  const manageVideo = () => {
    const video = hero.querySelector('[data-dgw-managed-video]');
    if (!video) return;
    let heroIsVisible = true;
    const sync = () => {
      if (document.hidden || reduced.matches || !heroIsVisible) video.pause?.();
      else video.play?.()?.catch?.(() => {});
    };
    const observer = window.IntersectionObserver ? new IntersectionObserver(entries => { heroIsVisible = entries.some(entry => entry.isIntersecting); sync(); }, {threshold: .05}) : null;
    observer?.observe(hero);
    listen(document, 'visibilitychange', sync);
    listen(reduced, 'change', sync);
    sync();
    return () => { observer?.disconnect(); video.pause?.(); };
  };
  const revealStaticFallback = () => {
    const style = document.createElement('style');
    style.dataset.dgwAnimationFallback = '';
    const sources = [...document.querySelectorAll('style[data-dgw-web-page-style],style[data-dgw-sugartia-style]')];
    style.textContent = sources.flatMap(source => [...source.sheet.cssRules]
      .filter(rule => rule.type === CSSRule.MEDIA_RULE && /max-width:\s*1033px/.test(rule.conditionText))
      .flatMap(rule => [...rule.cssRules].map(item => item.cssText))).join('\n');
    document.head.append(style);
    sections.forEach(section => section.classList.add('is-dgw-reduced-motion'));
    modeCleanup(() => { style.remove(); syncMotion(); });
    revealSugartiaResponsive(); revealResponsive();
    revealSection(avenue, '[data-dgw-av-reveal]'); revealSection(techstars, '[data-dgw-ts-reveal]'); revealSection(services, '[data-dgw-sv-reveal]');
  };
  const mount = async () => {
    const token = ++modeToken;
    clearMode();
    if (tablet.matches || reduced.matches) { revealSugartiaResponsive(); revealResponsive(); revealSection(avenue, '[data-dgw-av-reveal]'); revealSection(techstars, '[data-dgw-ts-reveal]'); revealSection(services, '[data-dgw-sv-reveal]'); return; }
    try { await loadLibraries(); }
    catch (error) { if (token === modeToken && hero.isConnected) revealStaticFallback(); console.warn('DigiGlow Web Development animations are unavailable', error); return; }
    if (token !== modeToken || !hero.isConnected) return;
    scrambleTitle();
    animateDesktop();
    animateAvenueDesktop();
    animateSugartiaDesktop();
    animateTechstarsDesktop();
    animateServicesDesktop();
  };
  const stopCursor = mountOrbCursor();
  const stopVideo = manageVideo();
  const destroy = () => { destroyed = true; cancelAnimationFrame(refreshFrame); modeToken += 1; clearMode(); stopCursor?.(); stopVideo?.(); mainController.abort(); sections.forEach(section => section.classList.remove('is-dgw-reduced-motion')); };
  window.DGWWebPage = {destroy, mount};
  listen(tablet, 'change', mount);
  listen(laptop, 'change', mount);
  listen(reduced, 'change', () => { syncMotion(); mount(); });
  listen(finePointer, 'change', mount);
  document.fonts?.ready.then(scheduleRefresh);
  listen(window, 'load', scheduleRefresh, {once: true});
  syncMotion();
  mount();
})();

