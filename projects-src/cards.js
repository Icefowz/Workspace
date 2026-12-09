/* The Projects page cards (pages-src/projects/body.html): picture, tags and short text of every project,
   matched to content.js by the eyebrow text. Shared by build-projects.js ("Συναφή έργα") and make-small.js */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BODY = path.join(ROOT, 'pages-src/projects/body.html');
const cards = [...fs.readFileSync(BODY, 'utf8').replace(/\r\n/g, '\n').matchAll(/<article class="dgw-c[^"]*" data-c="([^"]*)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, c, h]) => ({
  tags: c.split(/\s+/).filter(Boolean),
  eye: ((h.match(/<p class="dgw-c__eye">([^<]+)/) || [])[1] || '').trim(),
  img: (h.match(/(?:poster|src)="([^"]+\.(?:webp|jpe?g|png))"/) || [])[1] || '',
  desc: ((h.match(/<\/h2><p>([\s\S]*?)<\/p>/) || h.match(/<p>([\s\S]*?)<\/p>/) || [])[1] || ''),
}));
const cardOf = (p) => cards.find((c) => c.eye === p.eye) || { tags: [], img: p.hero, desc: '' };

/* small copies from make-small.js count only when they exist and are newer than their source picture */
function fresh(small, src) {
  try { return fs.statSync(path.join(ROOT, small)).mtimeMs >= fs.statSync(path.join(ROOT, src)).mtimeMs; } catch (e) { return false; }
}

/* the full size card picture of a project, and its 900 px copy */
const cardSource = (p) => cardOf(p).img || p.hero;
const cardSmall = (p) => `assets/projects/cards/${p.slug}.webp`;
/* the picture for a small card: the small copy when it is up to date, else the full picture */
const cardPicture = (p) => (fresh(cardSmall(p), cardSource(p)) ? cardSmall(p) : cardSource(p));

/* gallery pictures: a 720 px copy next to the picture (name-720.webp), offered to the browser with srcset */
const GALLERY_W = 720;
const gallerySmall = (img) => img.replace(/\.[a-z0-9]+$/i, `-${GALLERY_W}.webp`);
const galleryPicture = (img) => (fresh(gallerySmall(img), img) ? gallerySmall(img) : null);

module.exports = { cards, cardOf, cardSource, cardSmall, cardPicture, GALLERY_W, gallerySmall, galleryPicture };
