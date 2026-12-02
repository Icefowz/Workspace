/* 3D tool logos for the "Με τι δουλεύουμε" row.
   One WebGL canvas (Three.js r147) sits over the row; every logo tile is drawn in its own little box,
   as a thick glossy rounded block with the brand logo extruded on top (SVGLoader + ExtrudeGeometry).
   Tiles keep turning and floating, lean towards the mouse, and can be spun by dragging them.
   On a slow graphics card it lowers the resolution, and if it is still too slow it switches itself off
   and the flat CSS tiles come back. Built by build-services.js into assets/services/tools3d.js */
(function () {
  window.dgsTools3D = function (marq) {
    var T = window.THREE;
    if (!T || !T.SVGLoader || !T.RoomEnvironment) return Promise.resolve(false);
    var canvas = document.createElement("canvas"), renderer;
    try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "low-power" }); } catch (e) { return Promise.resolve(false); }
    canvas.className = "dgs-marquee__gl"; canvas.setAttribute("aria-hidden", "true");
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
    renderer.autoClear = false; renderer.setClearColor(0x000000, 0);
    var dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);

    var scene = new T.Scene(), pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture; pmrem.dispose();
    var keyL = new T.DirectionalLight(0xffffff, 1.9); keyL.position.set(-3, 4, 6); scene.add(keyL);
    var rim = new T.DirectionalLight(0xffffff, 0.6); rim.position.set(4, -2, -3); scene.add(rim);
    scene.add(new T.AmbientLight(0xffffff, 0.3));
    var cam = new T.PerspectiveCamera(28, 1, 0.1, 50); cam.position.set(0, 0, 7.2);

    /* the block: a rounded square extruded with a soft bevel */
    var W = 1.9, R = 0.5, D = 0.42, BT = 0.14, h = W / 2, sh = new T.Shape();
    sh.moveTo(-h + R, -h); sh.lineTo(h - R, -h); sh.quadraticCurveTo(h, -h, h, -h + R); sh.lineTo(h, h - R); sh.quadraticCurveTo(h, h, h - R, h);
    sh.lineTo(-h + R, h); sh.quadraticCurveTo(-h, h, -h, h - R); sh.lineTo(-h, -h + R); sh.quadraticCurveTo(-h, -h, -h + R, -h);
    var bodyGeo = new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelThickness: BT, bevelSize: 0.12, bevelSegments: 14, curveSegments: 40 });
    bodyGeo.translate(0, 0, -D / 2);
    var FRONT = D / 2 + BT;
    var logoMats = {}, logoMat = function (hex) {
      if (!logoMats[hex]) logoMats[hex] = new T.MeshPhysicalMaterial({ color: new T.Color(hex).convertSRGBToLinear(), roughness: 0.3, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.2, envMapIntensity: 0.8 });
      return logoMats[hex];
    };

    var mats = {}, logos = {}, loader = new T.SVGLoader();
    var bodyMat = function (hex) {
      if (!mats[hex]) { var c = new T.Color(hex).convertSRGBToLinear(), lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, dark = lum < 0.06;
        /* dark brand tiles (Adobe, ChatGPT, Sony...) get softer reflections so they stay deep instead of turning grey */
        mats[hex] = new T.MeshPhysicalMaterial({ color: c, roughness: dark ? 0.42 : 0.34, metalness: 0.05, clearcoat: dark ? 0.55 : 1, clearcoatRoughness: dark ? 0.22 : 0.14, envMapIntensity: dark ? 0.22 : 0.55 }); }
      return mats[hex];
    };
    var logoGeo = function (url) {
      if (logos[url]) return logos[url];
      logos[url] = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (txt) {
        var data = loader.parse(txt), shapes = [];
        data.paths.forEach(function (p) { shapes = shapes.concat(T.SVGLoader.createShapes(p)); });
        if (!shapes.length) return null;
        var g = new T.ExtrudeGeometry(shapes, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.05, bevelSegments: 4, curveSegments: 28 });
        g.computeBoundingBox(); var b = g.boundingBox, s = 1.18 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y);
        g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, 0);
        g.scale(s, s, s * 0.9); g.rotateX(Math.PI);
        g.computeBoundingBox(); g.translate(0, 0, -g.boundingBox.min.z);
        return g;
      }).catch(function () { return null; });
      return logos[url];
    };

    var tiles = [], seen = new WeakSet(), t0 = performance.now();
    var sec = marq.closest("section"), hint = sec && sec.querySelector("[data-dgs-360]");
    var scan = function () {
      marq.querySelectorAll(".dgs-mtool").forEach(function (li) {
        var el = li.querySelector(".dgs-mtool__tile"); if (!el || seen.has(el)) return; seen.add(el);
        var hex = (li.style.getPropertyValue("--c") || "#ff0785").trim(), lhex = (li.style.getPropertyValue("--l") || "#f4f4f6").trim(), url = (li.style.getPropertyValue("--u") || "").replace(/^url\(['"]?|['"]?\)$/g, "");
        var g = new T.Group(); g.add(new T.Mesh(bodyGeo, bodyMat(hex)));
        var st = { el: el, g: g, ph: tiles.length * 1.7, sy: 0, sx: 0, vy: 0, vx: 0, hx: 0, hy: 0, drag: false };
        tiles.push(st); el._dgs3d = st;
        /* the logo on the front, and the same logo on the back (turned half a turn around the vertical axis so it reads the
           right way round, not mirrored, when the tile is spun) */
        if (url) st.ready = logoGeo(url).then(function (geo) { if (geo) {
          var m = new T.Mesh(geo, logoMat(lhex)); m.position.z = FRONT - 0.02; g.add(m);
          var back = new T.Mesh(geo, logoMat(lhex)); back.rotation.y = Math.PI; back.position.z = -(FRONT - 0.02); g.add(back);
        } });
      });
    };
    scan();
    new MutationObserver(scan).observe(marq, { childList: true, subtree: true });

    /* lean towards the mouse, drag to spin */
    var tileOf = function (e) { var el = e.target.closest && e.target.closest(".dgs-mtool__tile"); return el && el._dgs3d; };
    marq.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; var st = tileOf(e); if (!st || st.drag) return;
      var r = st.el.getBoundingClientRect(); st.hy = ((e.clientX - r.left) / r.width - 0.5) * 0.9; st.hx = ((e.clientY - r.top) / r.height - 0.5) * 0.7;
    });
    marq.addEventListener("pointerout", function (e) { var st = tileOf(e); if (st && !st.el.contains(e.relatedTarget)) { st.hx = st.hy = 0; } });
    marq.addEventListener("pointerdown", function (e) {
      var st = tileOf(e); if (!st || e.button) return;
      if (hint) hint.classList.add("is-used");
      st.drag = true; st.px = e.clientX; st.py = e.clientY; st.pt = performance.now(); st.vx = st.vy = 0;
      try { st.el.setPointerCapture(e.pointerId); } catch (x) {}
      var move = function (ev) {
        var now = performance.now(), dt = Math.max(1, now - st.pt), dx = ev.clientX - st.px, dy = ev.clientY - st.py;
        st.sy += dx * 0.014; st.sx = Math.max(-0.9, Math.min(0.9, st.sx + dy * 0.01));
        st.vy = dx * 0.014 / dt * 16; st.vx = dy * 0.01 / dt * 16; st.px = ev.clientX; st.py = ev.clientY; st.pt = now;
      };
      var up = function () {
        st.drag = false; if (performance.now() - st.pt > 90) st.vx = st.vy = 0;
        st.el.removeEventListener("pointermove", move); st.el.removeEventListener("pointerup", up); st.el.removeEventListener("pointercancel", up);
      };
      st.el.addEventListener("pointermove", move); st.el.addEventListener("pointerup", up); st.el.addEventListener("pointercancel", up);
    });

    var on = false, raf = 0, last = 0, cw = 0, ch = 0, frames = 0, slow = 0, dead = false, TAU = Math.PI * 2;
    var size = function () {
      var w = marq.clientWidth, h = marq.clientHeight;
      if (w !== cw || h !== ch) { cw = w; ch = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); }
    };
    var frame = function (now) {
      raf = 0; if (!on || dead) return;
      var dt = last ? Math.min(50, now - last) : 16, k = dt / 16, t = (now - t0) / 1000; last = now;
      size();
      renderer.setScissorTest(false); renderer.clear(); renderer.setScissorTest(true);
      var mr = marq.getBoundingClientRect();
      for (var i = 0; i < tiles.length; i++) {
        var st = tiles[i], r = st.el.getBoundingClientRect();
        if (!r.width || r.right < mr.left - 60 || r.left > mr.right + 60) continue;
        if (!st.drag) {
          st.sy += st.vy * k; st.vy *= Math.pow(0.93, k);
          if (Math.abs(st.vy) < 0.004) { st.vy = 0; st.sy += (Math.round(st.sy / TAU) * TAU - st.sy) * 0.06 * k; }
          st.sx += st.vx * k; st.vx *= Math.pow(0.9, k); st.sx *= Math.pow(0.94, k);
        }
        var g = st.g, ph = st.ph;
        g.rotation.y = Math.sin(t * 0.9 + ph) * 0.45 + st.sy + st.hy;
        g.rotation.x = 0.16 + Math.sin(t * 0.7 + ph) * 0.12 + st.sx + st.hx;
        g.rotation.z = Math.sin(t * 0.5 + ph) * 0.04;
        g.position.y = Math.sin(t * 1.3 + ph) * 0.07;
        var box = r.width * 1.62, cx = r.left - mr.left + r.width / 2, cy = r.top - mr.top + r.height / 2, x = cx - box / 2, y = ch - (cy + box / 2);
        renderer.setViewport(x, y, box, box); renderer.setScissor(x, y, box, box); renderer.clearDepth();
        scene.add(g); renderer.render(scene, cam); scene.remove(g);
      }
      /* slow graphics card: first lower the resolution, then give up and show the flat tiles */
      if (frames < 90) { frames++; if (frames > 10 && dt > 34) slow++; if (frames === 90) { if (slow > 45 && dpr > 1) { dpr = 1; cw = 0; frames = 0; slow = 0; } else if (slow > 60) { stop(); return; } } }
      raf = requestAnimationFrame(frame);
    };
    var stop = function () { dead = true; on = false; marq.classList.remove("is-3d"); if (hint) { hint.classList.remove("is-on"); hint.hidden = true; } canvas.remove(); renderer.dispose(); };
    var run = function (v) { on = v && !dead; last = 0; if (on && !raf) raf = requestAnimationFrame(frame); };

    return Promise.all(tiles.map(function (s) { return s.ready; })).then(function () {
      marq.appendChild(canvas); marq.classList.add("is-3d");
      if (hint) { hint.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { hint.classList.add("is-on"); }); }); }
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { run(es[0].isIntersecting); }).observe(marq); else run(true);
      return true;
    });
  };
})();
