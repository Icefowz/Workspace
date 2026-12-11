/* Project pages builder: one page per entry of content.js -> projects/project-<slug>.html in Workspace.
   Design = project.html (the Avenue page): its <style> and <script> are used as they are, and the markup below follows it section by section
   (hero, facts, brief, work samples, after, ask form, related projects).
   Header, footer and header scripts are copied from index.html, like pages-src/build-pages.js.
   It also links each card's "Δείτε το project" button on pages-src/projects/body.html to its page.
   Order: node services-src/build-services.js, node projects-src/build-projects.js, node pages-src/build-pages.js, node blog-src/build-blog.js */
const fs = require('fs');
const path = require('path');
const EXT = require('../pages-src/externalize.js');
const S = __dirname + '/', W = path.resolve(__dirname, '..') + '/';
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const PROJECTS = require('./content.js');

/* shared header and footer from index.html (same cuts as build-pages.js) */
const all = read(W + 'index.html');
const L = all.split('\n');
const find = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('not found ' + re); };
const hdrStart = find(/^<header id="dgmHeader"/), hdrEnd = find(/^<\/header>/, hdrStart);
const hdrCssStart = find(/^<style>/, hdrEnd), hdrCssEnd = find(/^<\/style>/, hdrCssStart);
const hdrJsStart = find(/^<script>/, hdrCssEnd), hdrJsEnd = find(/^<\/script>/, hdrJsStart);
const ftStart = find(/^<!-- DigiGlow footer -->/), ftEnd = find(/^<\/script>/, find(/^<div class="dg-web-footer-v2"/, ftStart));
const cur = '<a class="is-current" href="https://digiglowmedia.gr/" aria-current="page" data-dg-page-link="home">';
const header = L.slice(hdrStart, hdrEnd + 1).join('\n').replace(cur, '<a href="https://digiglowmedia.gr/" data-dg-page-link="home">');
const headerCss = L.slice(hdrCssStart, hdrCssEnd + 1).join('\n');
const headerJs = L.slice(hdrJsStart, hdrJsEnd + 1).join('\n');
const footer = L.slice(ftStart, ftEnd + 1).join('\n');
const a = all.indexOf('/* Υπηρεσίες pop-out toggle (header menu + footer) */');
const svcJs = all.slice(a, all.indexOf('})();', a) + 5);
const tb = all.indexOf('<button type="button" class="dg-top"');
const top = all.slice(tb, all.indexOf('</script>', tb) + 9);

/* the design: style + script of project.html */
const tpl = read(S + 'project.html');
const style = tpl.match(/<style>[\s\S]*?<\/style>/)[0];
const script = tpl.match(/<script[^>]*>[\s\S]*?<\/script>/)[0];

/* the Projects page cards: image, tags and short text for "Συναφή έργα" (cards.js); the cards use the
   900 px copies and the gallery the 720 px copies from make-small.js when they are up to date */
const { cards, cardOf, cardPicture, GALLERY_W, galleryPicture } = require('./cards.js');
const BODY = W + 'pages-src/projects/body.html';
const stale = PROJECTS.filter((p) => cardPicture(p) !== `assets/projects/cards/${p.slug}.webp`).map((p) => p.slug);
if (stale.length) console.log(`card pictures at full size for ${stale.join(', ')}, run node projects-src/make-small.js (needs sharp) for the small copies`);
const staleG = PROJECTS.filter((p) => (p.gallery || []).some((g) => g.img && !galleryPicture(g.img) && (imgSize(g.img) || [0])[0] > GALLERY_W)).map((p) => p.slug);
if (staleG.length) console.log(`gallery pictures without a ${GALLERY_W} px copy in ${staleG.join(', ')}, run node projects-src/make-small.js (needs sharp)`);

/* the form card = the request card of the service pages (dgpf: admin-ajax + Turnstile), cut from a built category page so it stays identical.
   It sits inside the project page's own "ask" section (title and text from content.js). The tag shows the project,
   project-option sends "project-<slug>". */
