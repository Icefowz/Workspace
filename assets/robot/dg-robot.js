/* DigiGlow robot: a real 3D robot (Three.js) built in code from 3D shapes, modelled on the DigiGlow robot drawing:
   glossy white head with a dark screen visor (the face is drawn on that screen), cyan ear rings, lime and red antennas,
   white body with a play button screen, navy hands, big shoes, and coloured cubes orbiting around it.

   Faces / states:  idle (blinks, looks at the cursor) · focus (looks at the field being typed in)
                    happy (cursor on the send button: ^ ^ eyes, big smile, waves) · worried (missing field)
                    celebrate (form sent: jumps and spins, cubes speed up)

   Use:  import { mountRobot } from 'assets/robot/dg-robot.js';
         const robot = await mountRobot(element, { form: formElement });   // form is optional
         robot.set('happy');                                                 // or drive it yourself

   Speed: Three.js loads only when the robot comes near the screen, it draws only while on screen and the tab is visible,
   pixel ratio is capped, and with "reduce motion" it does not move (the face still changes). */

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

export function mountRobot(host, opts = {}) {
  return new Promise((resolve) => {
    const start = async () => resolve(await build(host, opts));
    if (!('IntersectionObserver' in window)) { start(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '300px' });
    io.observe(host);
  });
}

