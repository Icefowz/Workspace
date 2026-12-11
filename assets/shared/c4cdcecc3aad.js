
(function () {
  var cover = document.querySelector(".dge-cover");
  if (!cover) return;
  var shots = cover.querySelectorAll(".dge-shot");
  document.querySelectorAll(".dge-pick").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = b.getAttribute("data-select");
      shots.forEach(function (s) { s.hidden = s.getAttribute("data-shot") !== n; });
      document.querySelectorAll(".dge-pick").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
    });
  });
  /* the work tab of the sample in view turns yellow (aria-current); a click scrolls to the sample */
  var jumps = [].slice.call(document.querySelectorAll(".dge-jump a"));
  if (jumps.length && "IntersectionObserver" in window) {
    var mark = function (id) { jumps.forEach(function (a) { if (a.getAttribute("href").split("#")[1] === id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); }); };
    var jo = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); }); }, { rootMargin: "-40% 0px -50% 0px" });
    jumps.forEach(function (a) { var s = document.getElementById(a.getAttribute("href").split("#")[1]); if (s) jo.observe(s); });
  }
  var dlg = document.getElementById("dge-reel"), open = document.querySelector("[data-dge-reel]");
  if (!dlg || !open || !dlg.showModal) { if (open) open.hidden = true; return; }
  var v = dlg.querySelector("video");
  open.addEventListener("click", function () { dlg.showModal(); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); });
  dlg.querySelector("[data-dge-close]").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (ev) { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener("close", function () { v.pause(); });
})();
