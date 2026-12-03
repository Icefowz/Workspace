(() => {
  const files = {home: "index.html", privacy: "privacy-policy.html", cookies: "cookie-policy.html", terms: "terms-of-use.html"};
  if (!/(^|\.)digiglowmedia\.gr$/.test(window.location.hostname)) {
    document.querySelectorAll("[data-dgl-page]").forEach(link => {
      const file = files[link.dataset.dglPage];
      if (file) link.href = file + (link.hash || "");
    });
  }
  const list = document.querySelector("[data-dgl-toc]");
  const sections = [...document.querySelectorAll(".dgl-doc > section[id]")];
  if (list) {
    const links = sections.map(section => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + section.id;
      link.textContent = section.querySelector("h2").textContent;
      link.addEventListener("click", event => {
        event.preventDefault();
        section.scrollIntoView({behavior: "smooth"});
        history.replaceState(null, "", "#" + section.id);
      });
      item.append(link);
      list.append(item);
      return link;
    });
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          links.forEach(link => link.classList.toggle("is-on", link.hash === "#" + entry.target.id));
        });
      }, {rootMargin: "-30% 0px -60% 0px"});
      sections.forEach(section => io.observe(section));
    }
  }
  document.querySelectorAll("[data-dgl-cookie-settings]").forEach(button => {
    const note = button.parentElement.querySelector("[data-dgl-cookie-note]");
    button.addEventListener("click", () => {
      const open = document.dispatchEvent(new CustomEvent("dg:cookie-settings", {cancelable: true}));
      if (open && note) note.textContent = "Το παράθυρο ρυθμίσεων θα ανοίγει εδώ μόλις συνδεθεί το εργαλείο συγκατάθεσης";
    });
  });
})();