const SVC = read(W + 'service-web-development.html');
const FORM = SVC.match(/ *<div class="dgpf-form-wrap">[\s\S]*?<script src="https:\/\/challenges\.cloudflare\.com[^"]*"[^>]*><\/script>/);
if (!FORM) throw new Error('dgpf form card not found in service-web-development.html, run services-src/build-services.js first');
const DGPF_CSS = read(W + 'services-src/dgpf.css') + `
/* the card outside .dgpf-section: the variables and box sizing that section gives it (same as .dgs-cta in services.css) */
.dgp-form .dgpf-form-wrap { --dgpf-ink: #11122f; --dgpf-muted: #6d7088; --dgpf-purple: #c32d81; --dgpf-line: linear-gradient(90deg, #c32d81 0%, #de469a 52%, #ee8bb4 100%); min-width: 0; }
.dgp-form .dgpf-form-wrap, .dgp-form .dgpf-form-wrap *, .dgp-form .dgpf-form-wrap *::before, .dgp-form .dgpf-form-wrap *::after { box-sizing: border-box; }
.dgp-form .dgpf-form-wrap :is(h2, h3, p, a, button, input, textarea, label) { font-family: "Manrope", sans-serif; }
.dgp-form .dgpf-form-wrap { width: 100%; max-width: 460px; justify-self: end; align-self: center; }
.dgp-form .dgpf-card { padding: 22px; border-radius: 22px; }
.dgp-form .dgpf-form, .dgp-form .dgpf-row { gap: 10px; }
.dgp-form .dgpf-field label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.dgp-form .dgpf-field input { height: 44px; }
.dgp-form .dgpf-field textarea { min-height: 84px; padding: 12px 14px; }
@media (max-width: 768px) { .dgp-form .dgpf-field textarea { min-height: 132px; } } /* phones use 16px text, so the placeholder needs 4 lines */
.dgp-form .dgpf-privacy { margin-top: 10px; }
.dgp-form .dgpf-submit-shell { font-size: 13px; }
.dgp-form .dgpf-submit-row .dgpf-submit, .dgp-form .dgpf-submit-row .dgpf-submit-overlay { min-height: 46px; padding: 10px 16px; letter-spacing: .06em; }
.dgp-form .dgpf-submit-light { height: 1.5rem; }
.dgp-form .dgpf-form-status:empty { display: none; }
@media (max-width: 1033px) { .dgp-form .dgpf-form-wrap { max-width: none; justify-self: stretch; } }
@media (max-width: 480px) { .dgp-form .dgpf-row { grid-template-columns: minmax(0, 1fr); } .dgp-form .dgpf-card { padding: 18px; } }
`, DGPF_JS = read(W + 'services-src/dgpf.js');
const requestForm = (p) => FORM[0]
  .replace(/ *<div class="dgpf-card-topbar"[\s\S]*?PROJECT_REQUEST\.DG<\/div>\s*<\/div>\n/, '')
  .replace(/ *<div class="dgpf-card-header">[\s\S]*?<\/p>\s*<\/div>\s*<\/div>\n/, '')
  .replace(/ *<p class="dgpf-service-tag">[\s\S]*?<\/p>\n/, '')
  .replace(/ *<span class="dgpf-submit-icon"[\s\S]*?<\/svg>\s*<\/span>\n/g, '')
  .replace(/(<div class="dgpf-privacy">)\s*<svg[\s\S]*?<\/svg>/, '$1')
  .replace(/name="project-option" value="[^"]*"/, `name="project-option" value="project-${p.slug}"`);

/* full client name: oneWord in content.js joins the two halves of the title into one word (ProHome, TechSaloniki) */
const full = (p) => (p.oneWord ? p.name + p.accent : p.name + ' ' + p.accent);

