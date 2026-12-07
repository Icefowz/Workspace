const fs = require('fs');
const path = require('path');
const EXT = require('./externalize.js');
const S = __dirname + '/', W = path.resolve(__dirname, '..') + '/';
const dry = process.argv.includes('--dry');
const all = fs.readFileSync(W + 'index.html', 'utf8').replace(/\r\n/g, '\n');
const L = all.split('\n');
const find = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('not found ' + re); };
const hdrStart = find(/^<header id="dgmHeader"/), hdrEnd = find(/^<\/header>/, hdrStart);
const hdrCssStart = find(/^<style>/, hdrEnd), hdrCssEnd = find(/^<\/style>/, hdrCssStart);
const hdrJsStart = find(/^<script>/, hdrCssEnd), hdrJsEnd = find(/^<\/script>/, hdrJsStart);
const ftStart = find(/^<!-- DigiGlow footer -->/), ftEnd = find(/^<\/script>/, find(/^<div class="dg-web-footer-v2"/, ftStart));
const cur = '<a class="is-current" href="https://digiglowmedia.gr/" aria-current="page" data-dg-page-link="home">';
let header = L.slice(hdrStart, hdrEnd + 1).join('\n');
if (!header.includes(cur)) throw new Error('home link');
header = header.replace(cur, '<a href="https://digiglowmedia.gr/" data-dg-page-link="home">');
const headerCss = L.slice(hdrCssStart, hdrCssEnd + 1).join('\n');
const headerJs = L.slice(hdrJsStart, hdrJsEnd + 1).join('\n');
const footer = L.slice(ftStart, ftEnd + 1).join('\n');
// clients: the styles + script sit after the main page, the section itself now sits above the Q&A on the homepage
const clStart = find(/^<!-- DigiGlow clients marquee -->/), clCssEnd = find(/^<\/style>/, clStart);
const clSec = find(/^<section class="dg-clients-strip"/), clSecEnd = find(/^<\/section>/, clSec);
const clJs = find(/^<script>/, clCssEnd), clEnd = find(/^<\/script>/, clJs);
if (clEnd >= ftStart) throw new Error('clients block');
const clients = [L.slice(clStart, clCssEnd + 1).join('\n'), L.slice(clSec, clSecEnd + 1).join('\n'), L.slice(clJs, clEnd + 1).join('\n')].join('\n');
const a = all.indexOf('/* Υπηρεσίες pop-out toggle (header menu + footer) */');
if (a < 0) throw new Error('svc toggle');
const svcJs = all.slice(a, all.indexOf('})();', a) + 5);
const tb = all.indexOf('<button type="button" class="dg-top"');
if (tb < 0) throw new Error('back to top button');
const top = all.slice(tb, all.indexOf('</script>', tb) + 9);

function body(o) {
  let b = (o.fill || (s => s))(fs.readFileSync(o.dir + 'body.html', 'utf8').replace(/\r\n/g, '\n'));
  if (!o.clients) return b.replace('<!--DG-CLIENTS-->', '');
  const blk = '<!-- ===== Clients strip (copied from index.html) ===== -->\n' + clients + '\n';
  return b.includes('<!--DG-CLIENTS-->') ? b.replace('<!--DG-CLIENTS-->', () => blk) : b + '\n\n' + blk;
}
function page(o) {
  return `<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${o.title}</title>
<meta name="description" content="${o.desc}">
<link rel="preload" href="assets/fonts/manrope-200-800-greek.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/manrope-200-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<link href="assets/fonts/fonts.css" rel="stylesheet">
<style>${o.base}</style>
</head>
<body${o.bodyAttr ? ' ' + o.bodyAttr : ''}>
<!-- ===== Shared header (copied from index.html) ===== -->
${headerCss}
${header}
${headerJs}

<!-- ===== ${o.name} page ===== -->
<style${o.cssAttr ? ' ' + o.cssAttr : ''}>
${fs.readFileSync(o.dir + o.css, 'utf8').replace(/\r\n/g, '\n')}
</style>
${body(o)}
<!-- ===== Shared footer (copied from index.html) ===== -->
${footer}

<script>
${svcJs}
${fs.readFileSync(o.dir + o.js, 'utf8').replace(/\r\n/g, '\n')}
</script>${o.top ? '\n' + top : ''}
</body>
</html>
`;
}