async function build(host, opts) {
  const T = await import(THREE_URL);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- renderer, camera, lights ---------- */
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.85, 12.6);
  camera.lookAt(0, 0.55, 0);

  scene.add(new T.HemisphereLight(0xffffff, 0x3a1030, 1.15));
  const key = new T.DirectionalLight(0xffffff, 2.3); key.position.set(3, 5, 6); scene.add(key);
  const rimPink = new T.DirectionalLight(0xff4fae, 1.6); rimPink.position.set(-6, 2, -3); scene.add(rimPink);
  const rimCyan = new T.DirectionalLight(0x5ff2ff, 1.1); rimCyan.position.set(6, 1, -4); scene.add(rimCyan);
  const fill = new T.DirectionalLight(0xffffff, 0.5); fill.position.set(-4, -2, 5); scene.add(fill);

  /* ---------- materials ---------- */
  const white = new T.MeshPhysicalMaterial({ color: 0xf3f4f8, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
  const grey = new T.MeshPhysicalMaterial({ color: 0xc9ccd6, roughness: 0.35, clearcoat: 0.6 });
  const navy = new T.MeshPhysicalMaterial({ color: 0x1d2142, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const glow = (c, i = 1.6) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3 });
  const cyan = glow(0x29e3ff, 1.5), pink = glow(0xff2fb3, 1.3), lime = glow(0x9be22d, 0.9), red = glow(0xff4a1c, 1.2);
  const limeFlat = new T.MeshPhysicalMaterial({ color: 0xa6e832, roughness: 0.35, clearcoat: 0.8 });
  const outline = new T.MeshBasicMaterial({ color: 0x15122a, side: T.BackSide });

  /* cartoon outline: a slightly bigger dark copy seen from inside (inverted hull), like the black lines of the drawing */
  const lined = (mesh, s = 1.045) => { const o = new T.Mesh(mesh.geometry, outline); o.scale.setScalar(s); mesh.add(o); return mesh; };
  const mesh = (geo, mat, line = true) => (line ? lined(new T.Mesh(geo, mat)) : new T.Mesh(geo, mat));

  /* ---------- robot ---------- */
  const robot = new T.Group();
  scene.add(robot);

  /* head */
  const head = new T.Group();
  head.position.set(0, 1.45, 0);
  robot.add(head);
  const skull = mesh(new T.SphereGeometry(1.25, 48, 32), white);
  skull.scale.set(1.12, 0.95, 1);
  head.add(skull);
  /* lime patch on the top of the head */
  const cap = new T.Mesh(new T.SphereGeometry(1.258, 40, 12, Math.PI / 2 - 0.55, 1.1, 0.12, 0.42), limeFlat);
  cap.scale.copy(skull.scale);
  head.add(cap);

  /* the visor (dark glossy screen) and the face drawn on it */
  const visorGeo = (r) => new T.SphereGeometry(r, 48, 24, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.5, 1.02);
  const shape = document.createElement('canvas'); shape.width = 384; shape.height = 256;
  {
    const g = shape.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256); grd.addColorStop(0, '#1c2350'); grd.addColorStop(1, '#070a1f');
    g.fillStyle = grd; roundRect(g, 8, 10, 368, 236, 92); g.fill();
  }
  const visorTex = new T.CanvasTexture(shape); visorTex.colorSpace = T.SRGBColorSpace;
  const visor = new T.Mesh(visorGeo(1.262), new T.MeshPhysicalMaterial({ map: visorTex, transparent: true, alphaTest: 0.5, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 }));
  visor.scale.copy(skull.scale);
  head.add(visor);
  const rim = new T.Mesh(visorGeo(1.259), outline); rim.scale.set(skull.scale.x * 1.03, skull.scale.y * 1.05, 1);
  head.add(rim);
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = 384; faceCanvas.height = 256;
  const faceTex = new T.CanvasTexture(faceCanvas); faceTex.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(visorGeo(1.27), new T.MeshBasicMaterial({ map: faceTex, transparent: true, toneMapped: false, depthWrite: false }));
  face.scale.copy(skull.scale);
  head.add(face);

  /* ear rings (headphones) */
  for (const side of [-1, 1]) {
    const ear = new T.Group();
    ear.position.set(side * 1.36, -0.02, 0);
    ear.rotation.z = Math.PI / 2;
    ear.add(mesh(new T.CylinderGeometry(0.42, 0.42, 0.34, 32), grey));
    const ring = new T.Mesh(new T.TorusGeometry(0.3, 0.075, 16, 40), cyan);
    ring.rotation.x = Math.PI / 2; ring.position.y = side * -0.18;
    ear.add(ring);
    head.add(ear);
  }

  /* antennas with glowing balls */
  const antennas = [];
  for (const [side, mat] of [[-1, lime], [1, red]]) {
    const a = new T.Group();
    a.position.set(side * 0.5, 1.0, 0.05);
    a.rotation.z = side * -0.38;
    const stick = mesh(new T.CylinderGeometry(0.045, 0.06, 0.62, 12), navy);
    stick.position.y = 0.31;
    a.add(stick);
    const ball = mesh(new T.SphereGeometry(0.17, 24, 16), mat);
    ball.position.y = 0.7;
    a.add(ball);
    head.add(a);
    antennas.push({ a, ball, mat });
  }

  /* neck and body */
  const neck = mesh(new T.CylinderGeometry(0.3, 0.36, 0.4, 24), navy);
  neck.position.set(0, 0.42, 0);
  robot.add(neck);
  const torso = mesh(new T.SphereGeometry(0.95, 40, 28), white);
  torso.scale.set(0.92, 0.95, 0.8);
  torso.position.y = -0.35;
  robot.add(torso);
  /* lime ring on the chest and the play button screen */
  const chestRing = new T.Mesh(new T.TorusGeometry(0.62, 0.035, 10, 48, Math.PI * 1.1), limeFlat);
  chestRing.position.set(0, -0.62, 0.42); chestRing.rotation.set(0.35, 0, Math.PI * 0.95);
  robot.add(chestRing);
  const chestCanvas = document.createElement('canvas'); chestCanvas.width = 256; chestCanvas.height = 160;
  {
    const g = chestCanvas.getContext('2d');
    g.fillStyle = '#15122a'; roundRect(g, 0, 0, 256, 160, 70); g.fill();
    g.fillStyle = '#1d2142'; roundRect(g, 10, 10, 236, 140, 62); g.fill();
    const tg = g.createLinearGradient(100, 40, 170, 120); tg.addColorStop(0, '#29e3ff'); tg.addColorStop(0.5, '#ff2fb3'); tg.addColorStop(1, '#ffb21e');
    g.fillStyle = tg; g.beginPath(); g.moveTo(108, 44); g.lineTo(176, 80); g.lineTo(108, 116); g.closePath(); g.fill();
  }
  const chestTex = new T.CanvasTexture(chestCanvas); chestTex.colorSpace = T.SRGBColorSpace;
  const chest = new T.Mesh(new T.SphereGeometry(0.97, 32, 16, Math.PI / 2 - 0.36, 0.72, Math.PI / 2 - 0.16, 0.42), new T.MeshBasicMaterial({ map: chestTex, transparent: true, toneMapped: false }));
  chest.scale.copy(torso.scale); chest.position.copy(torso.position); chest.rotation.y = 0.18;
  robot.add(chest);

  /* arms: a pivot at the shoulder, white upper arm, navy hand */
  const arm = (side) => {
    const pivot = new T.Group();
    pivot.position.set(side * 0.78, -0.05, 0);
    const upper = mesh(new T.CapsuleGeometry(0.2, 0.45, 8, 16), white);
    upper.position.y = -0.38;
    pivot.add(upper);
    const hand = mesh(new T.SphereGeometry(0.27, 24, 16), navy);
    hand.scale.set(1, 1.1, 0.9);
    hand.position.y = -0.82;
    pivot.add(hand);
    robot.add(pivot);
    return pivot;
  };
  const armL = arm(-1), armR = arm(1);   /* L = viewer's left */

  /* legs and big shoes */
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * 0.4, -1.05, 0);
    const thigh = mesh(new T.CapsuleGeometry(0.22, 0.35, 8, 16), white);
    thigh.position.y = -0.3;
    leg.add(thigh);
    const shoe = mesh(new T.SphereGeometry(0.42, 32, 20), white);
    shoe.scale.set(0.95, 0.62, 1.25);
    shoe.position.set(0, -0.78, 0.12);
    leg.add(shoe);
    const sole = new T.Mesh(new T.CylinderGeometry(0.4, 0.42, 0.1, 32), navy);
    sole.scale.set(0.95, 1, 1.25); sole.position.set(0, -0.98, 0.12);
    leg.add(sole);
    const stripe = new T.Mesh(new T.TorusGeometry(0.4, 0.035, 8, 40), side < 0 ? cyan : pink);
    stripe.rotation.x = Math.PI / 2; stripe.scale.set(0.95, 1.25, 1); stripe.position.set(0, -0.86, 0.12);
    leg.add(stripe);
    robot.add(leg);
    legs.push(leg);
  }

  /* orbiting cubes and the pink orbit line */
  const orbit = new T.Group();
  orbit.rotation.set(0.32, 0, -0.12);
  orbit.position.y = 0.35;
  scene.add(orbit);
  const ringLine = new T.Mesh(new T.TorusGeometry(2.45, 0.014, 6, 120), new T.MeshBasicMaterial({ color: 0xff2fb3, transparent: true, opacity: 0.55 }));
  ringLine.rotation.x = Math.PI / 2;
  orbit.add(ringLine);
  const cubes = [0xffb21e, 0x1fc8e0, 0xd11fd0, 0x9be22d, 0xff4a1c].map((c, i, all) => {
    const m = new T.Mesh(new T.BoxGeometry(0.36, 0.36, 0.36), new T.MeshPhysicalMaterial({ color: c, roughness: 0.25, clearcoat: 1 }));
    m.userData.a = (i / all.length) * Math.PI * 2;
    orbit.add(m);
    return m;
  });

  /* soft shadow on the floor */
  const sh = document.createElement('canvas'); sh.width = sh.height = 128;
  { const g = sh.getContext('2d'); const r = g.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(40,10,40,.45)'); r.addColorStop(1, 'rgba(40,10,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  const shadow = new T.Mesh(new T.PlaneGeometry(3.4, 1.1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.15;
  scene.add(shadow);

  /* ---------- the face (drawn on the visor screen) ---------- */
  const fg = faceCanvas.getContext('2d');
  let lastFace = '';
  function drawFace(mood, lx, ly, blink) {
    const sig = mood + Math.round(lx * 20) + ':' + Math.round(ly * 20) + (blink ? 'b' : '');
    if (sig === lastFace) return;
    lastFace = sig;
    const g = fg;
    g.clearRect(0, 0, 384, 256);
    const ex = lx * 16, ey = ly * 12;
    const C = '#62f4ff';
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.shadowColor = '#22d3ee'; g.shadowBlur = 22;
    g.strokeStyle = C; g.fillStyle = C;
    const eyes = [[128 + ex, 112 + ey], [256 + ex, 112 + ey]];
    if (mood === 'happy' || mood === 'celebrate') {
      g.lineWidth = 13;
      for (const [x, y] of eyes) { g.beginPath(); g.arc(x, y + 12, 24, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }
    } else {
      const h = blink ? 6 : mood === 'focus' ? 62 : mood === 'worried' ? 40 : 54;
      const w = mood === 'focus' ? 34 : 30;
      for (const [x, y] of eyes) { roundRect(g, x - w / 2, y - h / 2, w, h, Math.min(w, h) / 2); g.fill(); }
      if (mood === 'worried') {
        g.lineWidth = 9;
        g.beginPath(); g.moveTo(eyes[0][0] - 26, eyes[0][1] - 34); g.lineTo(eyes[0][0] + 14, eyes[0][1] - 44); g.stroke();
        g.beginPath(); g.moveTo(eyes[1][0] + 26, eyes[1][1] - 34); g.lineTo(eyes[1][0] - 14, eyes[1][1] - 44); g.stroke();
      }
    }
    /* mouth */
    const mx = 192 + ex * 0.6, my = 176 + ey * 0.5;
    g.lineWidth = 10;
    if (mood === 'happy' || mood === 'celebrate') {
      g.beginPath(); g.moveTo(mx - 34, my - 10); g.quadraticCurveTo(mx, my + 52, mx + 34, my - 10); g.closePath(); g.fill();
    } else if (mood === 'worried') {
      g.beginPath(); g.moveTo(mx - 26, my + 6); g.quadraticCurveTo(mx - 13, my - 6, mx, my + 4); g.quadraticCurveTo(mx + 13, my + 14, mx + 26, my); g.stroke();
    } else if (mood === 'focus') {
      g.beginPath(); g.arc(mx, my, 9, 0, Math.PI * 2); g.stroke();
    } else {
      g.beginPath(); g.arc(mx, my - 14, 24, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    }
    /* pink cheeks */
    const ca = mood === 'happy' || mood === 'celebrate' ? 0.95 : mood === 'worried' ? 0.25 : 0.6;
    g.shadowColor = '#ff2fb3'; g.shadowBlur = 20; g.fillStyle = `rgba(255,47,179,${ca})`;
    for (const x of [92, 292]) { g.beginPath(); g.ellipse(x + ex * 0.5, 168 + ey * 0.4, 22, 11, 0, 0, Math.PI * 2); g.fill(); }
    faceTex.needsUpdate = true;
  }

  /* ---------- state ---------- */
  let mood = 'idle', moodUntil = 0, focusEl = null;
  const pointer = { x: 0, y: 0 };
  const look = { x: 0, y: 0 };
  let nextBlink = 2 + Math.random() * 3, blinkEnd = 0, celebrateAt = -10;

  const api = {
    set(m, el) {
      if (m === 'focus') focusEl = el || focusEl;
      if (m === 'celebrate') { celebrateAt = clock; moodUntil = clock + 2.6; }
      else if (m === 'worried') moodUntil = clock + 2.4;
      else moodUntil = 0;
      mood = m;
      wake();
    },
    get mood() { return mood; },
    destroy() { stop(); renderer.dispose(); canvas.remove(); }
  };

  window.addEventListener('pointermove', (e) => {
    const r = host.getBoundingClientRect();
    pointer.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth / 2)));
    pointer.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.3)) / (innerHeight / 2)));
    wake();
  }, { passive: true });

  /* ---------- loop: draw only while on screen ---------- */
  let raf = 0, clock = 0, last = 0, onScreen = true;
  const ease = (a, b, k) => a + (b - a) * k;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; clock += dt;
    if (moodUntil && clock > moodUntil) { moodUntil = 0; mood = focusEl && host.ownerDocument.activeElement === focusEl ? 'focus' : 'idle'; }

    /* where to look: the focused field, the cursor, or ahead */
    let tx = pointer.x, ty = pointer.y;
    if (mood === 'focus' && focusEl) {
      const r = host.getBoundingClientRect(), f = focusEl.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (f.left + f.width / 2 - (r.left + r.width / 2)) / (r.width * 0.9)));
      ty = Math.max(-1, Math.min(1, (f.top + f.height / 2 - (r.top + r.height * 0.3)) / (r.height * 0.9)));
    }
    const k = calm ? 1 : 1 - Math.pow(0.001, dt);
    look.x = ease(look.x, tx, k); look.y = ease(look.y, ty, k);

    /* blink */
    if (clock > nextBlink) { blinkEnd = clock + 0.12; nextBlink = clock + 2.5 + Math.random() * 3.5; }
    drawFace(mood, look.x, look.y, clock < blinkEnd && mood !== 'happy' && mood !== 'celebrate');

    const happy = mood === 'happy' || mood === 'celebrate';
    const t = calm ? 0 : clock;
    head.rotation.y = look.x * 0.5;
    head.rotation.x = look.y * 0.22 + (mood === 'focus' ? 0.06 : 0);
    head.rotation.z = mood === 'worried' ? 0.16 + Math.sin(t * 7) * 0.03 : -look.x * 0.06;
    robot.rotation.y = look.x * 0.18;

    /* body: idle bob, happy bounce, celebrate jump and spin */
    const sinceC = clock - celebrateAt;
    let y = Math.sin(t * 2) * 0.06, spin = 0;
    if (happy) y += Math.abs(Math.sin(t * 6)) * 0.12;
    if (sinceC < 1.2 && !calm) { const p = sinceC / 1.2; y += Math.sin(p * Math.PI) * 0.9; spin = p * Math.PI * 2; }
    robot.position.y = y;
    robot.rotation.y += spin;
    shadow.scale.setScalar(1 - Math.max(0, y) * 0.35);
    shadow.material.opacity = 1 - Math.max(0, y) * 0.5;

    /* arms: rest, wave when happy, worried hands up a little */
    const wave = happy ? Math.sin(t * 9) * 0.35 : 0;
    armR.rotation.z = ease(armR.rotation.z, happy ? 2.55 + wave : mood === 'worried' ? 0.5 : 0.28 + Math.sin(t * 2) * 0.04, 0.15);
    armL.rotation.z = ease(armL.rotation.z, happy ? -0.95 : mood === 'worried' ? -0.5 : -0.28 - Math.sin(t * 2) * 0.04, 0.15);
    armL.rotation.x = ease(armL.rotation.x, happy ? -0.4 : 0, 0.15);
    legs[0].rotation.x = happy ? Math.sin(t * 6) * 0.12 : 0;
    legs[1].rotation.x = happy ? -Math.sin(t * 6) * 0.12 : 0;

    /* antennas glow and wobble */
    antennas.forEach(({ a, mat }, i) => {
      a.rotation.x = Math.sin(t * 3 + i) * (happy ? 0.18 : 0.06);
      mat.emissiveIntensity = (happy ? 2.2 : 1.1) + Math.sin(t * 4 + i * 2) * 0.4;
    });

    /* cubes orbit, faster when happy, a burst when sent */
    const speed = sinceC < 2 ? 3 : happy ? 1.4 : 0.45;
    cubes.forEach((c, i) => {
      c.userData.a += dt * speed * (calm ? 0 : 1);
      const a = c.userData.a, R = 2.45 + (sinceC < 1.5 ? Math.sin((sinceC / 1.5) * Math.PI) * 0.6 : 0);
      c.position.set(Math.cos(a) * R, Math.sin(t * 2 + i) * 0.12, Math.sin(a) * R);
      c.rotation.set(t * 0.8 + i, t * 1.1 + i, 0);
    });

    renderer.render(scene, camera);
    if (!calm || moodUntil) schedule();
  }
  function schedule() { if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
  function wake() { schedule(); }

  const fit = () => {
    const w = host.clientWidth || 300, h = host.clientHeight || 340;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    wake();
  };
  new ResizeObserver(fit).observe(host);
  fit();
  new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; if (onScreen) wake(); else stop(); }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : wake()));

  if (opts.form) bindForm(api, opts.form);
  wake();
  return api;
}