const ICONS = {
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  social: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/>',
  ads: '<path d="M3 11l15-6v14L3 13z"/><path d="M7 13v5a2 2 0 0 0 4 0v-3"/>',
  support: '<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
  chart: '<path d="M4 19l6-6 4 4 6.5-8"/><path d="M15 9h5.5v5.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 5.2a3.3 3.3 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.3 3.5 5.2"/>',
};
const ARROW = '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M8 7h9v9"/></svg>';
const attr = (s) => String(s || '').replace(/&(?!amp;|#?\w+;)/g, '&amp;').replace(/"/g, '&quot;');
/* the pages live in Workspace/projects/; every link to them is written from the site root (projects/project-<slug>.html) */
const DIR = 'projects/';
const fileOf = (p) => `${DIR}project-${p.slug}.html`;

/* all = the Events template: every sample is shown, one under the other, so none starts hidden */
function sample(p, w, i, all) {
  const id = `dgp-${w.key}`;
  let fig;
  if (w.kind === 'reel') {
    const im = w.imgs || [p.hero];
    const pick = (k) => im[k % im.length];
    const mid = w.video
      /* no autoplay (it downloads the whole video at once, even in a hidden tab): the work script plays it only while its sample is shown and on screen */
      ? `<figure><video src="${w.video}" poster="${pick(1)}" muted loop playsinline preload="none" data-dgp-play aria-label="${attr(w.alt)}" style="width:100%;height:100%;object-fit:cover;display:block"></video></figure>`
      : `<figure><img src="${pick(1)}" alt="${attr(w.alt)}" loading="lazy"><span class="dgp-play" aria-hidden="true"></span></figure>`;
    fig = `<div class="dgp-reel">
            <figure><img src="${pick(0)}" alt="" loading="lazy"></figure>
            ${mid}
            <figure><img src="${pick(2)}" alt="" loading="lazy"></figure>
          </div>`;
  } else if (w.kind === 'print') {
    fig = `<div class="dgp-print" aria-hidden="true">
            <div class="dgp-menu dgp-menu--a"><b>${w.brand}</b><small>${w.a}</small></div>
            <div class="dgp-menu dgp-menu--b"><b>${w.brand}</b><small>${w.b}</small></div>
            <div class="dgp-card">${w.brand}</div>
          </div>`;
  } else {
    fig = `<div class="dgp-shot"><img src="${w.img || p.hero}" alt="${attr(w.alt)}" loading="lazy" decoding="async"></div>`;
  }
  return `      <section class="dgp-sample" id="${id}"${all ? ' data-dgp-reveal tabindex="-1"' : i ? ' hidden' : ' data-dgp-reveal'}>
        <figure>
          ${fig}
          <figcaption class="dgp-note">${w.note}</figcaption>
        </figure>
        <div>
          <h3>${w.title}</h3>
          <p>${w.text}</p>
          <ul class="dgp-list">${w.list.map((x) => `<li>${x}</li>`).join('')}</ul>
        </div>
      </section>`;
}

/* gallery: every photo of the project from the old site (content.js "gallery"), under the samples of "Η δουλειά μας" */
const GALLERY_CSS = `
.dgp-gallery { margin-top: clamp(48px, 6vw, 80px); padding-top: clamp(32px, 4vw, 48px); border-top: 1px solid rgba(255, 255, 255, 0.1); }
.dgp-gallery__t { font-size: clamp(22px, 2vw, 30px); font-weight: 800; line-height: 1.1; letter-spacing: -0.01em; }
.dgp .dgp-gallery__t { margin-bottom: clamp(20px, 2.4vw, 30px); } /* .dgp h3 { margin: 0 } was winning, so the title sat on the pictures */
.dgp-gallery__grid { columns: 3; column-gap: 14px; }
.dgp-gallery__grid figure { break-inside: avoid; margin: 0 0 14px; border-radius: 18px; overflow: hidden; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12); background: #1b1219; }
.dgp-gallery__grid img, .dgp-gallery__grid video { display: block; width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 1033px) { .dgp-gallery__grid { columns: 2; } }
@media (max-width: 768px) { .dgp-gallery__grid { column-gap: 10px; } .dgp-gallery__grid figure { margin-bottom: 10px; border-radius: 14px; } }
/* with the script on, the grid becomes 3 (or 2) real columns that it fills item by item; without it, CSS columns show everything */
.dgp-gallery__grid.is-mas { columns: auto; display: flex; align-items: flex-start; gap: 14px; }
.dgp-gallery__col { flex: 1 1 0; min-width: 0; }
.dgp-gallery__grid figure[hidden] { display: none; }
@media (max-width: 768px) { .dgp-gallery__grid.is-mas { gap: 10px; } }
.dgp-gallery__more { display: flex; justify-content: center; margin-top: clamp(14px, 2vw, 26px); }
/* 3D tilt: the picture under the cursor tilts toward it, with a soft glare that follows the cursor (mouse devices only;
   the angles and glare position come from the gallery tilt script in project.html as --rx, --ry, --gx, --gy) */
@media (hover: hover) and (pointer: fine) {
  .dgp-gallery__grid figure { position: relative; transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(var(--ts, 1)); transition: transform 0.55s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.4s; }
  .dgp-gallery__grid figure.is-tilt { transition: transform 0.12s linear, box-shadow 0.4s; box-shadow: 0 24px 44px -26px rgba(103, 0, 51, 0.55), 0 0 0 1px rgba(23, 16, 26, 0.08); }
  .dgp-gallery__grid figure::after { content: ""; position: absolute; inset: 0; z-index: 2; border-radius: inherit; pointer-events: none; opacity: 0; transition: opacity 0.4s; background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0) 55%); }
  .dgp-gallery__grid figure.is-tilt::after { opacity: 1; }
}
@media (prefers-reduced-motion: reduce) { .dgp-gallery__grid figure { transform: none !important; } .dgp-gallery__grid figure::after { display: none; } }
`;
/* pixel size of a gallery picture (WebP, JPEG or PNG header), so the page knows each item's shape before it loads */
function imgSize(rel) {
  try {
    const b = fs.readFileSync(path.join(__dirname, '..', rel));
    if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const t = b.toString('ascii', 12, 16);
      if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
      if (t === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
      if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    }
    if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i < b.length - 9;) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1];
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + b.readUInt16BE(i + 2);
      }
    }
  } catch (e) { /* missing file: the item just has no size hint */ }
  return null;
}
/* srcset for a gallery picture: its 720 px copy and the full picture; a column is a third of the page
   (half under 1034px), so the browser picks the copy on laptops and big screens and the full one where it needs it */
function gallerySet(img) {
  const small = galleryPicture(img), s = imgSize(img);
  if (!small || !s) return '';
  return ` srcset="${small} ${GALLERY_W}w, ${img} ${s[0]}w" sizes="(max-width: 1033px) 50vw, 33vw"`;
}
/* gallery: one masonry; the gallery script in project.html shows 6 items, then 6 more per "Δείτε περισσότερα",
   always putting the next item in the shortest column, so the columns stay even and nothing already shown moves */
