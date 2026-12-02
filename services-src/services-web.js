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
