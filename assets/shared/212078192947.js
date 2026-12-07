
(() => {
  const pages = {
    home: {
      file: "index.html",
      elSlug: "",
      enSlug: "en",
      contact: "contact.html"
    },
    reels: {
      elSlug: "service-reels",
      enSlug: "service-reels-en",
      file: "reels.html",
      contact: "contact.html?service=reels"
    },
    about: {
      elSlug: "about",
      enSlug: "about-en",
      file: "about.html",
      contact: "contact.html"
    },
    works: {
      elSlug: "works",
      enSlug: "works-en",
      file: "projects.html",
      contact: "contact.html"
    },
    blog: {
      elSlug: "blog",
      enSlug: "blog-en",
      file: "blog.html",
      contact: "contact.html"
    },
    privacy: { elSlug: "privacy-policy", enSlug: "privacy-policy-en", file: "privacy-policy.html", contact: "contact.html" },
    cookies: { elSlug: "cookie-policy", enSlug: "cookie-policy-en", file: "cookie-policy.html", contact: "contact.html" },
    terms: { elSlug: "terms-of-use", enSlug: "terms-of-use-en", file: "terms-of-use.html", contact: "contact.html" },
    "wd": { elSlug: "service-web-development", enSlug: "service-web-development-en", file: "service-web-development.html", contact: "contact.html?service=web" },
    "wd-sites": { elSlug: "websites-eshops", enSlug: "websites-eshops-en", file: "web-development.html", contact: "contact.html?service=web" },
    "wd-support": { elSlug: "service-web-development-support-maintenance", enSlug: "service-web-development-support-maintenance-en", file: "service-web-development-support-maintenance.html", contact: "contact.html?service=support" },
    "dm": { elSlug: "service-digital-marketing", enSlug: "service-digital-marketing-en", file: "service-digital-marketing.html", contact: "contact.html?service=social" },
    "dm-ads": { elSlug: "service-digital-marketing-google-meta-ads", enSlug: "service-digital-marketing-google-meta-ads-en", file: "service-digital-marketing-google-meta-ads.html", contact: "contact.html?service=ads" },
    "dm-seo": { elSlug: "service-digital-marketing-seo", enSlug: "service-digital-marketing-seo-en", file: "service-digital-marketing-seo.html", contact: "contact.html?service=dm" },
    "dm-email": { elSlug: "service-digital-marketing-email-marketing", enSlug: "service-digital-marketing-email-marketing-en", file: "service-digital-marketing-email-marketing.html", contact: "contact.html?service=dm" },
    "events": { elSlug: "service-event-management", enSlug: "service-event-management-en", file: "service-event-management.html", contact: "contact.html?service=events" },
    "events-conf": { elSlug: "service-event-management-conferences-exhibitions", enSlug: "service-event-management-conferences-exhibitions-en", file: "service-event-management-conferences-exhibitions.html", contact: "contact.html?service=events" },
    "events-corporate": { elSlug: "service-event-management-corporate-events", enSlug: "service-event-management-corporate-events-en", file: "service-event-management-corporate-events.html", contact: "contact.html?service=events" },
    "pr": { elSlug: "service-pr-communication", enSlug: "service-pr-communication-en", file: "service-pr-communication.html", contact: "contact.html?service=pr" },
    "pr-strategy": { elSlug: "service-pr-communication-communication-strategy", enSlug: "service-pr-communication-communication-strategy-en", file: "service-pr-communication-communication-strategy.html", contact: "contact.html?service=pr" },
    "pr-media": { elSlug: "service-pr-communication-media-relations", enSlug: "service-pr-communication-media-relations-en", file: "service-pr-communication-media-relations.html", contact: "contact.html?service=pr" },
    "strategy": { elSlug: "service-business-marketing-strategy", enSlug: "service-business-marketing-strategy-en", file: "service-business-marketing-strategy.html", contact: "contact.html?service=strategy" },
    "branding": { elSlug: "service-branding", enSlug: "service-branding-en", file: "service-branding.html", contact: "contact.html?service=branding" },
    "branding-identity": { elSlug: "service-branding-corporate-identity", enSlug: "service-branding-corporate-identity-en", file: "service-branding-corporate-identity.html", contact: "contact.html?service=branding" },
    "branding-graphic": { elSlug: "service-branding-graphic-design", enSlug: "service-branding-graphic-design-en", file: "service-branding-graphic-design.html", contact: "contact.html?service=branding" },
    "branding-ux": { elSlug: "service-branding-ux-ui-design", enSlug: "service-branding-ux-ui-design-en", file: "service-branding-ux-ui-design.html", contact: "contact.html?service=web" },
    "offline": { elSlug: "service-offline-advertising", enSlug: "service-offline-advertising-en", file: "service-offline-advertising.html", contact: "contact.html?service=offline" },
    "offline-tv": { elSlug: "service-offline-advertising-tv-radio-advertising", enSlug: "service-offline-advertising-tv-radio-advertising-en", file: "service-offline-advertising-tv-radio-advertising.html", contact: "contact.html?service=offline" },
    "offline-outdoor": { elSlug: "service-offline-advertising-outdoor-transit-advertising", enSlug: "service-offline-advertising-outdoor-transit-advertising-en", file: "service-offline-advertising-outdoor-transit-advertising.html", contact: "contact.html?service=offline" },
    "offline-promo": { elSlug: "service-offline-advertising-promotions-brand-activations", enSlug: "service-offline-advertising-promotions-brand-activations-en", file: "service-offline-advertising-promotions-brand-activations.html", contact: "contact.html?service=offline" },
    "film": { elSlug: "service-film-production", enSlug: "service-film-production-en", file: "service-film-production.html", contact: "contact.html?service=reels" },
    "film-spots": { elSlug: "service-film-production-commercial-spots", enSlug: "service-film-production-commercial-spots-en", file: "service-film-production-commercial-spots.html", contact: "contact.html?service=reels" },
    "film-exhibitions": { elSlug: "service-film-production-exhibition-conference-videos", enSlug: "service-film-production-exhibition-conference-videos-en", file: "service-film-production-exhibition-conference-videos.html", contact: "contact.html?service=reels" },
    "film-social": { elSlug: "service-film-production-social-media-content", enSlug: "service-film-production-social-media-content-en", file: "service-film-production-social-media-content.html", contact: "contact.html?service=reels" },
    "film-coverage": { elSlug: "service-film-production-photo-video-coverage", enSlug: "service-film-production-photo-video-coverage-en", file: "service-film-production-photo-video-coverage.html", contact: "contact.html?service=reels" }
  };

  const pagePath = s => (s ? "/" + s + "/" : "/"); const isLocal = !/(^|\.)digiglowmedia\.gr$/.test(window.location.hostname);
  const slug = window.location.pathname.split("/").filter(Boolean).pop() || "";
  const pageKey = slug === "" || slug === "index.html" ? "home" : Object.keys(pages).find(key => (
    slug === pages[key].elSlug || slug === pages[key].enSlug || slug === pages[key].file
  ));

  document.querySelectorAll(".dg-web-footer-v2[data-dg-footer]").forEach(root => {
    const isEnglish = slug.endsWith("-en") || root.dataset.dgFooterLocale === "en";

    root.querySelectorAll("[data-dg-footer-page]").forEach(link => {
      const key = link.dataset.dgFooterPage;
      const page = pages[key];
      if (!page) return;

      const destinationSlug = isEnglish ? page.enSlug : page.elSlug;
      link.href = isLocal && page.file ? page.file : new URL(pagePath(destinationSlug), window.location.origin).href;

      const active = key === pageKey;
      active ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current");
    });

    root.querySelectorAll("[data-dg-footer-contact]").forEach(link => {
      link.href = pageKey ? pages[pageKey].contact : "contact.html";
    });
    /* newsletter: checks the email and thanks the visitor. It sends nothing yet; the email is announced as the
       "dg:newsletter" event so the real sign up (WordPress or a mail service) can be connected later */
    root.querySelectorAll("[data-dg-newsletter]").forEach(form => {
      const note = form.parentElement.querySelector("[data-dg-newsletter-note]");
      form.addEventListener("submit", event => {
        event.preventDefault();
        const input = form.querySelector("input[type=email]");
        const email = input.value.trim();
        if (!email || !input.checkValidity()) { note.textContent = "Γράψτε ένα έγκυρο email"; input.focus(); return; }
        document.dispatchEvent(new CustomEvent("dg:newsletter", {detail: {email}}));
        note.textContent = "Ευχαριστούμε για την εγγραφή";
        form.reset();
      });
    });
  });
})();