function gallery(p) {
  if (!p.gallery || !p.gallery.length) return '';
  const fig = (g, media) => {
    const s = imgSize(g.video ? g.poster : g.img);
    return `          <figure${s ? ` style="aspect-ratio: ${s[0]} / ${s[1]}"` : ''}>${media}</figure>`;
  };
  return `
      <div class="dgp-gallery" data-dgp-reveal>
        <h3 class="dgp-gallery__t">Περισσότερα <span class="dgp-grad">από το έργο</span></h3>
        <div class="dgp-gallery__grid">
${p.gallery.map((g, i) => (g.video
    /* no autoplay: the gallery script plays a video only while it is on screen. Past the first 6 the poster waits in
       data-poster (browsers fetch a poster even for a hidden video) and the script sets it when its batch opens */
    ? fig(g, `<video src="${g.video}" ${i < 6 || p.gallery.length <= 6 ? 'poster' : 'data-poster'}="${g.poster}" muted loop playsinline preload="none" aria-label="${attr(g.alt)}"></video>`)
    : fig(g, `<img src="${g.img}"${gallerySet(g.img)} alt="${attr(g.alt)}" loading="lazy" decoding="async">`))).join('\n')}
        </div>${p.gallery.length > 6 ? `
        <div class="dgp-gallery__more"><button type="button" class="dgp-btn" data-dgp-more>Δείτε περισσότερα</button></div>` : ''}
      </div>`;
}

