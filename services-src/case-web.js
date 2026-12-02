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
