/* Shared by all four builders: moves every large inline <style> and <script> of a built page (header, menu, footer, page code)
   into assets/shared/<hash>.css|js and links it in the same spot, so the scripts still run in the same order.
   The name comes from the content: pages with the same block share one file, the browser caches it across pages,
   and a change gives a new name, so nobody keeps an old copy. prune() removes files that no page links any more. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const W = path.resolve(__dirname, '..');
const DIR = path.join(W, 'assets/shared');
const MIN = 1500; /* small blocks stay inline, a separate request would cost more than they weigh */

const save = (ext, text) => {
  const name = crypto.createHash('sha1').update(text).digest('hex').slice(0, 12) + '.' + ext;
  const file = path.join(DIR, name);
  if (!fs.existsSync(file)) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(file, text); }
  return 'assets/shared/' + name;
};

function externalize(html) {
  html = html.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (m, attrs, css) => {
    if (css.length < MIN) return m;
    /* paths in the css now start from assets/shared/ */
    const href = save('css', css.replace(/url\((\s*['"]?)assets\//g, 'url($1../../assets/'));
    return `<link rel="stylesheet" href="${href}"${attrs.replace(/\stype="[^"]*"/, '')}>`;
  });
  html = html.replace(/<script([^>]*)>([\s\S]*?)<\/script>/g, (m, attrs, js) => {
    if (/\bsrc=/.test(attrs) || js.length < MIN) return m;
    const type = (attrs.match(/\btype="([^"]*)"/) || [])[1];
    if (type && !/javascript|module/.test(type)) return m; /* json and other data blocks stay */
    return `<script${attrs} src="${save('js', js)}"></script>`;
  });
  /* a url() inside a CSS variable is resolved from the stylesheet that uses it, so those paths start from the site root */
  return html.replace(/(--[\w-]+:\s*url\(\s*['"]?)assets\//g, '$1/assets/');
}

function prune() {
  if (!fs.existsSync(DIR)) return;
  const used = new Set();
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!/^(assets|node_modules|\.git)$|-src$/.test(e.name)) walk(path.join(d, e.name)); }
    else if (e.name.endsWith('.html')) for (const r of fs.readFileSync(path.join(d, e.name), 'utf8').matchAll(/assets\/shared\/([\w.]+)/g)) used.add(r[1]);
  } };
  walk(W);
  for (const f of fs.readdirSync(DIR)) if (!used.has(f)) fs.unlinkSync(path.join(DIR, f));
}

module.exports = { externalize, prune };