/* ===== Events template (content in events.js) ===== */
const EVENTS = require('./events.js');
for (const s of Object.keys(EVENTS)) if (!PROJECTS.some((p) => p.slug === s)) console.log('events.js names a project that is not in content.js:', s);
/* the title: name and accent on two lines, sized so the longest line always fits the cover (cqi = width of the cover text) */
function eventTitle(p) {
  const lines = p.oneWord ? [p.name + p.accent] : [p.name, p.accent];
  const fit = (100 / (Math.max(...lines.map((l) => l.length)) * 0.6)).toFixed(2);
  const h = p.oneWord ? `${p.name}<span class="dgp-grad">${p.accent}</span>` : `${p.name}<br><span class="dgp-grad">${p.accent}</span>`;
  return `<h1 class="dge-title" style="--fit:${fit}cqi">${h}</h1>`;
}
/* the small picture for a thumbnail or a story photo: its 720 px copy when it exists */
const smallOf = (img) => galleryPicture(img) || img;
function eventCover(p, e) {
  const [first] = e.shots;
  return `  <section class="dge-cover" data-dg-nav-theme="dark" aria-label="${attr(strip(full(p)))}">
    <div class="dge-photos">
${e.shots.map(([img, , alt, pos], i) => `      <img class="dge-shot" data-shot="${i}" src="${img}" alt="${attr(alt)}"${pos ? ` style="object-position: ${pos}"` : ''}${i ? ' hidden loading="lazy"' : ' fetchpriority="high"'} decoding="async">`).join('\n')}
    </div>
    <div class="dge-shade" aria-hidden="true"></div>
    <div class="dge-type">
      <nav class="dgp-crumbs dge-crumbs" aria-label="Διαδρομή"><a href="index.html">Αρχική</a><span aria-hidden="true">›</span><a href="projects.html">Τα Project μας</a><span aria-hidden="true">›</span><span aria-current="page">${full(p)}</span></nav>
      <p class="dge-eyebrow"><span class="dge-service">${e.service}</span><b aria-hidden="true">/</b>${e.city}</p>
      ${eventTitle(p)}
      <div class="dge-foot">
        <p>${e.line}</p>
        <div class="dge-actions">${e.reel ? `
          <button type="button" class="dge-play" data-dge-reel aria-haspopup="dialog" aria-controls="dge-reel"><span aria-hidden="true">▶</span>Δείτε το reel<small>${e.reel.time}</small></button>` : ''}${p.live ? `
          <a class="dge-live" href="${p.live}" target="_blank" rel="noopener">Live project ${ARROW}</a>` : ''}
        </div>
      </div>
    </div>
  </section>
${e.shots.length > 1 ? `  <div class="dge-strip" data-dg-nav-theme="dark"><div class="dge-strip__in">
    <span class="dge-strip__t">${e.strip}</span>
    <div class="dge-shots" role="group" aria-label="Φωτογραφία εξωφύλλου">
${e.shots.map(([img, label], i) => `      <button type="button" class="dge-pick" data-select="${i}" aria-pressed="${!i}"><img src="${smallOf(img)}" alt="" loading="lazy" decoding="async"><span>${label}</span></button>`).join('\n')}
    </div>
  </div></div>` : ''}${e.reel ? `
  <dialog class="dge-dialog" id="dge-reel" aria-label="Reel ${attr(strip(full(p)))}">
    <button type="button" class="dge-close" data-dge-close aria-label="Κλείσιμο">✕</button>
    <video src="${e.reel.video}" poster="${e.reel.poster}" controls playsinline preload="none"></video>
  </dialog>` : ''}`;
}
/* the story chapter: two photos at their own shape (nothing cut), each with its caption */
function eventStory(e) {
  if (!e.story) return '';
  const s = e.story;
  return `
      <div class="dge-story" data-dg-nav-theme="light">
        <div class="dge-story__intro" data-dgp-reveal>
          <div><p class="dge-tag">Το έργο</p><h2 class="dgp-h2">${s.t[0]}<br><span class="dgp-grad">${s.t[1]}</span></h2></div>
          <p>${s.p}</p>
        </div>
        <div class="dge-seq${s.pics.some(([img]) => { const z = imgSize(img); return z && z[1] > z[0]; }) ? ' dge-seq--tall' : ''}" data-dgp-reveal>
${s.pics.map(([img, cap, alt]) => { const sz = imgSize(img) || [3, 2], sm = galleryPicture(img); return `          <figure><img src="${img}"${sm ? ` srcset="${sm} ${GALLERY_W}w, ${img} ${sz[0]}w" sizes="(max-width: 768px) 92vw, 55vw"` : ''} width="${sz[0]}" height="${sz[1]}" alt="${attr(alt)}" loading="lazy" decoding="async"><figcaption>${cap}</figcaption></figure>`; }).join('\n')}
        </div>
      </div>`;
}
const EVENT_CSS = `
/* ===== Events template: cover, film strip, story ===== */
.dge-cover { position: relative; height: min(78svh, 760px); min-height: 540px; background: #0b070a; color: #fff; isolation: isolate; overflow: hidden; }
.dge-photos, .dge-shade, .dge-shot { position: absolute; inset: 0; width: 100%; height: 100%; }
.dge-shot { object-fit: cover; animation: dge-in .35s ease-out both; }
.dge-shot[hidden] { display: none; }
@keyframes dge-in { from { opacity: 0; } to { opacity: 1; } }
.dge-shade { z-index: 1; background: linear-gradient(90deg, rgba(15, 5, 13, .94) 0%, rgba(26, 8, 21, .76) 29%, rgba(26, 8, 21, 0) 70%), linear-gradient(0deg, rgba(11, 7, 10, .51) 0%, rgba(11, 7, 10, 0) 42%), linear-gradient(180deg, rgba(11, 7, 10, .55) 0%, rgba(11, 7, 10, 0) 22%); }
.dge-type { position: relative; z-index: 2; height: 100%; box-sizing: border-box; width: min(1240px, calc(100% - 2 * var(--gut))); margin: 0 auto; padding: clamp(118px, 11vw, 150px) 0 clamp(30px, 4.4vw, 60px); display: flex; flex-direction: column; align-items: flex-start; container-type: inline-size; }
.dgp .dge-crumbs { margin-bottom: 18px; color: rgba(255, 255, 255, .78); }
.dge-crumbs a { color: #fff; }
.dgp .dge-eyebrow { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0 0 auto; color: #fff; font: 600 12px/1.45 var(--sans); letter-spacing: .1em; text-transform: uppercase; text-shadow: 0 1px 5px #07090d; }
.dge-eyebrow b { font-weight: 400; color: rgba(255, 255, 255, .7); }
.dge-service { display: inline-flex; align-items: center; gap: .4em; padding: .43em .9em; border: 1px solid rgba(255, 255, 255, .3); border-radius: 999px; background: rgba(11, 7, 10, .76); font-weight: 700; letter-spacing: .06em; text-shadow: none; }
.dge-service::before { content: "#"; color: #ff7cc0; font-weight: 800; }
.dgp .dge-title { margin: 26px 0 22px; font: 800 min(clamp(64px, 10vw, 164px), var(--fit)) / .94 var(--sans); letter-spacing: -.047em; color: #fff; }
.dgp .dge-title .dgp-grad { background: linear-gradient(96deg, #ff4fae 0%, #ff7cc0 45%, #ffc0dc 100%); -webkit-background-clip: text; background-clip: text; }
.dge-foot { width: 100%; display: flex; justify-content: space-between; align-items: flex-end; gap: 1.4rem; }
.dge-foot p { margin: 0; font: 560 clamp(16px, 1.43vw, 24px)/1.4 var(--sans); letter-spacing: -.025em; color: #fff; text-shadow: 0 1px 5px #120810; }
.dge-actions { display: flex; flex-wrap: wrap; gap: 12px; justify-content: flex-end; }
.dge-play, .dge-live { display: inline-flex; align-items: center; gap: 12px; min-height: 46px; padding: 4px 18px 4px 4px; border: 0; border-radius: 999px; background: var(--btn); color: #fff; font: 800 14px/1 var(--sans); text-decoration: none; cursor: pointer; box-shadow: 0 14px 30px -14px rgba(255, 7, 133, .8), inset 0 0 0 1px rgba(255, 255, 255, .18); }
.dge-play > span { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: #fff; color: var(--wine); font-size: 12px; padding-left: 2px; box-sizing: border-box; }
.dge-play small { padding: 3px 7px; border-radius: 999px; background: #fff; color: var(--ink); font-weight: 700; font-size: 12px; }
.dge-live { padding: 0 20px; background: rgba(11, 7, 10, .7); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .3); }
.dge-live svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; }
.dge-play:focus-visible, .dge-live:focus-visible, .dge-pick:focus-visible, .dge-close:focus-visible { outline: 3px solid var(--mag); outline-offset: 3px; }
.dge-strip { background: linear-gradient(110deg, #07090d, #310019 62%, #4e0027); color: #fff; }
.dge .dgp-facts { margin-top: clamp(26px, 3vw, 40px); } /* the facts card overlaps the hero on the other pages; here it sits under the film strip */
.dge-strip__in { width: min(1240px, calc(100% - 2 * var(--gut))); margin: 0 auto; display: flex; align-items: center; justify-content: space-between; gap: 22px; padding: 14px 0; }
.dge-strip__t { font: 700 13px/1.4 var(--sans); color: #f9eaf2; }
.dge-shots { display: flex; gap: 22px; }
.dge-pick { display: flex; align-items: center; gap: 11px; min-height: 44px; padding: 4px 0; border: 0; background: none; color: #f9eaf2; font: 600 13px/1.3 var(--sans); cursor: pointer; }
.dge-pick img { width: 68px; height: 44px; object-fit: cover; border-radius: 6px; border: 1px solid rgba(255, 255, 255, .25); opacity: .65; transition: opacity .2s; }
.dge-pick:hover img, .dge-pick[aria-pressed="true"] img { opacity: 1; }
.dge-pick[aria-pressed="true"] img { outline: 2px solid #e8e06a; outline-offset: 2px; }
.dge-pick[aria-pressed="true"] span { color: #e8e06a; }
.dge-story { margin-top: clamp(60px, 8vw, 120px); }
.dge-story__intro { display: grid; grid-template-columns: 1.15fr .85fr; align-items: end; gap: 8%; margin-bottom: clamp(28px, 4vw, 60px); }
.dgp .dge-tag { margin: 0 0 14px; color: #a30060; font: 700 12px/1.45 var(--sans); letter-spacing: .12em; text-transform: uppercase; }
.dge-story__intro > p { margin: 0; max-width: 36em; color: var(--soft); font-size: clamp(16px, 1.3vw, 20px); line-height: 1.62; }
.dge-seq { display: grid; grid-template-columns: 1.38fr 1fr; gap: clamp(14px, 2.5vw, 42px); align-items: end; }
/* work samples one under the other with a line between them (no slider); the tabs are links in a dark bar, yellow on hover
   and on the sample in view; a sample reached from a tab stops below the fixed header */
.dge .dgp-sample { scroll-margin-top: 110px; }
.dge .dgp-sample + .dgp-sample { margin-top: clamp(32px, 5vw, 80px); padding-top: clamp(28px, 4vw, 64px); border-top: 1px solid var(--line); }
.dge .dgp-sample:focus { outline: none; }
.dgp .dgp-work .dge-jump { gap: 3px; padding: 4px; border-radius: 22px; background: #21141d; box-shadow: none; }
.dge-jump a { display: inline-flex; align-items: center; min-height: 44px; padding: 8px 16px; border-radius: 18px; color: #fff; font: 700 14px/1.3 var(--sans); text-decoration: none; transition: background .25s, color .25s; }
.dge-jump a:hover, .dge-jump a:focus-visible, .dge-jump a[aria-current="location"] { background: #e8e06a; color: #17101a; }
.dge-jump a:focus-visible { outline: 3px solid var(--mag); outline-offset: 3px; }
.dge-seq figure { margin: 0; }
.dge-seq--tall { grid-template-columns: minmax(0, 1fr) minmax(0, .82fr); max-width: 820px; } /* portrait photos: a narrower row, so they are not taller than the screen */
.dge-seq img { display: block; width: 100%; height: auto; border-radius: clamp(10px, 1.4vw, 20px); box-shadow: 0 34px 70px -40px rgba(103, 0, 51, .45), 0 0 0 1px var(--line); }
.dgp .dge-seq figcaption { margin-top: 12px; color: var(--ink); font: 700 15px/1.4 var(--sans); }
.dge-dialog { width: fit-content; max-width: min(92vw, 900px); padding: 0; border: 1px solid rgba(255, 255, 255, .28); border-radius: 17px; background: #17101a; overflow: visible; }
.dge-dialog::backdrop { background: rgba(11, 7, 10, .85); }
.dge-dialog video { display: block; max-width: min(92vw, 900px); max-height: 86svh; width: auto; height: auto; border-radius: 16px; }
.dge-close { position: absolute; top: -16px; right: -16px; z-index: 2; width: 40px; height: 40px; border: 0; border-radius: 50%; background: #e8e06a; color: #07090d; font: 700 16px/1 var(--sans); cursor: pointer; }
@media (max-width: 768px) {
  .dge-cover { height: clamp(520px, 82svh, 680px); min-height: 0; }
  .dge-shade { background: linear-gradient(0deg, rgba(12, 4, 10, .95), rgba(16, 6, 13, .77) 32%, rgba(16, 6, 13, 0) 72%), linear-gradient(165deg, rgba(14, 6, 12, .73) 0%, rgba(14, 6, 12, 0) 32%); }
  .dge-type { padding-top: 104px; }
  .dge-crumbs { display: none; }
  .dge-eyebrow { font-size: 11px; gap: 7px; }
  .dgp .dge-title { margin: 0 0 14px; font-size: min(clamp(48px, 15vw, 96px), var(--fit)); }
  .dge-foot { flex-direction: column; align-items: flex-start; gap: 16px; }
  .dge-foot p { font-size: 16px; }
  .dge-actions { justify-content: flex-start; }
  .dge-strip__in { display: block; padding: 12px 0; }
  .dge-strip__t { display: none; }
  .dge-shots { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .dge-pick { display: grid; justify-items: start; gap: 6px; padding: 0; text-align: left; font-size: 12px; }
  .dge-pick img { width: 100%; height: 48px; }
  .dge-story__intro { display: block; }
  .dgp .dge-story__intro > p { margin-top: 14px; font-size: 16px; }
  .dge-seq { grid-template-columns: 1fr; gap: 24px; }
  .dgp .dge-seq figure:nth-child(2) { width: 86%; margin-left: auto; }
}
@media (prefers-reduced-motion: reduce) { .dge-shot { animation: none; } }
`;
/* cover photo switching and the reel dialog (the video loads only when the dialog opens and stops when it closes) */
const EVENT_JS = `<script>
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
</script>`;

