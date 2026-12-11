
(() => {
  "use strict";

  function initHeader() {
    const root = document.querySelector("#dgmHeader[data-dg-wd-nav]");
    if (!root || root.dataset.dgHeaderReady) return;
    const menu = root.querySelector("[data-dg-wd-menu]");
    const openButton = root.querySelector("[data-dg-wd-menu-toggle]");
    const closeButton = root.querySelector("[data-dg-wd-menu-close]");
    const bar = root.querySelector(".dg-wd-nav__bar");
    if (!menu || !openButton || !closeButton || !bar) return;

    root.dataset.dgHeaderReady = "true";
    document.body.appendChild(root);
    document.body.classList.add("dgr-has-header");
    menu.inert = true;
    /* desktop split header: the Υπηρεσίες dropdown reuses the services mega menu from the full-screen menu */
    const hdDrop = root.querySelector("[data-dg-hd-drop]"), hdSvc = root.querySelector("[data-dg-hd-svc]"), srcMega = menu.querySelector(".dg-mega");
    if (hdDrop && srcMega && !hdDrop.firstChild) {
      const dropIn = document.createElement("div"); dropIn.className = "dg-hd__dropin";
      dropIn.appendChild(srcMega.cloneNode(true)); hdDrop.appendChild(dropIn);
      hdDrop.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
    }

    const pages = {
      home: { el: "Αρχική", en: "Home", file: "index.html", elSlug: "", enSlug: "en", elContact: "contact.html", enContact: "contact.html" },
      reels: { el: "Reels", en: "Reels", file: "reels.html", elSlug: "service-reels", enSlug: "service-reels-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" },
      contact: { el: "Επικοινωνία", en: "Contact", file: "contact.html", elSlug: "contact-us", enSlug: "contact-us-en", elContact: "#dgc-brief", enContact: "#dgc-brief" },
      about: { el: "Σχετικά με εμάς", en: "About us", file: "about.html", elSlug: "about", enSlug: "about-en", elContact: "contact.html", enContact: "contact.html" },
      works: { el: "Τα Project μας", en: "Our projects", file: "projects.html", elSlug: "works", enSlug: "works-en", elContact: "contact.html", enContact: "contact.html" },
      blog: { el: "Blog", en: "Blog", file: "blog.html", elSlug: "blog", enSlug: "blog-en", elContact: "contact.html", enContact: "contact.html" },
      notfound: { el: "Σελίδα 404", en: "Page 404", elSlug: "", enSlug: "en", elContact: "https://digiglowmedia.gr/contact-us/", enContact: "https://digiglowmedia.gr/contact-us-en/" },
      thanks: { el: "Ευχαριστούμε", en: "Thank you", elSlug: "thank-you", enSlug: "thank-you-en", elContact: "https://digiglowmedia.gr/contact-us/", enContact: "https://digiglowmedia.gr/contact-us-en/" },
      "wd": { el: "Web Development", en: "Web Development", file: "service-web-development.html", elSlug: "service-web-development", enSlug: "service-web-development-en", elContact: "contact.html?service=web", enContact: "contact.html?service=web" },
      "wd-sites": { el: "Κατασκευή Ιστοσελίδων & Eshops", en: "Websites & Eshops", file: "web-development.html", elSlug: "websites-eshops", enSlug: "websites-eshops-en", elContact: "contact.html?service=web", enContact: "contact.html?service=web" },
      "wd-support": { el: "Τεχνική Υποστήριξη & Συντήρηση", en: "Technical Support & Maintenance", file: "service-web-development-support-maintenance.html", elSlug: "service-web-development-support-maintenance", enSlug: "service-web-development-support-maintenance-en", elContact: "contact.html?service=support", enContact: "contact.html?service=support" },
      "dm": { el: "Digital Marketing", en: "Digital Marketing", file: "service-digital-marketing.html", elSlug: "service-digital-marketing", enSlug: "service-digital-marketing-en", elContact: "contact.html?service=social", enContact: "contact.html?service=social" },
      "dm-ads": { el: "Google/Meta Ads", en: "Google/Meta Ads", file: "service-digital-marketing-google-meta-ads.html", elSlug: "service-digital-marketing-google-meta-ads", enSlug: "service-digital-marketing-google-meta-ads-en", elContact: "contact.html?service=ads", enContact: "contact.html?service=ads" },
      "dm-seo": { el: "SEO", en: "SEO", file: "service-digital-marketing-seo.html", elSlug: "service-digital-marketing-seo", enSlug: "service-digital-marketing-seo-en", elContact: "contact.html?service=dm", enContact: "contact.html?service=dm" },
      "dm-email": { el: "Email Marketing", en: "Email Marketing", file: "service-digital-marketing-email-marketing.html", elSlug: "service-digital-marketing-email-marketing", enSlug: "service-digital-marketing-email-marketing-en", elContact: "contact.html?service=dm", enContact: "contact.html?service=dm" },
      "events": { el: "Event Management", en: "Event Management", file: "service-event-management.html", elSlug: "service-event-management", enSlug: "service-event-management-en", elContact: "contact.html?service=events", enContact: "contact.html?service=events" },
      "events-conf": { el: "Διοργάνωση Συνεδρίων & Εκθέσεων", en: "Conferences & Exhibitions", file: "service-event-management-conferences-exhibitions.html", elSlug: "service-event-management-conferences-exhibitions", enSlug: "service-event-management-conferences-exhibitions-en", elContact: "contact.html?service=events", enContact: "contact.html?service=events" },
      "events-corporate": { el: "Εταιρικά Events", en: "Corporate Events", file: "service-event-management-corporate-events.html", elSlug: "service-event-management-corporate-events", enSlug: "service-event-management-corporate-events-en", elContact: "contact.html?service=events", enContact: "contact.html?service=events" },
      "pr": { el: "PR & Communication", en: "PR & Communication", file: "service-pr-communication.html", elSlug: "service-pr-communication", enSlug: "service-pr-communication-en", elContact: "contact.html?service=pr", enContact: "contact.html?service=pr" },
      "pr-strategy": { el: "Στρατηγική Επικοινωνία", en: "Communication Strategy", file: "service-pr-communication-communication-strategy.html", elSlug: "service-pr-communication-communication-strategy", enSlug: "service-pr-communication-communication-strategy-en", elContact: "contact.html?service=pr", enContact: "contact.html?service=pr" },
      "pr-media": { el: "Media Relations", en: "Media Relations", file: "service-pr-communication-media-relations.html", elSlug: "service-pr-communication-media-relations", enSlug: "service-pr-communication-media-relations-en", elContact: "contact.html?service=pr", enContact: "contact.html?service=pr" },
      "strategy": { el: "Business & Marketing Strategy", en: "Business & Marketing Strategy", file: "service-business-marketing-strategy.html", elSlug: "service-business-marketing-strategy", enSlug: "service-business-marketing-strategy-en", elContact: "contact.html?service=strategy", enContact: "contact.html?service=strategy" },
      "branding": { el: "Branding & Design", en: "Branding & Design", file: "service-branding.html", elSlug: "service-branding", enSlug: "service-branding-en", elContact: "contact.html?service=branding", enContact: "contact.html?service=branding" },
      "branding-identity": { el: "Δημιουργία Εταιρικής Ταυτότητας", en: "Corporate Identity", file: "service-branding-corporate-identity.html", elSlug: "service-branding-corporate-identity", enSlug: "service-branding-corporate-identity-en", elContact: "contact.html?service=branding", enContact: "contact.html?service=branding" },
      "branding-graphic": { el: "Graphic Design", en: "Graphic Design", file: "service-branding-graphic-design.html", elSlug: "service-branding-graphic-design", enSlug: "service-branding-graphic-design-en", elContact: "contact.html?service=branding", enContact: "contact.html?service=branding" },
      "branding-ux": { el: "UX/UI Design", en: "UX/UI Design", file: "service-branding-ux-ui-design.html", elSlug: "service-branding-ux-ui-design", enSlug: "service-branding-ux-ui-design-en", elContact: "contact.html?service=web", enContact: "contact.html?service=web" },
      "offline": { el: "Offline Advertising", en: "Offline Advertising", file: "service-offline-advertising.html", elSlug: "service-offline-advertising", enSlug: "service-offline-advertising-en", elContact: "contact.html?service=offline", enContact: "contact.html?service=offline" },
      "offline-tv": { el: "Τηλεοπτική & Ραδιοφωνική Διαφήμιση", en: "TV & Radio Advertising", file: "service-offline-advertising-tv-radio-advertising.html", elSlug: "service-offline-advertising-tv-radio-advertising", enSlug: "service-offline-advertising-tv-radio-advertising-en", elContact: "contact.html?service=offline", enContact: "contact.html?service=offline" },
      "offline-outdoor": { el: "Υπαίθρια Διαφήμιση & Μέσα Μεταφοράς", en: "Outdoor & Transit Advertising", file: "service-offline-advertising-outdoor-transit-advertising.html", elSlug: "service-offline-advertising-outdoor-transit-advertising", enSlug: "service-offline-advertising-outdoor-transit-advertising-en", elContact: "contact.html?service=offline", enContact: "contact.html?service=offline" },
      "offline-promo": { el: "Προωθητικές Ενέργειες & Brand Activations", en: "Promotions & Brand Activations", file: "service-offline-advertising-promotions-brand-activations.html", elSlug: "service-offline-advertising-promotions-brand-activations", enSlug: "service-offline-advertising-promotions-brand-activations-en", elContact: "contact.html?service=offline", enContact: "contact.html?service=offline" },
      "film": { el: "Film Production", en: "Film Production", file: "service-film-production.html", elSlug: "service-film-production", enSlug: "service-film-production-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" },
      "film-spots": { el: "Παραγωγή Διαφημιστικών Spots", en: "Commercial Spots", file: "service-film-production-commercial-spots.html", elSlug: "service-film-production-commercial-spots", enSlug: "service-film-production-commercial-spots-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" },
      "film-exhibitions": { el: "Βίντεο για Εκθέσεις & Συνέδρια", en: "Videos for Exhibitions & Conferences", file: "service-film-production-exhibition-conference-videos.html", elSlug: "service-film-production-exhibition-conference-videos", enSlug: "service-film-production-exhibition-conference-videos-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" },
      "film-social": { el: "Παραγωγή Περιεχομένου για Social Media", en: "Social Media Content Production", file: "service-film-production-social-media-content.html", elSlug: "service-film-production-social-media-content", enSlug: "service-film-production-social-media-content-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" },
      "film-coverage": { el: "Φωτογραφική και Βιντεοληπτική Κάλυψη", en: "Photo & Video Coverage", file: "service-film-production-photo-video-coverage.html", elSlug: "service-film-production-photo-video-coverage", enSlug: "service-film-production-photo-video-coverage-en", elContact: "contact.html?service=reels", enContact: "contact.html?service=reels" }
    };
    const pagePath = s => (s ? "/" + s + "/" : "/"); const isLocal = !/(^|\.)digiglowmedia\.gr$/.test(window.location.hostname);
    const slug = window.location.pathname.split("/").filter(Boolean).pop()?.toLowerCase() || "";
    const forcedKey = root.dataset.dgPage;
    const pageKey = forcedKey && pages[forcedKey] ? forcedKey : slug === "" || slug === "index.html" ? "home" : Object.keys(pages).find(k => pages[k].elSlug && (slug === pages[k].elSlug || slug === pages[k].enSlug) || slug === pages[k].file) || "reels";
    const page = pages[pageKey];
    const isEnglish = root.dataset.dgLocale === "en" || slug.endsWith("-en") || (pageKey === "home" && slug === pages.home.enSlug);
    const label = isEnglish ? page.en : page.el;
    const targetSlug = isEnglish ? page.elSlug : page.enSlug;
    const targetLanguage = isEnglish ? "el" : "en";
    const switcher = root.querySelector("[data-dg-language-switch]");
    root.querySelector("[data-dg-page-context]")?.replaceChildren(document.createTextNode(label.replace(/\s+/, "\n")));
    switcher?.setAttribute("href", new URL(pagePath(targetSlug), window.location.origin).href);
    switcher?.setAttribute("hreflang", targetLanguage);
    switcher?.setAttribute("lang", isEnglish ? "en" : "el");
    switcher?.setAttribute("aria-label", isEnglish ? "View this page in Greek" : "Δείτε τη σελίδα στα Αγγλικά");
    switcher?.setAttribute("title", isEnglish ? "Ελληνικά" : "English");
    switcher?.setAttribute("data-dg-language-switch", targetLanguage);
    const languageCode = switcher?.querySelector(".dg-wd-nav__language-code");
    if (languageCode) { languageCode.textContent = targetLanguage.toUpperCase(); languageCode.setAttribute("lang", targetLanguage); }
    const hdCur = root.querySelector("[data-dg-hd-cur]"), hdAlt = root.querySelector("[data-dg-hd-alt]");
    if (hdCur) hdCur.textContent = isEnglish ? "EN" : "EL";
    if (hdAlt && switcher) { hdAlt.setAttribute("href", switcher.getAttribute("href")); hdAlt.textContent = targetLanguage.toUpperCase(); hdAlt.setAttribute("hreflang", targetLanguage); hdAlt.setAttribute("lang", targetLanguage); hdAlt.setAttribute("aria-label", switcher.getAttribute("aria-label")); }
    root.querySelectorAll("[data-dg-page-contact]").forEach(link => link.setAttribute("href", isEnglish ? page.enContact : page.elContact));
      root.querySelectorAll("[data-dg-page-link]").forEach(link => {
        const key = link.dataset.dgPageLink;
        const linkedPage = pages[key];
        if (linkedPage) {
          const destinationSlug = isEnglish ? linkedPage.enSlug : linkedPage.elSlug;
          link.setAttribute("href", isLocal && linkedPage.file ? linkedPage.file : new URL(pagePath(destinationSlug), window.location.origin).href);
        }
        const active = key === pageKey;
        link.classList.toggle("is-current", active);
        active ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current");
      });
      root.querySelectorAll("[data-dg-svc-link]").forEach(link => {
        const linkedPage = pages[link.dataset.dgSvcLink];
        if (linkedPage) link.setAttribute("href", isLocal && linkedPage.file ? linkedPage.file : new URL(pagePath(isEnglish ? linkedPage.enSlug : linkedPage.elSlug), window.location.origin).href);
      });
      if (isEnglish) {
        root.querySelectorAll("[data-en]").forEach(el => { el.textContent = el.dataset.en; });
        root.querySelectorAll("[data-en-label]").forEach(el => el.setAttribute("aria-label", el.dataset.enLabel));
      }

    let rafId = 0, menuFocusTimer = 0, hdBar = null, footEl = null;
    let lastTheme = "", menuOpen = false, railActive = false;
    let lastFocusedElement = null;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const sectionSelector = "#dgrFlow, #dgrProcess, .dgr-cards-section, .dg-clients-strip, .dgpf-section, .dg-web-footer-v2, [data-dg-nav-theme]";
    const html = document.documentElement;

    function findThemeFromPoint() {
      if (window.scrollY < 36) return "light";
      const x = Math.round(window.innerWidth * .5);
      const sampleYs = [Math.min(98, window.innerHeight * .12), Math.min(150, window.innerHeight * .18)];
      for (const y of sampleYs) {
        for (const element of document.elementsFromPoint(x, y)) {
          if (root.contains(element)) continue;
          const section = element.closest(sectionSelector);
          if (!section) continue;
          if (section.dataset.dgNavTheme) return section.dataset.dgNavTheme;
          if (section.id === "dgrFlow") {
            const merge = section.querySelector("#dgrMerge");
            const backdrop = section.querySelector(".dgr-merge-backdrop");
            return merge && backdrop && getComputedStyle(merge).visibility !== "hidden" &&
              Number(getComputedStyle(backdrop).opacity) >= .5 ? "dark" : "light";
          }
          return section.matches("#dgrProcess, .dg-clients-strip, .dg-web-footer-v2") ? "dark" : "light";
        }
      }
      return lastTheme || "light";
    }

    /* colour for the fixed transparent header: look at what is really behind the header strip
       (its middle line, at the left links, the logo and the right links) and take the majority */
    function themeOf(element) {
      const section = element.closest(sectionSelector);
      if (!section) return "";
      if (section.dataset.dgNavTheme) return section.dataset.dgNavTheme;
      if (section.id === "dgrFlow") {
        const merge = section.querySelector("#dgrMerge"), backdrop = section.querySelector(".dgr-merge-backdrop");
        return merge && backdrop && getComputedStyle(merge).visibility !== "hidden" && Number(getComputedStyle(backdrop).opacity) >= .5 ? "dark" : "light";
      }
      return section.matches("#dgrProcess, .dg-clients-strip, .dg-web-footer-v2") ? "dark" : "light";
    }
    /* the header logo has white lettering: on light backgrounds swap to the dark-lettered copy */
    let hdLogo = null, hdLogoSrc = "", hdLogoDark = "";
    function hdLogoFor(theme) {
      if (!hdLogo) {
        hdLogo = hdBar.querySelector(".dg-wd-nav__logo"); if (!hdLogo) return;
        hdLogoSrc = hdLogo.getAttribute("src"); hdLogoDark = hdLogoSrc.replace(/digiglow-header-logo\.webp/, "digiglow-header-logo-dark.webp");
        if (hdLogoDark !== hdLogoSrc) new Image().src = hdLogoDark;
      }
      const want = theme === "light" ? hdLogoDark : hdLogoSrc;
      if (want && hdLogo.getAttribute("src") !== want) hdLogo.setAttribute("src", want);
    }
    function hdThemeHere() {
      const y = Math.round((hdBar.firstElementChild ? hdBar.firstElementChild.offsetHeight : 90) / 2);
      let dark = 0, light = 0;
      [.22, .5, .78].forEach(fx => {
        for (const element of document.elementsFromPoint(Math.round(window.innerWidth * fx), y)) {
          if (root.contains(element) || hdBar.contains(element)) continue;
          const t = themeOf(element);
          if (t) { if (t === "dark") dark++; else light++; break; }
        }
      });
      return dark || light ? (dark > light ? "dark" : "light") : lastTheme || "light";
    }

    function updateHeaderState() {
      rafId = 0;
      const scrollTop = window.scrollY || html.scrollTop || 0;
      const maxScroll = Math.max(1, html.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, scrollTop / maxScroll));
      root.style.setProperty("--dg-page-progress", progress.toFixed(5));
      root.classList.toggle("is-at-top", scrollTop < 36);
      const railEnterAt = Math.max(120, Math.min(170, window.innerHeight * .15));
      const railExitAt = Math.max(44, Math.min(82, window.innerHeight * .075));
      if (window.innerWidth <= 1024) railActive = false;
      else if (!railActive && scrollTop >= railEnterAt) railActive = true;
      else if (railActive && scrollTop <= railExitAt) railActive = false;
      root.classList.toggle("is-rail", railActive);
      root.classList.toggle("is-compact", !railActive && scrollTop > 70);

      const nextTheme = findThemeFromPoint();
      if (nextTheme !== lastTheme) {
        lastTheme = nextTheme;
        root.dataset.theme = nextTheme;
      }
      /* fixed transparent header: text colour follows the section under it (white on dark, dark on light) */
      if (hdBar) { const t = scrollTop < 36 ? topTheme() : hdThemeHere(); if (hdBar.dataset.theme !== t) { hdBar.dataset.theme = t; hdLogoFor(t); } hdBar.classList.toggle("is-tint", scrollTop >= 36 && !!document.querySelector(".dgp")); } /* tint only on single project pages (.dgp) */
      /* hide the header once the footer reaches it (on every page that has the shared footer) */
      if (hdBar) {
        footEl = footEl || document.querySelector(".dg-web-footer-v2");
        const off = !!footEl && !menuOpen && footEl.getBoundingClientRect().top < (hdBar.firstElementChild ? hdBar.firstElementChild.offsetHeight : 100);
        if (hdBar.classList.contains("is-off") !== off) {
          hdBar.classList.toggle("is-off", off);
          if (off) { const dr = hdBar.querySelector("[data-dg-hd-drop]"), sv = hdBar.querySelector("[data-dg-hd-svc]"); if (dr) dr.classList.remove("is-open"); if (sv) sv.setAttribute("aria-expanded", "false"); hdBar.classList.remove("is-drop"); }
        }
      }
    }

    function requestHeaderUpdate() {
      if (!rafId) rafId = window.requestAnimationFrame(updateHeaderState);
    }

    function getMenuFocusable() {
      return Array.from(menu.querySelectorAll(focusableSelector)).filter(element =>
        !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true" &&
        element.getClientRects().length > 0
      );
    }

    function setMenuState(open) {
      menuOpen = open;
      root.classList.toggle("is-menu-open", open);
      html.classList.toggle("dg-wd-menu-open", open);
      document.body.classList.toggle("dg-wd-menu-open", open);
      openButton.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      menu.inert = !open;
      bar.inert = open;
    }

    function openMenu() {
      if (menuOpen) return;
      lastFocusedElement = document.activeElement;
      setMenuState(true);
      menuFocusTimer = window.setTimeout(() => {
        menuFocusTimer = 0;
        if (menuOpen) closeButton.focus({ preventScroll: true });
      }, 80);
    }

    function closeMenu() {
      if (!menuOpen) return;
      window.clearTimeout(menuFocusTimer);
      menuFocusTimer = 0;
      setMenuState(false);
      const target = lastFocusedElement?.isConnected ? lastFocusedElement : openButton;
      target.focus({ preventScroll: true });
      requestHeaderUpdate();
    }

    openButton.addEventListener("click", openMenu);
    closeButton.addEventListener("click", closeMenu);
    menu.addEventListener("pointermove", event => {
      if (!menuOpen || event.pointerType === "touch" || reduceMotion.matches) return;
      const x = (event.clientX / window.innerWidth) * 100;
      const y = (event.clientY / window.innerHeight) * 100;
      menu.style.setProperty("--dg-menu-x", Math.max(0, Math.min(100, x)).toFixed(2) + "%");
      menu.style.setProperty("--dg-menu-y", Math.max(0, Math.min(100, y)).toFixed(2) + "%");
    }, { passive: true });

    document.addEventListener("keydown", event => {
      if (!menuOpen) return;
      if (event.key === "Escape") { closeMenu(); return; }
      if (event.key !== "Tab") return;
      const focusable = getMenuFocusable();
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    });

    menu.addEventListener("click", event => {
      if (event.target.closest("a[href]")) closeMenu();
    });
    ["scroll", "resize"].forEach(type => window.addEventListener(type, requestHeaderUpdate, { passive: true }));
    window.addEventListener("pageshow", () => { closeMenu(); requestHeaderUpdate(); });
    requestHeaderUpdate();

    /* static transparent header (Sugartia style): the bar leaves the fixed layer and sits at the top of the page,
       scrolling away with it; the full-screen menu (phones/tablets) stays in the fixed layer */
    const hd = document.createElement("div");
    hd.className = "dg-wd-nav dg-hd";
    hd.appendChild(bar);
    document.body.prepend(hd);
    function topTheme() {
      const first = Array.from(document.querySelectorAll(sectionSelector)).find(el => !root.contains(el) && !hd.contains(el));
      if (!first) return "dark";
      if (first.dataset.dgNavTheme) return first.dataset.dgNavTheme;
      return first.matches("#dgrProcess, .dg-clients-strip, .dg-web-footer-v2") ? "dark" : "light";
    }
    hd.dataset.theme = topTheme(); hdBar = hd; hdLogoFor(hd.dataset.theme); requestHeaderUpdate();
    if (hdDrop && hdSvc) {
      let dropTimer = 0;
      const dropCats = [...hdDrop.querySelectorAll(".dg-mega__cat")];
      const dropAct = c => dropCats.forEach(x => x.classList.toggle("is-active", x === c));
      dropCats.forEach(c => { c.querySelector(".dg-mega__head")?.addEventListener("mouseenter", () => dropAct(c)); c.addEventListener("focusin", () => dropAct(c)); });
      const setDrop = open => {
        window.clearTimeout(dropTimer);
        if (open && !hdDrop.classList.contains("is-open")) dropAct(dropCats.find(c => c.querySelector(".is-current")) || dropCats[0]);
        hd.classList.toggle("is-drop", open); hdDrop.classList.toggle("is-open", open);
        hdSvc.setAttribute("aria-expanded", String(open));
      };
      const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)");
      hdSvc.addEventListener("click", event => setDrop(hoverable.matches && event.detail > 0 ? true : !hdDrop.classList.contains("is-open")));
      hdSvc.addEventListener("mouseenter", () => { if (hoverable.matches) setDrop(true); });
      hdDrop.addEventListener("mouseenter", () => window.clearTimeout(dropTimer));
      [hdSvc, hdDrop].forEach(el => el.addEventListener("mouseleave", () => { if (!hoverable.matches) return; window.clearTimeout(dropTimer); dropTimer = window.setTimeout(() => setDrop(false), 220); }));
      document.addEventListener("click", event => { if (!hd.contains(event.target)) setDrop(false); });
      document.addEventListener("keydown", event => { if (event.key === "Escape" && hdDrop.classList.contains("is-open")) { setDrop(false); hdSvc.focus(); } });
      hdDrop.addEventListener("click", event => { if (event.target.closest("a[href]")) setDrop(false); });
      window.addEventListener("resize", () => { if (window.innerWidth <= 1024) setDrop(false); }, { passive: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader, { once: true });
  } else {
    initHeader();
  }
  window.addEventListener("elementor/frontend/init", () => window.setTimeout(initHeader, 80));
})();
/* cursor trail (all pages): a thin streak that follows the normal cursor with a slight lag,
   black at the tail -> wine -> pink at the head. A page can opt out with <body data-dg-no-trail>. */
