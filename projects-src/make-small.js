/* Small copies of the project pictures that are shown small, so the browser downloads less:
   - "Συναφή έργα" cards at the bottom of every project page: shown at about 450 to 600 px wide,
     so a 900 px copy (sharp on retina screens) in assets/projects/cards/<slug>.webp
   - gallery pictures: a gallery column is about 400 px wide on a laptop and 600 px on a big screen,
     so a 720 px copy next to each picture (name-720.webp); the page offers both with srcset and the
     browser picks the one that fits the screen, so phones and retina screens still get the sharp one
   The full size pictures stay where they are shown large.

   Run:   node projects-src/make-small.js        (needs sharp: npm i sharp, once)
   then:  node projects-src/build-projects.js

   build-projects.js uses a copy only when it exists and is newer than its source picture, so a changed
   picture falls back to the full size until this is run again. */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const PROJECTS = require('./content.js');
const { cardSource, cardSmall, GALLERY_W, gallerySmall } = require('./cards.js');

const ROOT = path.join(__dirname, '..');
const CARD_W = 900;
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + ' KB';

/* always: write the copy even when the picture is already narrow (the cards always point at their copy) */
async function shrink(src, out, width, always) {
  const file = path.join(ROOT, src), o = path.join(ROOT, out);
  if (!src || !fs.existsSync(file)) return console.log(`missing picture ${src}`);
  const meta = await sharp(file).metadata();
  if (meta.width <= width && !always) return; // a gallery picture that is already small needs no copy
  fs.mkdirSync(path.dirname(o), { recursive: true });
  await sharp(file).resize({ width: Math.min(width, meta.width) }).webp({ quality: 80, effort: 6 }).toFile(o);
  console.log(`${src} ${kb(file)} -> ${out} ${kb(o)}`);
}

(async () => {
  for (const p of PROJECTS) {
    await shrink(cardSource(p), cardSmall(p), CARD_W, true);
    for (const g of p.gallery || []) if (g.img) await shrink(g.img, gallerySmall(g.img), GALLERY_W);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