const pages = {
  'about.html': page({ name: 'About', dir: S + 'about/', css: 'about.css', js: 'about.js', clients: true, title: 'Σχετικά με εμάς | DigiGlow Media', desc: 'Γνωρίστε τη DigiGlow Media, δημιουργικό γραφείο στη Θεσσαλονίκη για branding, websites, video και marketing. Η ιστορία μας, οι αξίες μας και η ομάδα μας.', fonts: 'family=GFS+Didot&family=Manrope:wght@200..800', base: 'html{scroll-behavior:smooth}body{margin:0;background:#0b0208}' }),
  'contact.html': page({ name: 'Contact', dir: S + 'contact/', css: 'contact.css', js: 'contact.js',title: 'Επικοινωνία | DigiGlow Media', desc: 'Επικοινωνήστε με τη DigiGlow Media στη Θεσσαλονίκη. Websites, reels, branding και καμπάνιες. Στείλτε μας το brief σας ή καλέστε μας.', fonts: 'family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'html{scroll-behavior:smooth}body{margin:0;background:#fffafb}' }),
  'web-development.html': page({ name: 'Web Development', dir: S + 'webdev/', css: 'webdev.css', js: 'webdev.js', top: true, cssAttr: 'data-dgw-web-page-style', bodyAttr: 'data-dg-no-trail', title: 'Κατασκευή Ιστοσελίδων | DigiGlow Media', desc: 'Σύγχρονες, εύχρηστες και στρατηγικά σχεδιασμένες ιστοσελίδες και e-shops από τη DigiGlow Media στη Θεσσαλονίκη, με άψογη εμπειρία σε κινητό και σχεδιασμό με στόχο τα conversions.', fonts: 'family=Manrope:wght@200..800', base: 'body{margin:0;background:#fff}' }),
  'projects.html': page({ name: 'Projects', dir: S + 'projects/', css: 'projects.css', js: 'projects.js',title: 'Τα Project μας | DigiGlow Media', desc: 'Τα έργα της DigiGlow Media, websites, branding, reels και events για τους πελάτες μας.', fonts: 'family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'body{margin:0;background:#fffafb}' }),
  'reels.html': page({ name: 'Reels', dir: S + 'reels/', css: 'reels.css', js: 'reels.js', top: true, title: 'Reels | DigiGlow Media', desc: 'Reels που σταματούν το scroll, από τη στρατηγική και το σενάριο μέχρι τα γυρίσματα, τη δημοσίευση και την ανάλυση. DigiGlow Media, Θεσσαλονίκη.', fonts: 'family=Anton&family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'body{margin:0;background:#0b0208}' }),
  'privacy-policy.html': page({ name: 'Πολιτική απορρήτου', dir: S + 'privacy-policy/', css: '../legal/legal.css', js: '../legal/legal.js', title: 'Πολιτική απορρήτου | DigiGlow Media', desc: 'Πώς η DigiGlow Media συλλέγει, χρησιμοποιεί και προστατεύει τα προσωπικά σας δεδομένα και ποια δικαιώματα έχετε', fonts: 'family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'html{scroll-behavior:smooth}body{margin:0;background:#fffafb}' }),
  'cookie-policy.html': page({ name: 'Πολιτική cookies', dir: S + 'cookie-policy/', css: '../legal/legal.css', js: '../legal/legal.js', title: 'Πολιτική cookies | DigiGlow Media', desc: 'Ποια cookies χρησιμοποιεί η ιστοσελίδα της DigiGlow Media, για ποιο λόγο και πώς αλλάζετε τις επιλογές σας', fonts: 'family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'html{scroll-behavior:smooth}body{margin:0;background:#fffafb}' }),
  'terms-of-use.html': page({ name: 'Όροι χρήσης και εταιρικά στοιχεία', dir: S + 'terms-of-use/', css: '../legal/legal.css', js: '../legal/legal.js', title: 'Όροι χρήσης και εταιρικά στοιχεία | DigiGlow Media', desc: 'Οι όροι χρήσης της ιστοσελίδας και τα εταιρικά στοιχεία της DigiGlow Media', fonts: 'family=JetBrains+Mono:wght@400;700&family=Manrope:wght@200..800', base: 'html{scroll-behavior:smooth}body{margin:0;background:#fffafb}' }),
};
for (const [f, html] of Object.entries(pages)) {
  const out = dry ? S + 'dry-' + f : W + f;
  const page = EXT.externalize(html);
  fs.writeFileSync(out, page);
  console.log(out.split('/').pop(), Math.round(page.length / 1024) + ' KB');
}
if (!dry) EXT.prune();