/* related: the projects that share the most tags with this one, then the next ones in the list */
function related(p) {
  const mine = cardOf(p).tags;
  return PROJECTS.filter((x) => x !== p).map((x, i) => ({ x, i, s: cardOf(x).tags.filter((t) => mine.includes(t)).length }))
    .sort((m, n) => n.s - m.s || m.i - n.i).slice(0, 2).map((o) => o.x);
}

function main(p) {
  const imgPos = (pos, fit) => (fit ? ' style="object-fit: contain; background: #fff"' : pos ? ` style="object-position: ${pos}"` : '');
  const work = p.work, e = EVENTS[p.slug];
  /* the header takes its colour at the top from the first themed element: on Events pages that has to be the dark cover,
     so main carries no theme there and the two sections that relied on it (form, related) say "light" themselves */
  const lightHere = e ? ' data-dg-nav-theme="light"' : '';
  return `<main class="dgp${e ? ' dge' : ''}"${e ? '' : ' data-dg-nav-theme="light"'}>
${e ? eventCover(p, e) : `  <section class="dgp-hero dgp-light" data-dg-nav-theme="light">
    <div class="dgp-wrap dgp-hero__in">
      <div>
        <nav class="dgp-crumbs" aria-label="Διαδρομή"><a href="index.html">Αρχική</a><span aria-hidden="true">›</span><a href="projects.html">Τα Project μας</a><span aria-hidden="true">›</span><span aria-current="page">${full(p)}</span></nav>
        <span class="dgp-logo" aria-hidden="true" style="height:22px"></span>
        <h1 class="dgp-h1" style="--fit:${(100 / (Math.max(...full(p).split(/\s+/).map((w) => w.length)) * 0.64)).toFixed(2)}cqi">${p.oneWord ? `${p.name}<span class="dgp-grad" style="display:inline">${p.accent}</span>` : `${p.name} <span class="dgp-grad">${p.accent}</span>`}</h1>
        <p class="dgp-intro">${p.intro}</p>
        <div class="dgp-tags">
${work.map((w) => `          <a class="dgp-tag" href="#dgp-work" data-show="${w.key}">${w.label}</a>`).join('\n')}
          <a class="dgp-tag" href="#dgp-after">${p.afterTag}</a>
        </div>${p.live ? `
        <a class="dgp-btn dgp-btn--live" href="${p.live}" target="_blank" rel="noopener" style="margin-top:26px">Live project ${ARROW}</a>` : ''}
      </div>
      <figure class="dgp-stage" data-dgp-reveal>
        <div class="dgp-browser">
          <div class="dgp-browser__bar"><i></i><i></i><i></i><span>${p.domain}</span></div>
          <img src="${p.hero}" alt="${attr(p.heroAlt)}" fetchpriority="high"${imgPos(p.heroPos, p.heroFit)}>
        </div>
        <div class="dgp-phone"><img src="${p.phone}" alt="${attr(p.phoneAlt)}"${imgPos(p.heroPos, p.heroFit)}></div>
      </figure>
    </div>
  </section>`}


  <div class="dgp-band" data-dg-nav-theme="dark">
  <div class="dgp-wrap dgp-facts" data-dgp-reveal>
    <dl>
${p.facts.map(([t, d]) => `      <div><dt>${t}</dt><dd>${d}</dd></div>`).join('\n')}
    </dl>
  </div>
  <section class="dgp-sec dgp-brief dgp-dark" data-dg-nav-theme="dark">
    <i class="dgp-mesh dgp-mesh--l" aria-hidden="true"></i>
    <div class="dgp-wrap dgp-brief__in">
      <h2 class="dgp-h2" data-dgp-reveal>Αποστολή <span class="dgp-grad">μας</span></h2>
      <p data-dgp-reveal>${p.brief}</p>
    </div>
  </section>

  <section class="dgp-sec dgp-work dgp-light" id="dgp-work" data-dg-nav-theme="light">
    <div class="dgp-wrap">
      <div class="dgp-work__head" data-dgp-reveal>
        <h2 class="dgp-h2">Η δουλειά <span class="dgp-grad">μας</span></h2>
${work.length > 1 ? (e
    /* Events: no slider, the samples are all on the page; the tabs are links that scroll to each one */
    ? `        <nav class="dgp-switch dge-jump" aria-label="Μετάβαση σε παραδοτέο">
${work.map((w) => `          <a href="#dgp-${w.key}">${w.label}</a>`).join('\n')}
        </nav>`
    : `        <div class="dgp-switch" role="group" aria-label="Επιλογή παραδοτέου">
${work.map((w, i) => `          <button type="button" data-key="${w.key}" aria-controls="dgp-${w.key}" aria-pressed="${!i}">${w.label}</button>`).join('\n')}
        </div>`) : ''}
      </div>

${work.map((w, i) => sample(p, w, i, !!e)).join('\n\n')}${e ? eventStory(e) : ''}${gallery(p)}
    </div>
  </section>

  <section class="dgp-sec dgp-after dgp-dark" id="dgp-after" data-dg-nav-theme="dark">
    <i class="dgp-mesh dgp-mesh--r" aria-hidden="true"></i>
    <div class="dgp-wrap dgp-after__in">
      <h2 class="dgp-h2" data-dgp-reveal>${p.after.t[0]} <span class="dgp-grad">${p.after.t[1]}</span></h2>
      <div data-dgp-reveal>
${p.after.p.map((x) => `        <p>${x}</p>`).join('\n')}
        <div class="dgp-chans">
${p.after.chans.map(([ic, b, s]) => `          <div class="dgp-chan"><i><svg viewBox="0 0 24 24">${ICONS[ic]}</svg></i><b>${b}</b><span>${s}</span></div>`).join('\n')}
        </div>
      </div>
    </div>
  </section>
  </div>

  <section class="dgp-sec dgp-ask" id="dgs-form"${lightHere}>
    <div class="dgp-wrap">
      <div class="dgp-form" data-dgp-reveal>
        <div>
          <h2 class="dgp-h2">${p.ask.t}</h2>
          <p>${p.ask.p}</p>
        </div>
${requestForm(p)}
      </div>
    </div>
  </section>

  <section class="dgp-sec dgp-light dgp-related" style="padding-top:0"${lightHere}>
    <div class="dgp-wrap">
      <div class="dgp-head-row" data-dgp-reveal>
        <h2 class="dgp-h2">Συναφή <span class="dgp-grad">έργα</span></h2>
        <a class="dgp-link" href="projects.html">Όλα τα έργα</a>
      </div>
      <div class="dgp-more" data-dgp-reveal>
${related(p).map((x) => `        <a href="${fileOf(x)}">
          <img src="${cardPicture(x)}" alt="" loading="lazy" decoding="async">
          <div><h3>${full(x)}</h3><p>${cardOf(x).desc}</p></div>
        </a>`).join('\n')}
      </div>
    </div>
  </section>
</main>`;
}

