(function () {
  var root = document.querySelector(".dgw");
  if (root && window.matchMedia("(prefers-reduced-motion: reduce)").matches) root.querySelectorAll("video").forEach(function (v) { v.removeAttribute("autoplay"); v.pause(); });
  if (!root || !("IntersectionObserver" in window)) return;
  var cards = [].slice.call(root.querySelectorAll(".dgw-c"));
  root.classList.add("js");
  var io = new IntersectionObserver(function (en) {
    var k = 0;
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.style.setProperty("--dl", (k++ * .12) + "s");
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  cards.forEach(function (c) { io.observe(c); });

  var pills = [].slice.call(root.querySelectorAll(".dgw-f")), count = root.querySelector("[data-dgw-count]");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches, run = 0;
  var SLOTS = ["dgw-c--a", "dgw-c--b", "dgw-c--c", "dgw-c--d", "dgw-c--e"];
  cards.forEach(function (c) { c.dataset.slot = SLOTS.filter(function (s) { return c.classList.contains(s); })[0] || ""; });
  function setSlot(c, s) { SLOTS.forEach(function (x) { c.classList.toggle(x, x === s); }); }
  function layout(list, all) {
    list.forEach(function (c, i) {
      if (all) return setSlot(c, c.dataset.slot);
      var row = Math.floor(i / 2), solo = i === list.length - 1 && i % 2 === 0;
      setSlot(c, solo ? "dgw-c--e" : row % 2 === 0 ? (i % 2 ? "dgw-c--b" : "dgw-c--a") : (i % 2 ? "dgw-c--d" : "dgw-c--c"));
    });
  }
  function media(c, on) { c.querySelectorAll("video").forEach(function (v) { if (on && !still) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!on) v.pause(); }); }
  var STEP = 7, shown = STEP, cur = "all", more = root.querySelector("[data-dgw-more]"), moreWrap = root.querySelector("[data-dgw-more-wrap]");
  function pick(f, keep) {
    var my = ++run;
    if (!keep) shown = STEP;
    cur = f;
    pills.forEach(function (p) { var on = p.dataset.f === f; p.classList.toggle("is-on", on); p.setAttribute("aria-pressed", String(on)); });
    var all = cards.filter(function (c) { return f === "all" || (" " + c.dataset.c + " ").indexOf(" " + f + " ") > -1; });
    var match = all.slice(0, shown);
    if (moreWrap) moreWrap.hidden = all.length <= shown;
    var leave = cards.filter(function (c) { return !c.hidden && match.indexOf(c) < 0; });
    var enter = match.filter(function (c) { return c.hidden; });
    var stay = match.filter(function (c) { return !c.hidden; });
    count.textContent = all.length + (all.length === 1 ? " project" : " projects");
    cards.forEach(function (c) { if (c.getAnimations) c.getAnimations().forEach(function (a) { a.cancel(); }); });
    var swap = function () {
      if (my !== run) return;
      var first = new Map(); stay.forEach(function (c) { first.set(c, c.getBoundingClientRect()); });
      leave.forEach(function (c) { c.hidden = true; media(c, false); });
      enter.forEach(function (c) { c.hidden = false; c.classList.add("in"); media(c, true); });
      match.forEach(function (c) { c.classList.add("in"); c.style.setProperty("--dl", "0s"); });
      layout(match, f === "all");
      if (still || !match[0] || !match[0].animate) return;
      stay.forEach(function (c) {
        var a = first.get(c), b = c.getBoundingClientRect(); if (!b.width) return;
        var dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
        c.animate([{ transformOrigin: "0 0", transform: "translate(" + dx + "px," + dy + "px) scale(" + sx + "," + sy + ")" }, { transformOrigin: "0 0", transform: "none" }], { duration: 560, easing: "cubic-bezier(.2,.8,.2,1)" });
      });
      enter.forEach(function (c, i) { c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 480, delay: 120 + i * 50, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); });
    };
    if (still || !leave.length || !leave[0].animate) return swap();
    leave.forEach(function (c) { c.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.94)" }], { duration: 220, easing: "ease-in", fill: "forwards" }); });
    setTimeout(swap, 230);
  }
  pills.forEach(function (p) { p.addEventListener("click", function () { if (!p.classList.contains("is-on")) pick(p.dataset.f); }); });
  if (more) more.addEventListener("click", function () { shown += STEP; pick(cur, true); });
  cards.forEach(function (c, i) { if (i >= STEP) { c.hidden = true; media(c, false); } });
  if (moreWrap) moreWrap.hidden = cards.length <= STEP;
  var want = new URLSearchParams(window.location.search).get("f");
  if (want && want !== "all" && pills.some(function (p) { return p.dataset.f === want; })) { var keep = still; still = true; pick(want); still = keep; }
})();
