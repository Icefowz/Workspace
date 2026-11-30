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
    const portals = [];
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
      ScrollTrigger.create({trigger: section, start: 'top top', end: 'bottom bottom', scrub: 1.1, animation: master, invalidateOnRefresh: true});
      activate(0);

      /* bridge: the hero card flies into this section's browser while the hero scrolls away */
      const source = hero && hero.querySelector('.dgw-web-hero__video-card');
      if (source) {
        const backdrop = document.createElement('div');
        backdrop.className = 'dgw-sugartia-backdrop'; backdrop.setAttribute('aria-hidden', 'true');
        const backdropIncoming = document.createElement('div'); backdropIncoming.style.cssText = 'position:absolute;inset:0;opacity:0';
        backdrop.append(backdropIncoming); document.body.append(backdrop); portals.push(backdrop);
        const portal = document.createElement('div'); portal.className = 'dgw-sugartia-transfer'; portal.setAttribute('aria-hidden', 'true');
        const copy = browser.cloneNode(true);
        copy.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
        copy.inert = true;
        copy.querySelectorAll('.dg-case__screen-card').forEach((card, i) => { card.style.cssText = 'opacity:' + (i === 0 ? 1 : 0) + ';visibility:' + (i === 0 ? 'visible' : 'hidden') + ';transform:none'; });
        copy.querySelectorAll('img').forEach(image => { image.loading = 'eager'; image.classList.add('is-loaded'); });
        portal.append(copy);
        const layer = source.cloneNode(true);
        layer.className = 'dgw-sugartia-transfer__incoming';
        layer.removeAttribute('style');
        layer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:1;transform:none;border-radius:inherit;overflow:hidden';
        layer.querySelectorAll('.dgw-web-hero__video-badge, .dgw-web-hero__video-caption').forEach(node => node.remove());
        portal.append(layer); document.body.append(portal); portals.push(portal);
        let geometry, instance;
        const measure = () => {
          const a = source.getBoundingClientRect(), b = browser.getBoundingClientRect();
          geometry = {
            a: {left: a.left, top: a.top - hero.getBoundingClientRect().top, width: a.width, height: a.height, borderRadius: getComputedStyle(source).borderTopLeftRadius},
            b: {left: b.left, top: b.top - pin.getBoundingClientRect().top, width: b.width, height: b.height, borderRadius: getComputedStyle(browser).borderTopLeftRadius}
          };
          backdrop.style.background = getComputedStyle(hero).background;
          backdropIncoming.style.background = getComputedStyle(pin).background;
        };
        measure();
        const hide = () => gsap.set([portal, backdrop], {autoAlpha: 0, display: 'none'});
        const timeline = gsap.timeline({paused: true, defaults: {ease: 'none'}})
          .fromTo(portal, {...geometry.a, autoAlpha: 1}, {...geometry.b, autoAlpha: 1, duration: 1, ease: 'power3.inOut', immediateRender: false}, 0);
        const move = timeline.getChildren()[0];
        Object.keys(geometry.b).forEach(key => { move.vars[key] = () => geometry.b[key]; move.vars.startAt[key] = () => geometry.a[key]; });
        timeline.to(layer, {opacity: 0, duration: .42, ease: 'power2.inOut'}, .34);
        const sync = self => {
          const p = self.progress;
          if (p <= 0 || p >= 1) { hide(); gsap.set(source, {autoAlpha: p >= 1 ? 0 : 1}); gsap.set(browser, {autoAlpha: p >= 1 ? 1 : 0}); return; }
          gsap.set(portal, {display: 'block', visibility: 'visible', opacity: 1});
          gsap.set(backdrop, {display: 'block', visibility: 'visible', opacity: Math.min(1, p * 10, (1 - p) * 10)});
          gsap.set(backdropIncoming, {opacity: p});
          gsap.set([source, browser], {autoAlpha: 0});
        };
        instance = ScrollTrigger.create({trigger: section, start: 'top bottom', end: 'top top', scrub: 1.1, animation: timeline, invalidateOnRefresh: true,
          onRefresh: self => { measure(); timeline.invalidate().progress(self.progress, true); sync(self); },
          onEnter: () => { measure(); timeline.invalidate(); },
          onUpdate: sync, onLeave: self => { timeline.progress(1); sync(self); }, onLeaveBack: self => { timeline.progress(0); sync(self); }
        });
        timeline.eventCallback('onUpdate', () => { if (instance && !instance.isActive) hide(); });
        hide();
      }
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
    later(() => { disposed = true; pending.forEach(cancelAnimationFrame); context.revert(); portals.forEach(p => p.remove()); originalText.forEach((text, node) => node.textContent = text); stories.forEach(story => { story.inert = false; story.classList.remove('is-active'); }); dots.forEach(dot => dot.classList.remove('is-active')); });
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
  reduced.addEventListener('change', mount);
  finePointer.addEventListener('change', mount);
  window.addEventListener('load', () => window.ScrollTrigger?.refresh(), {once: true});
  mount();
})();