const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
function page(p) {
  return `<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<base href="../">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${strip(full(p))} | DigiGlow Media</title>
<meta name="description" content="${attr(strip(p.intro))}">
<link rel="preload" href="assets/fonts/manrope-200-800-greek.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/manrope-200-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<link href="assets/fonts/fonts.css" rel="stylesheet">
<style>html{scroll-behavior:smooth}body{margin:0;background:#fffafb}</style>
</head>
<body>
<!-- ===== Shared header (copied from index.html) ===== -->
${headerCss}
${header}
${headerJs}

<!-- ===== Project page (design: projects-src/project.html) ===== -->
${style}
<style>
/* ===== project request form (the service pages form, services-src/dgpf.css) ===== */
${DGPF_CSS}${p.gallery ? GALLERY_CSS : ''}${EVENTS[p.slug] ? EVENT_CSS : ''}
</style>

${main(p)}

${script}${EVENTS[p.slug] ? '\n' + EVENT_JS : ''}
<script>
${DGPF_JS}
</script>

<!-- ===== Shared footer (copied from index.html) ===== -->
${footer}

<script>
${svcJs}
</script>
${top}
</body>
</html>
`;
}

for (const p of PROJECTS) {
  if (!cards.some((c) => c.eye === p.eye)) console.log('no card on the Projects page for', p.slug);
  /* <base href="../"> makes every path resolve from the site root; links inside the page (#...) point at the page itself so they still only scroll */
  const html = page(p).replace(/href="#/g, `href="${fileOf(p)}#`);
  fs.mkdirSync(W + DIR, { recursive: true });
  const out = EXT.externalize(html);
  fs.writeFileSync(W + fileOf(p), out);
  console.log(fileOf(p), Math.round(out.length / 1024) + ' KB');
}
EXT.prune();

/* link the cards of the Projects page source to their pages (pages-src/build-pages.js then rebuilds projects.html) */
let body = read(BODY), linked = 0;
body = body.replace(/(<article class="dgw-c[^"]*"[^>]*>[\s\S]*?<p class="dgw-c__eye">)([^<]+)(<\/p>[\s\S]*?<a class="dgw-c__btn" href=")([^"]*)(")/g, (m, a1, eye, a2, href, a3) => {
  const p = PROJECTS.find((x) => x.eye === eye.trim());
  if (!p) return m;
  linked++;
  return a1 + eye + a2 + fileOf(p) + a3;
});
fs.writeFileSync(BODY, body);
console.log(`linked ${linked} cards on the Projects page, now run node pages-src/build-pages.js`);
