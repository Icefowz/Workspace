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