/* ---------- connect to a form: typing, send button, missing fields, success ---------- */
export function bindForm(robot, form) {
  const fields = 'input:not([type=hidden]):not([type=checkbox]), textarea, select';
  const button = form.querySelector('[type=submit], .dgpf-submit');
  const settle = () => { const a = document.activeElement; robot.set(a && form.contains(a) && a.matches(fields) ? 'focus' : 'idle', a); };
  form.addEventListener('focusin', (e) => { if (e.target.matches(fields) && robot.mood !== 'happy') robot.set('focus', e.target); });
  form.addEventListener('focusout', () => setTimeout(() => { if (robot.mood === 'focus') settle(); }, 0));
  if (button) {
    button.addEventListener('pointerenter', () => robot.set('happy'));
    button.addEventListener('pointerleave', () => { if (robot.mood === 'happy') settle(); });
    button.addEventListener('focus', () => robot.set('happy'));
    button.addEventListener('blur', () => { if (robot.mood === 'happy') settle(); });
  }
  form.addEventListener('invalid', () => robot.set('worried'), true);
  /* success: the service pages form shows a status with the class is-success */
  const status = form.querySelector('.dgpf-form-status');
  if (status) new MutationObserver(() => { if (status.classList.contains('is-success')) robot.set('celebrate'); }).observe(status, { attributes: true, attributeFilter: ['class'] });
  form.addEventListener('dg-robot-success', () => robot.set('celebrate'));
}

function roundRect(g, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

if (typeof window !== 'undefined') window.DGRobot = { mountRobot, bindForm };