(() => {
  "use strict";
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)"), still = window.matchMedia("(prefers-reduced-motion: reduce)");
  function start() {
    if (!fine.matches || still.matches || document.body.hasAttribute("data-dg-no-trail") || document.querySelector(".dg-trail")) return;
    const cv = document.createElement("canvas"), cx = cv.getContext("2d");
    cv.className = "dg-trail"; cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:2147483000;pointer-events:none";
    document.body.appendChild(cv);
    const N = 22, pts = [], m = { x: 0, y: 0 }, f = { x: 0, y: 0 };
    let dpr = 1, raf = 0, live = false;
    const size = () => { dpr = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); };
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    const BLACK = [7, 9, 13], WINE = [103, 0, 51], PINK = [255, 7, 133];
    function frame() {
      raf = 0;
      f.x += (m.x - f.x) * 0.22; f.y += (m.y - f.y) * 0.22;
      pts.push({ x: f.x, y: f.y }); if (pts.length > N) pts.shift();
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
      let span = 0; for (let i = 1; i < pts.length; i++) span += Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y);
      if (span > 1.5) {
        cx.lineCap = "round"; cx.lineJoin = "round";
        for (let i = 2; i < pts.length; i++) {
          const k = i / (pts.length - 1), c = k < 0.5 ? mix(BLACK, WINE, k * 2) : mix(WINE, PINK, (k - 0.5) * 2);
          const a = pts[i - 2], b = pts[i - 1], p = pts[i];
          cx.beginPath(); cx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); cx.quadraticCurveTo(b.x, b.y, (b.x + p.x) / 2, (b.y + p.y) / 2);
          cx.strokeStyle = "rgba(" + c[0].toFixed(0) + "," + c[1].toFixed(0) + "," + c[2].toFixed(0) + "," + Math.min(1, k * 1.25).toFixed(3) + ")";
          cx.lineWidth = 0.6 + 3.4 * k; cx.stroke();
        }
      }
      if (live || span > 0.5) raf = requestAnimationFrame(frame); /* keep going until the streak has shrunk away */
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    let idle = 0;
    window.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      if (!live && !pts.length) { f.x = e.clientX; f.y = e.clientY; }
      m.x = e.clientX; m.y = e.clientY; live = true; clearTimeout(idle); idle = setTimeout(() => { live = false; }, 120); kick();
    }, { passive: true });
    document.addEventListener("pointerleave", () => { live = false; pts.length = 0; cx.clearRect(0, 0, cv.width, cv.height); });
    window.addEventListener("resize", size, { passive: true }); size();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true }); else start();
})();
