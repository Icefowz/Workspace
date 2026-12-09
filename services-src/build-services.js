const fs = require('fs');
const path = require('path');
const EXT = require('../pages-src/externalize.js');

const SRC = __dirname;
const W = path.resolve(SRC, '..');
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const { categories, hideProjects = [] } = require(path.join(SRC, 'content.js'));

/* service photos: the .jpg stays the original; the page uses a WebP copy next to it (about a third smaller), made here with ffmpeg
   and remade whenever the .jpg is newer. Without ffmpeg (or if it fails) the page simply keeps the .jpg */
const webpOf = (f) => {
  const jpg = path.join(W, f), webp = jpg.replace(/\.jpe?g$/i, '.webp');
  try {
    if (!fs.existsSync(webp) || fs.statSync(webp).mtimeMs < fs.statSync(jpg).mtimeMs) require('child_process').execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', jpg, '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', webp], { stdio: 'ignore' });
    if (fs.statSync(webp).size < fs.statSync(jpg).size) return f.replace(/\.jpe?g$/i, '.webp');
  } catch (e) { /* keep the jpg */ }
  return f;
};
const esc = (s) => String(s).replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
const RIGHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const fileOf = (p) => p.page || p.slug + '.html';
const ICONS = 'https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/';
const TOOLS = {
  'WordPress': ['wordpress', '#21759B'], 'WooCommerce': ['woocommerce', '#96588A'], 'HTML': ['html5', '#E34F26'], 'CSS': ['css3', '#1572B6'],
  'JavaScript': ['javascript', '#F7DF1E', '#000000'], 'React': ['react', '#20232A', '#61DAFB'], 'PHP': ['php', '#777BB4'], 'Python': ['python', '#3776AB', '#FFD43B'],
  'NodeJS': ['nodedotjs', '#5FA04E'], 'GSAP': ['greensock', '#0E100F', '#88CE02'], 'ThreeJS': ['threedotjs', '#111111'], 'Figma': ['figma', '#1E1E1E', '#FFFFFF'],
  'Photoshop': ['adobephotoshop', '#001E36', '#31A8FF'], 'Illustrator': ['adobeillustrator', '#330000', '#FF9A00'], 'ChatGPT': ['openai', '#000000', '#FFFFFF'], 'Claude': ['claude', '#D97757'],
  'Google Analytics': ['googleanalytics', '#E37400'], 'Blender': ['blender', '#E87D0D'], 'After Effects': ['adobeaftereffects', '#00005B', '#9999FF'],
  'YouTube': ['youtube', '#FF0000'],
  'Meta': ['meta', '#0467DF'], 'Facebook': ['facebook', '#0866FF'], 'Instagram': ['instagram', '#E1306C'], 'TikTok': ['tiktok', '#000000'], 'LinkedIn': ['linkedin', '#0A66C2'],
  'Google Ads': ['googleads', '#4285F4'], 'Google Tag Manager': ['googletagmanager', '#246FDB'], 'Search Console': ['googlesearchconsole', '#458CF5'], 'Looker Studio': ['looker', '#4285F4'],
  'Semrush': ['semrush', '#FF642D'], 'Yoast SEO': ['yoast', '#A61E69'], 'Mailchimp': ['mailchimp', '#FFE01B', '#241C15'], 'Brevo': ['brevo', '#0B996E'], 'Canva': ['canva', '#00C4CC'],
  'Premiere Pro': ['adobepremierepro', '#00005B', '#9999FF'], 'Hotjar': ['hotjar', '#FF3C00'],
  'Lightroom': ['adobelightroom', '#001E36', '#31A8FF'], 'InDesign': ['adobeindesign', '#49021F', '#FF3366'], 'DaVinci Resolve': ['davinciresolve', '#233A51'], 'DJI': ['dji', '#000000'],
  'Sony': ['sony', '#000000'], 'OBS Studio': ['obsstudio', '#302E31'], 'Vimeo': ['vimeo', '#1AB7EA'], 'Eventbrite': ['eventbrite', '#F05537'],
  'Google Forms': ['googleforms', '#7248B9'], 'Google Sheets': ['googlesheets', '#34A853'], 'Notion': ['notion', '#FFFFFF', '#000000'], 'Trello': ['trello', '#0052CC'],
  'Miro': ['miro', '#FFD02F', '#050038'], 'Zoom': ['zoom', '#0B5CFF'], 'Google Meet': ['googlemeet', '#00897B'],
  'Google Docs': ['googledocs', '#4285F4'], 'Google Slides': ['googleslides', '#FBBC04'], 'X': ['x', '#000000'], 'Behance': ['behance', '#1769FF'], 'Dribbble': ['dribbble', '#EA4C89'],
  'Adobe Fonts': ['adobefonts', '#000B1D'], 'Pinterest': ['pinterest', '#BD081C'], 'Audition': ['adobeaudition', '#00005B', '#9999FF'], 'Blackmagic': ['blackmagicdesign', '#111111'],
  'Cinema 4D': ['cinema4d', '#011A6A'], 'Unreal Engine': ['unrealengine', '#0E1128'], 'Spotify': ['spotify', '#000000', '#1ED760'], 'Google Maps': ['googlemaps', '#4285F4'],
  'Airtable': ['airtable', '#18BFFF'], 'Typeform': ['typeform', '#111111'], 'VS Code': ['https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/vscode/vscode-plain.svg', '#007ACC'],
  'Higgsfield': [svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h8A2.5 2.5 0 0 1 17 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 4 17.5zM9 9.2v5.6l4.6-2.8zM19.5 3l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7zM20 14l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z"/>'), '#111111'],
  'API Integrations': [svg('<path d="M8.5 3a3 3 0 0 0-3 3v3.2c0 .9-.6 1.6-1.5 1.8l-.9.2v1.6l.9.2c.9.2 1.5.9 1.5 1.8V18a3 3 0 0 0 3 3h1.5v-2.2H8.6a.9.9 0 0 1-.9-.9v-3.5c0-1.2-.6-2.2-1.6-2.4 1-.3 1.6-1.2 1.6-2.4V6.1c0-.5.4-.9.9-.9H10V3zm7 0H14v2.2h1.4c.5 0 .9.4.9.9v3.5c0 1.2.6 2.1 1.6 2.4-1 .2-1.6 1.2-1.6 2.4v3.5c0 .5-.4.9-.9.9H14V21h1.5a3 3 0 0 0 3-3v-3.2c0-.9.6-1.6 1.5-1.8l.9-.2v-1.6l-.9-.2c-.9-.2-1.5-.9-1.5-1.8V6a3 3 0 0 0-3-3zM10 11h1.6v1.8H10zm2.4 0H14v1.8h-1.6z"/>'), '#ff0785'],
  'SEO': [svg('<path d="M10.5 3a7.5 7.5 0 0 1 6 12l4.3 4.3-1.6 1.6-4.3-4.3A7.5 7.5 0 1 1 10.5 3zm0 2.2a5.3 5.3 0 1 0 0 10.6 5.3 5.3 0 0 0 0-10.6zM7.4 11.6h1.8v2.3H7.4zm2.6-2.3h1.8v4.6H10zm2.6-2.2h1.8v6.8h-1.8z"/>'), '#34A853'],
  'SQL': [svg('<path d="M12 3c-4.4 0-8 1.4-8 3.2v11.6C4 19.6 7.6 21 12 21s8-1.4 8-3.2V6.2C20 4.4 16.4 3 12 3zm0 1.9c3.6 0 6 1 6 1.4s-2.4 1.4-6 1.4-6-1-6-1.4 2.4-1.4 6-1.4zM6 8.6c1.5.7 3.6 1 6 1s4.5-.3 6-1V12c0 .4-2.4 1.4-6 1.4S6 12.4 6 12zm0 5.7c1.5.7 3.6 1 6 1s4.5-.3 6-1v3.5c0 .4-2.4 1.4-6 1.4s-6-1-6-1.4z"/>'), '#00758F']
};
function svg(inner) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + inner + '</svg>'); }

const ICON = {
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/>',
  edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l2 2"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  chart: '<path d="M4 19l6-6 4 4 6.5-8"/><path d="M15 9h5.5v5.5"/>',
  code: '<path d="M8.5 8l-4.5 4 4.5 4M15.5 8l4.5 4-4.5 4M13.5 5.5l-3 13"/>',
  shield: '<path d="M12 3l7.5 3v5.3c0 4.6-3.2 8.4-7.5 9.7-4.3-1.3-7.5-5.1-7.5-9.7V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  bolt: '<path d="M13.5 2.5L5 13.5h6.5l-1 8 8.5-11h-6.5z"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.6"/><path d="M15.6 14.3a4.6 4.6 0 0 1 5 5.2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  megaphone: '<path d="M4 10v4h3l7 4.5v-13L7 10z"/><path d="M17.5 9.5a3.5 3.5 0 0 1 0 5M7 14l1.5 5h2.5l-1.2-4.4"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.4 0 2-1 1.6-2.2-.5-1.4.5-2.8 2-2.8h1.6A3.3 3.3 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5z"/><circle cx="7.8" cy="11" r="1.2"/><circle cx="10.5" cy="7.5" r="1.2"/><circle cx="15" cy="8" r="1.2"/>',
  camera: '<rect x="3.5" y="7" width="17" height="12" rx="2.5"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/><circle cx="12" cy="13" r="3.5"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  mic: '<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
  film: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
  /* extra line icons for the "Τι περιλαμβάνει" board */
  refresh: '<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4"/>',
  database: '<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01M12 7.5h4M12 16.5h4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  layout: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M3.5 9h17M10 9v11"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
  building: '<path d="M4.5 20.5V6l7-2.5V20.5M11.5 8.5l8 2.5v9.5M3 20.5h18M7.5 9h1.5M7.5 12.5h1.5M7.5 16h1.5M14.5 13.5h2M14.5 17h2"/>',
  ticket: '<path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h14a1.5 1.5 0 0 1 1.5 1.5v2.2a2.4 2.4 0 0 0 0 4.6v2.2A1.5 1.5 0 0 1 19 18H5a1.5 1.5 0 0 1-1.5-1.5v-2.2a2.4 2.4 0 0 0 0-4.6z"/><path d="M14.5 6v12" stroke-dasharray="2 2"/>',
  headset: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13" width="4" height="6" rx="1.6"/><rect x="16.5" y="13" width="4" height="6" rx="1.6"/><path d="M18.5 19c0 1.4-1.6 2-4 2h-2"/>',
  bulb: '<path d="M9 17.5h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  chat: '<path d="M4.5 6.5a2.5 2.5 0 0 1 2.5-2.5h10a2.5 2.5 0 0 1 2.5 2.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0a1 1 0 0 1-1-1z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
  share: '<circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="18" cy="18" r="2.6"/><path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6"/>',
  doc: '<path d="M6 3.5h8l4.5 4.5v12.5H6z"/><path d="M13.5 3.5V8.5h5M9 12.5h6M9 16h6"/>',
  list: '<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><circle cx="5" cy="6.5" r="1.1"/><circle cx="5" cy="12" r="1.1"/><circle cx="5" cy="17.5" r="1.1"/>',
  send: '<path d="M20.5 3.5L10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4z"/>',
  book: '<path d="M4.5 5.5c2.5-1.4 5-1.4 7.5 0v14c-2.5-1.4-5-1.4-7.5 0zM12 5.5c2.5-1.4 5-1.4 7.5 0v14c-2.5-1.4-5-1.4-7.5 0z"/>',
  puzzle: '<path d="M4.5 8.5h3.5a2 2 0 1 1 4 0h3.5V12a2 2 0 1 1 0 4v3.5H12a2 2 0 1 0-4 0H4.5V16a2 2 0 1 0 0-4z"/>',
  tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.4"/>',
  map: '<path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5zM9 4v13.5M15 6.5V20"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  route: '<circle cx="6" cy="18" r="2.4"/><circle cx="18" cy="6" r="2.4"/><path d="M8.4 18H16a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h7.6"/>',
  funnel: '<path d="M3.5 4.5h17l-6.5 8v6l-4 2v-8z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5z"/>',
  type: '<path d="M5 7V4.5h14V7M12 4.5v15M9 19.5h6"/>',
  box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20.5h7M12 16v4.5"/>',
  mobile: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  printer: '<path d="M7 8.5V3.5h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5.5A1.5 1.5 0 0 1 5 8.5h14a1.5 1.5 0 0 1 1.5 1.5v5.5A1.5 1.5 0 0 1 19 17h-2"/><path d="M7 14h10v6.5H7z"/>',
  sitemap: '<rect x="9" y="3.5" width="6" height="4.5" rx="1"/><rect x="3" y="16" width="6" height="4.5" rx="1"/><rect x="15" y="16" width="6" height="4.5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
  cursor: '<path d="M5 3.5l13.5 6-5.8 2-2 5.8z"/><path d="M13 13l6 6"/>',
  layers: '<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8z"/><path d="M3.5 12l8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  scissors: '<circle cx="6.5" cy="6.5" r="2.8"/><circle cx="6.5" cy="17.5" r="2.8"/><path d="M8.8 8.2L20 18M8.8 15.8L20 6"/>',
  bus: '<rect x="4.5" y="3.5" width="15" height="14" rx="3"/><path d="M4.5 11h15M8 17.5v3M16 17.5v3M8 14.2h.01M16 14.2h.01"/>',
  play: '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5v7l5.5-3.5z"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  video: '<rect x="3" y="6.5" width="13" height="11" rx="2.5"/><path d="M16 10.5l5-3v9l-5-3z"/>',
  pen: '<path d="M12 20.5l-7-7L12 3.5l7 10z"/><circle cx="12" cy="12.5" r="1.6"/><path d="M12 3.5v7.4"/>'
};
/* "Τι περιλαμβάνει" board: one icon per item title (an item can also set its own with icon: 'name'); unknown titles fall back to the check mark */
const INC_ICON = {
  'Ενημερώσεις': 'refresh', 'Backups': 'database', 'Ασφάλεια': 'shield', 'Hosting': 'server', 'Παρακολούθηση': 'eye', 'Αλλαγές περιεχομένου': 'edit',
  'Στρατηγική και στόχευση': 'target', 'Ρύθμιση tracking': 'cursor', 'Δημιουργικά': 'palette', 'Στήσιμο καμπανιών': 'megaphone', 'Βελτιστοποίηση': 'bolt', 'Αναφορές': 'chart',
  'SEO audit': 'search', 'Λέξεις κλειδιά': 'key', 'Τεχνικό SEO': 'code', 'Περιεχόμενο': 'edit', 'Local SEO': 'pin',
  'Στρατηγική': 'compass', 'Templates': 'layout', 'Αυτοματισμοί': 'bolt', 'Λίστα επαφών': 'users', 'Κείμενα': 'edit',
  'Σχεδιασμός και budget': 'calendar', 'Χώρος και προμηθευτές': 'building', 'Ομιλητές και πρόγραμμα': 'mic', 'Εγγραφές και badges': 'ticket', 'Σκηνικό και περίπτερα': 'layers', 'Συντονισμός': 'headset',
  'Ιδέα και concept': 'bulb', 'Σκηνικό και branding': 'palette', 'Προσκλήσεις': 'mail', 'Κάλυψη': 'camera',
  'Audit επικοινωνίας': 'search', 'Κεντρικό μήνυμα': 'chat', 'Κοινά': 'users', 'Κανάλια': 'share', 'Πλάνο': 'calendar', 'Κρίσεις': 'shield',
  'Ιστορίες': 'book', 'Δελτία τύπου': 'doc', 'Media list': 'list', 'Follow up': 'send', 'Συνεντεύξεις': 'mic', 'Αναφορά': 'chart',
  'Επιχειρηματικό μοντέλο': 'puzzle', 'Όραμα και στόχοι': 'target', 'KPIs': 'chart', 'Τιμολόγηση': 'tag', 'Ευκαιρίες': 'bulb', 'Roadmap': 'map',
  'Personas': 'user', 'Τοποθέτηση': 'compass', 'Customer journey': 'route', 'Κανάλια και budget': 'share', 'Funnel': 'funnel', 'Dashboard': 'grid',
  'Αγορά': 'globe', 'Ανταγωνιστές': 'eye', 'Πελάτες': 'users', 'Αναζητήσεις': 'search', 'SWOT': 'grid', 'Προτάσεις': 'bulb',
  'Λογότυπο': 'pen', 'Χρώματα': 'palette', 'Τυπογραφία': 'type', 'Εφαρμογές': 'box', 'Social templates': 'layout', 'Brand guidelines': 'book',
  'Έντυπα': 'doc', 'Συσκευασίες': 'box', 'Social media': 'heart', 'Παρουσιάσεις': 'monitor', 'Digital': 'mobile', 'Έτοιμα για εκτύπωση': 'printer',
  'Έρευνα και ανάλυση': 'search', 'Αρχιτεκτονική πληροφορίας': 'sitemap', 'Wireframes': 'layout', 'UI design': 'cursor', 'Διαδραστικά prototypes': 'mobile', 'Design system': 'layers',
  'Σενάριο': 'edit', 'Παραγωγή': 'camera', 'Post production': 'scissors', 'Εκδόσεις': 'layers', 'Αγορά χρόνου': 'clock',
  'Επιλογή θέσεων': 'pin', 'Δημιουργικό': 'palette', 'Ψηφιακές οθόνες': 'monitor', 'Μέσα μεταφοράς': 'bus',
  'Ιδέα': 'bulb', 'Χώρος και άδειες': 'pin', 'Κατασκευές': 'box', 'Ομάδα': 'users', 'Συλλογή επαφών': 'list',
  'Concept': 'bulb', 'Σενάριο και storyboard': 'edit', 'Casting και χώροι': 'users', 'Γύρισμα': 'film',
  'Loops για περίπτερα': 'refresh', 'Οθόνες LED': 'monitor', 'Εισαγωγές': 'play', 'Motion graphics': 'spark', 'Aftermovie': 'film', 'Social cuts': 'mobile',
  'Ιδέες και σενάρια': 'bulb', 'Παρουσιαστής': 'mic', 'Μοντάζ και υπότιτλοι': 'scissors', 'Κάθετες εκδόσεις': 'mobile', 'Πρόγραμμα δημοσιεύσεων': 'calendar',
  'Πλάνο κάλυψης': 'calendar', 'Φωτογράφιση': 'camera', 'Βιντεοσκόπηση': 'video', 'Επεξεργασία': 'scissors'
};
const SVC_ICON = { 'wd-sites': 'code', 'branding-ux': 'palette', 'wd-support': 'shield', 'reels': 'film', 'dm-ads': 'target', 'dm-seo': 'search', 'dm-email': 'mail', 'events-conf': 'users', 'events-corporate': 'star', 'pr-strategy': 'megaphone', 'pr-media': 'mic', 'strategy-business': 'compass', 'strategy-marketing': 'chart', 'strategy-research': 'search', 'branding-identity': 'palette', 'branding-graphic': 'edit', 'offline-tv': 'film', 'offline-outdoor': 'eye', 'offline-promo': 'heart', 'film-spots': 'film', 'film-exhibitions': 'star', 'film-coverage': 'camera' };
/* 3D icons in assets/services/icons (our own Blender Cycles renders, 512 px .avif + .webp fallback, each object with its real materials and a baked contact shadow, 2026-12-08), one per service; a service can set its own with icon3d: 'name' */
const SVC_3D = { 'wd-sites': 'computer', 'branding-ux': 'color-palette', 'wd-support': 'shield', 'reels': 'play', 'dm-ads': 'target', 'dm-seo': 'zoom', 'dm-email': 'mail', 'events-conf': 'calendar', 'events-corporate': 'trophy', 'pr-strategy': 'megaphone', 'pr-media': 'mic', 'strategy-business': 'chess', 'strategy-marketing': 'chart', 'strategy-research': 'lab', 'branding-identity': 'crown', 'branding-graphic': 'paint-brush', 'offline-tv': 'video-camera', 'offline-outdoor': 'map-pin', 'offline-promo': 'gift', 'film-spots': 'video-camera', 'film-exhibitions': 'picture', 'film-coverage': 'camera' };
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ICON.star}</svg>`;const pagesList = [];
for (const c of categories) {
  c.file = fileOf(c);
  for (const ch of c.children) {
    ch.parent = c;
    if (c.noPages) { ch.noPage = true; ch.slug = c.slug + '-' + ch.slug; ch.file = ''; } else if (!ch.page) { ch.slug = c.slug + '-' + ch.slug; ch.file = ch.slug + '.html'; } else ch.file = ch.page;
  }
}

/* services that were removed or moved: their old entries are cleared from the header and footer page maps */
const RETIRED = ['wd-ux', 'events-media', 'branding-strategy', 'offline-media', 'film-corporate', 'events-sponsor'];

function syncMenu() {
  const file = path.join(W, 'index.html');
  let t = read(file);
  for (const c of categories) {
    const re = new RegExp('(<div class="dg-mega__list" id="dgMega-' + c.key + '">\\s*<ul>)[\\s\\S]*?(\\n\\s*</ul>)');
    if (!re.test(t)) throw new Error('mega menu list for ' + c.key + ' not found');
    const items = c.children.filter((ch) => !ch.noPage).map((ch) => `\n                      <li><a href="${esc(ch.file)}" data-dg-svc-link="${ch.key}"><span data-en="${esc(ch.menuEn)}">${esc(ch.menuEl)}</span></a></li>`).join('');
    t = t.replace(re, (m, a, b) => a + items + b);
    const title = new RegExp('<a class="dg-mega__title" href="[^"]*"(?: data-dg-page-link="[^"]*")?>((?:(?!</a>)[\\s\\S])*</a>\\s*<button class="dg-mega__tog"[^>]*aria-controls="dgMega-' + c.key + '")');
    if (!title.test(t)) throw new Error('mega menu title for ' + c.key + ' not found');
    /* a category whose services have no pages shows only its title: hide its list toggle */
    t = t.replace(new RegExp('<button class="dg-mega__tog"(?: style="display:none")?(?=[^>]*aria-controls="dgMega-' + c.key + '")'), '<button class="dg-mega__tog"' + (items ? '' : ' style="display:none"'));
    t = t.replace(title, (m, rest) => `<a class="dg-mega__title" href="https://digiglowmedia.gr/${c.slug}/" data-dg-page-link="${c.key}">` + rest);
  }
  const keys = new Set();
  const hdr = [], ftr = [];
  for (const c of categories) {
    const contact = 'contact.html?service=' + c.contactService;
    hdr.push(`      ${JSON.stringify(c.key)}: { el: ${JSON.stringify(c.menuEl)}, en: ${JSON.stringify(c.menuEn)}, file: ${JSON.stringify(c.file)}, elSlug: ${JSON.stringify(c.slug)}, enSlug: ${JSON.stringify(c.slug + '-en')}, elContact: ${JSON.stringify(contact)}, enContact: ${JSON.stringify(contact)} }`);
    ftr.push(`    ${JSON.stringify(c.key)}: { elSlug: ${JSON.stringify(c.slug)}, enSlug: ${JSON.stringify(c.slug + '-en')}, file: ${JSON.stringify(c.file)}, contact: ${JSON.stringify(contact)} }`);
    keys.add(c.key);
    for (const ch of c.children) {
      if (ch.noPage) { keys.add(ch.key); continue; } /* no page: drop its old entries from the page maps */
      if (ch.keepMap) continue;
      const slug = ch.elSlug || ch.slug;
      const cc = 'contact.html?service=' + (ch.contactService || c.contactService);
      hdr.push(`      ${JSON.stringify(ch.key)}: { el: ${JSON.stringify(ch.menuEl)}, en: ${JSON.stringify(ch.menuEn)}, file: ${JSON.stringify(ch.file)}, elSlug: ${JSON.stringify(slug)}, enSlug: ${JSON.stringify(slug + '-en')}, elContact: ${JSON.stringify(cc)}, enContact: ${JSON.stringify(cc)} }`);
      ftr.push(`    ${JSON.stringify(ch.key)}: { elSlug: ${JSON.stringify(slug)}, enSlug: ${JSON.stringify(slug + '-en')}, file: ${JSON.stringify(ch.file)}, contact: ${JSON.stringify(cc)} }`);
      keys.add(ch.key);
    }
  }
  const keyRe = (k) => new RegExp('^\\s*("' + k + '"|' + (/^[a-z]+$/.test(k) ? k : '"' + k + '"') + '):');
  const hs = t.indexOf('home: { el: "Αρχική"');
  if (hs < 0) throw new Error('header page map not found');
  const hOpen = t.lastIndexOf('const pages = {', hs), hClose = t.indexOf('\n    };', hs);
  let lines = t.slice(hOpen + 'const pages = {'.length, hClose).split('\n').filter((l) => l.trim() && ![...keys, ...RETIRED].some((k) => keyRe(k).test(l)));
  lines = lines.map((l) => l.replace(/,\s*$/, '')).concat(hdr);
  t = t.slice(0, hOpen) + 'const pages = {\n' + lines.join(',\n') + t.slice(hClose);
  const fp = t.indexOf('const key = link.dataset.dgFooterPage;');
  const fOpen = t.lastIndexOf('const pages = {', fp), fClose = t.indexOf('\n  };', fOpen);
  if (fOpen < 0 || fClose < 0 || fClose > fp) throw new Error('footer page map not found');
  let body = t.slice(fOpen + 'const pages = {'.length, fClose);
  for (const k of [...keys, ...RETIRED]) body = body.replace(new RegExp('\\n\\s*' + (/^[a-z]+$/.test(k) ? '"?' + k + '"?' : '"' + k + '"') + ':\\s*\\{[^}]*\\},?', 'g'), '');
  body = body.replace(/,\s*$/, '') + ',\n' + ftr.join(',\n');
  t = t.slice(0, fOpen) + 'const pages = {' + body + t.slice(fClose);
  fs.writeFileSync(file, t);
}

function shell() {
  const all = read(path.join(W, 'index.html'));
  const L = all.split('\n');
  const find = (re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; throw new Error('index.html marker not found ' + re); };
  const hdrStart = find(/^<header id="dgmHeader"/), hdrEnd = find(/^<\/header>/, hdrStart);
  const hdrCssStart = find(/^<style>/, hdrEnd), hdrCssEnd = find(/^<\/style>/, hdrCssStart);
  const hdrJsStart = find(/^<script>/, hdrCssEnd), hdrJsEnd = find(/^<\/script>/, hdrJsStart);
  const ftStart = find(/^<!-- DigiGlow footer -->/), ftEnd = find(/^<\/script>/, find(/^<div class="dg-web-footer-v2"/, ftStart));
  const cur = '<a class="is-current" href="https://digiglowmedia.gr/" aria-current="page" data-dg-page-link="home">';
  let header = L.slice(hdrStart, hdrEnd + 1).join('\n');
  if (!header.includes(cur)) throw new Error('home link not found in header');
  header = header.replace(cur, '<a href="https://digiglowmedia.gr/" data-dg-page-link="home">');
  const a = all.indexOf('/* Υπηρεσίες pop-out toggle (header menu + footer) */');
  if (a < 0) throw new Error('services toggle script not found');
  const tb = all.indexOf('<button type="button" class="dg-top"');
  if (tb < 0) throw new Error('back to top button not found in index.html');
  const top = all.slice(tb, all.indexOf('</script>', tb) + 9);
  return {
    top,
    header, headerCss: L.slice(hdrCssStart, hdrCssEnd + 1).join('\n'), headerJs: L.slice(hdrJsStart, hdrJsEnd + 1).join('\n'),
    footer: L.slice(ftStart, ftEnd + 1).join('\n'), svcJs: all.slice(a, all.indexOf('})();', a) + 5)
  };
}

function projects() {
  const f = path.join(W, 'projects.html');
  if (!fs.existsSync(f)) return [];
  const t = read(f);
  return [...t.matchAll(/<article class="(dgw-c[^"]*)" data-c="([^"]*)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, cls, tags, h]) => {
    const fit = /dgw-c--(phone|logo|toplogo)|dgw-c__media--(fit|top)/.test(cls + h.slice(0, 300));
    const media = (h.match(/<div class="dgw-c__media[^"]*"([^>]*)>([\s\S]*?)<\/div>/) || [])[2] || '';
    const style = ((h.match(/<div class="dgw-c__media[^"]*"[^>]*style="([^"]*)"/) || [])[1]) || '';
    const title = (h.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || '';
    const eye = (h.match(/<p class="dgw-c__eye">([\s\S]*?)<\/p>/) || [])[1] || '';
    const desc = (h.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/) || [])[1] || '';
    const href = ((h.match(/<a class="dgw-c__btn" href="([^"#][^"]*)"/) || [])[1]) || '';
    return { tags: tags.split(/\s+/), cls, media, style, title, eye, desc, fit, href, placeholder: /picsum\.photos/.test(media) };
  }).filter((p) => !p.placeholder && p.title && !hideProjects.some((n) => (p.title + ' ' + p.eye).toLowerCase().includes(n.toLowerCase())));
}

const crumbs = (list) => `<nav class="dgs-crumbs" aria-label="Διαδρομή">${list.map((x, i) => (i ? '<span aria-hidden="true">›</span>' : '') + (x.href ? `<a href="${esc(x.href)}">${esc(x.t)}</a>` : `<span aria-current="page">${esc(x.t)}</span>`)).join('')}</nav>`;

/* Category hero = the hero of web-development.html (pages-src/webdev/body.html), same markup and classes, placeholders instead of the video and photos */
const PH_SVG = '<svg viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="M3.5 17l5-5 4 4 3-3 5 5"/></svg>';
function webHero(p, trail) {
  const chips = (p.hero.chips || []).slice(0, 3);
  /* service pages: breadcrumb (Αρχική › category › service) above the title; category pages pass no trail */
  const nav = trail ? `      ${crumbs(trail).replace('class="dgs-crumbs"', 'class="dgs-crumbs dgw-web-hero__crumbs"')}\n` : '';
  /* category and service pages show the two side picture cards; only category pages keep the "ΟΦΕΛΟΣ ΓΙΑ ΤΗΝ ΕΠΙΧΕΙΡΗΣΗ" note */
  const notes = (p.benefits || []).slice(0, 3).map((b) => esc(b.t)).join('<br>');
  /* side card photo: hero.photoCard / hero.miniCard, else assets/services/hero/<key>-1.jpg / -2.jpg (free Unsplash License photos), else the placeholder */
  const autoPhoto = (n) => { const f = `assets/services/hero/${p.key}-${n}.jpg`; return fs.existsSync(path.join(W, f)) ? webpOf(f) : ''; };
const sideCard = (cls, img) => img
    ? `<div class="${cls}" style="--dgw-photo: url('${esc(img)}');" role="img" aria-label="${esc(p.menuEl)}"></div>`
    : `<div class="${cls}" role="img" aria-label="${esc(p.menuEl)}"><span class="dgs-ph dgw-web-hero__ph" aria-hidden="true">${PH_SVG}</span></div>`;
  const cards = `
      ${sideCard('dgw-web-hero__photo-card', p.hero.photoCard || autoPhoto(1))}
      ${sideCard('dgw-web-hero__mini-card', p.hero.miniCard || autoPhoto(2))}`;
  const extras = trail ? cards : `${cards}
      <div class="dgw-web-hero__floating-note">
        <small>ΟΦΕΛΟΣ ΓΙΑ ΤΗΝ ΕΠΙΧΕΙΡΗΣΗ</small>
        <strong>${notes}</strong>
        <span aria-hidden="true"></span>
      </div>`;
  const line = (txt, kind) => `        <span class="dgw-web-title-line dgw-web-title-line--${kind}" data-dgw-scramble-line="" aria-hidden="true">${esc(txt)}</span>`;
  return `  <section id="dgs-hero" class="dgw-web-hero" data-dg-nav-theme="light" data-dgw-web-hero="" aria-labelledby="dgw-web-hero-title">
  <div class="dgw-web-hero__art" aria-hidden="true">
    <span class="dgw-web-art__brand-globe"></span>
    <span class="dgw-web-art__brand-orbit"></span>
    <span class="dgw-web-art__mesh dgw-web-art__mesh--left"></span>
    <span class="dgw-web-art__mesh dgw-web-art__mesh--right"></span>
    <span class="dgw-web-art__browser"></span>
    <span class="dgw-web-art__code dgw-web-art__code--one">&lt;/&gt;</span>
  </div>
  <div class="dgw-web-hero__inner">
    <div class="dgw-web-hero__content">
${nav}      <h1 class="dgw-web-hero__title" id="dgw-web-hero-title" aria-label="${esc(p.title + ' ' + p.accent)}">
${line(p.title, 'dark')}
${line(p.accent, 'gradient')}
      </h1>
      <p class="dgw-web-hero__lead">${esc(p.lead)}</p>
      <div class="dgw-web-hero__actions">
        <a class="dgw-web-hero__button dgw-web-hero__button--primary" href="#dgs-form">Ζητήστε προσφορά τώρα</a>
      </div>
      <ul class="dgw-web-hero__benefits" aria-label="Βασικά οφέλη">
${chips.map((c) => `        <li>${esc(c)}</li>`).join('\n')}
      </ul>
    </div>
    <div class="dgw-web-hero__visual" role="group" aria-label="${esc(p.menuEl)}">
      <div class="dgw-web-hero__video-card">
        <span class="dgs-ph dgw-web-hero__ph" aria-hidden="true">${PH_SVG}</span>
        <span class="dgw-web-hero__video-badge">${esc((p.menuEl + ' DIGIGLOW').toUpperCase())}</span>
        <div class="dgw-web-hero__video-caption">
          <small>${esc(chips.join(' • ').toUpperCase())}</small>
          <strong>${esc(p.heroCaption || p.cta.title)}</strong>
        </div>
      </div>${extras}
    </div>
  </div>
  <div class="dgw-web-hero__scroll-guide" aria-hidden="true">
    <span class="dgw-web-hero__scroll-mouse"><span class="dgw-web-hero__scroll-wheel"></span></span>
    <span class="dgw-web-hero__scroll-chevron"></span>
  </div>
</section>`;
}

/* the hero rules of pages-src/webdev/webdev.css (plain rules, inside @media, and the keyframes they use) */
function webHeroCss(want = /dgw-web-(hero|art|title)/) {
  const css = read(path.join(W, 'pages-src', 'webdev', 'webdev.css'));
  const blocks = (s) => { const res = []; let i = 0; while (i < s.length) { const o = s.indexOf('{', i); if (o < 0) break; let d = 1, j = o + 1; while (d && j < s.length) { if (s[j] === '{') d++; else if (s[j] === '}') d--; j++; } res.push([s.slice(i, o).replace(/\/\*[\s\S]*?\*\//g, '').trim(), s.slice(o + 1, j - 1)]); i = j; } return res; };
  const out = [], frames = [];
  for (const [sel, body] of blocks(css)) {
    if (/^@(media|supports)/.test(sel)) { const inner = blocks(body).filter(([s]) => want.test(s)).map(([s, b]) => `${s}{${b}}`); if (inner.length) out.push(`${sel}{\n${inner.join('\n')}\n}`); }
    else if (/^@keyframes/.test(sel)) frames.push([sel.replace('@keyframes', '').trim(), `${sel}{${body}}`]);
    else if (want.test(sel)) out.push(`${sel}{${body}}`);
  }
  const used = out.join('\n');
  return used + '\n' + frames.filter(([n]) => new RegExp('\\b' + n + '\\b').test(used)).map(([, k]) => k).join('\n');
}

/* Category second section = the SUGARTIA section of web-development.html (pages-src/webdev/body.html), filled with this category's steps */
const half = (s) => { const w = String(s).split(/\s+/); if (w.length < 2) return [s]; const k = Math.ceil(w.length / 2); return [w.slice(0, k).join(' '), w.slice(k).join(' ')]; };
function caseSection(p, steps) {
  const lines = (title) => half(title).map((l) => `<span class="dg-case__scramble-line" data-case-scramble="">${l}</span>`).join('\n            ');
  const btns = (s, cls = '') => `${s.primary ? `<a class="${cls}dgw-avenue__live-button" href="${esc(s.primary[1])}" data-dgw-cursor-expand=""><span class="dgw-avenue__live-button-text">${esc(s.primary[0])}</span></a>` : ''}
<a class="${cls}dgw-avenue__live-button dgw-quote" href="#dgs-form" data-dgw-cursor-expand=""><span class="dgw-avenue__live-button-text">Ζητήστε προσφορά</span></a>`;
  const host = 'digiglowmedia.gr';
  const s0 = steps[0];
  return `  <section class="dg-case dgs-case" data-dg-nav-theme="dark" data-dg-case="" data-dgs-case="" data-dg-case-version="4" aria-label="${esc(p.menuEl)}" style="height: ${steps.length + 1}00svh; min-height: ${steps.length * 900 + 200}px">
  <div class="dg-case__pin">
    <canvas class="dg-case__crystals" aria-hidden="true"></canvas>
    <i class="dg-case__ambient-cube dg-case__ambient-cube--1" aria-hidden="true"></i>
    <i class="dg-case__ambient-cube dg-case__ambient-cube--2" aria-hidden="true"></i>
    <i class="dg-case__ambient-cube dg-case__ambient-cube--3" aria-hidden="true"></i>
    <i class="dg-case__ambient-cube dg-case__ambient-cube--4" aria-hidden="true"></i>
    <div class="dgs-case__reflection" aria-hidden="true"></div>
    <div class="dgs-story__spheres" aria-hidden="true"><img class="dgs-story__sphere dgs-story__sphere--one" src="assets/web/wd/gradient-mesh-globe.webp" alt="" decoding="async" width="558" height="558"><img class="dgs-story__sphere dgs-story__sphere--two" src="assets/web/wd/gradient-mesh-globe.webp" alt="" decoding="async" width="558" height="558"></div>
    <div class="dg-case__project-mark"><span class="dgs-case__mark">${esc(p.menuEl)}</span></div>
    <div class="dg-case__layout">
      <div class="dg-case__stories">
${steps.map((s, i) => `        <article class="dg-case__story${i === 0 ? ' is-active' : ''}" data-case-frame="${i}" data-side="${i % 2 ? 'right' : 'left'}">
          <span class="dg-case__story-icon" aria-hidden="true">${icon(s.icon)}</span>
          <${i === 0 ? 'h2' : 'h3'}>
            ${lines(s.title)}
          </${i === 0 ? 'h2' : 'h3'}>
          <p>${esc(s.text)}</p>
          <div class="dg-case__cta-row">
${btns(s)}
          </div>
        </article>`).join('\n')}
      </div>
      <div class="dg-case__visual" role="group" aria-label="${esc(p.menuEl)}">
        <div class="dg-case__visual-parallax">
          <div class="dg-case__browser-target">
            <div class="dg-case__browser">
              <div class="dg-case__browser-bar">
                <span class="dg-case__browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="dg-case__address">${host}</span>
                <span class="dg-case__browser-live">DIGIGLOW</span>
              </div>
              <div class="dg-case__screen">
                <div class="dg-case__screen-stage">
${steps.map((s, i) => `                  <div class="dg-case__screen-card${s.fit ? ' dgs-case__fit' : ''}" data-screen-frame="${i}"${s.mediaStyle ? ` style="${s.mediaStyle}"` : ''}>${s.media}</div>`).join('\n')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="dg-case__responsive" data-dg-rs-root="">
      <header class="dg-case__rs-intro" data-dg-rs-reveal="intro">
        <span class="dg-case__story-icon dg-case__rs-icon" aria-hidden="true">${icon(s0.icon)}</span>
        <div class="dg-case__rs-kicker">${esc(p.menuEl.toUpperCase())}</div>
        <h2 class="dg-case__rs-title">${s0.title}</h2>
        <p class="dg-case__rs-intro-copy">${esc(s0.text)}</p>
${btns(s0, 'dg-case__rs-button ')}
      </header>
      <div class="dg-case__rs-hero-visual" data-dg-rs-reveal="hero-visual" role="group" aria-label="${esc(p.menuEl)}">
        <div class="dg-case__rs-glow" aria-hidden="true"></div>
        <div class="dg-case__rs-browser">
          <div class="dg-case__rs-browser-bar">
            <span class="dg-case__rs-browser-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="dg-case__rs-address">${host}</span>
            <span class="dg-case__rs-live">DIGIGLOW</span>
          </div>
          <div class="dg-case__rs-screen">${s0.media}</div>
        </div>
      </div>
      <div class="dg-case__rs-highlights">
${steps.slice(1).map((s, i) => `        <article class="dg-case__rs-highlight">
          <div class="dg-case__rs-highlight-copy" data-dg-rs-reveal="highlight-copy">
            <div class="dg-case__rs-highlight-meta"><small>${esc(p.menuEl.toUpperCase())}</small></div>
            <span class="dg-case__story-icon dg-case__rs-highlight-icon" aria-hidden="true">${icon(s.icon)}</span>
            <h3>${s.title}</h3>
            <p>${esc(s.text)}</p>
            <div class="dg-case__cta-row">
${btns(s, 'dg-case__rs-button ')}
            </div>
          </div>
          <div class="dg-case__rs-highlight-media dg-case__rs-highlight-media--browser" data-dg-rs-reveal="${i % 2 ? 'media-left' : 'media-right'}">
            <div class="dg-case__rs-mini-browser">
              <div class="dg-case__rs-mini-bar"><span><i></i><i></i><i></i></span><em>${host}</em></div>
              ${s.media}
            </div>
          </div>
        </article>`).join('\n')}
      </div>
    </div>
    <div class="dg-case__progress" aria-hidden="true">
      <span class="dg-case__progress-track"><i class="dg-case__progress-fill"></i></span>
      <span class="dg-case__progress-dots">${steps.map((s, i) => `<i class="dg-case__progress-dot${i === 0 ? ' is-active' : ''}"></i>`).join('')}</span>
    </div>
  </div>
</section>`;
}
const head = (eye, h2, sub) => `      <header class="dgs-head" data-dgs-reveal><div>${eye ? `<p class="dgs-eye">${esc(eye)}</p>` : ''}<h2 class="dgs-h2">${h2}</h2></div>${sub ? `<p>${esc(sub)}</p>` : ''}</header>`;

const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
const tagOf = (p) => p.projectTag || (p.parent && p.parent.projectTag);
/* slider videos download nothing until their card comes to the front: no autoplay, preload none, the poster shows meanwhile (services.js plays the front one) */
const lazyVideo = (m) => m.replace(/<video\b([^>]*)>/g, (t, a) => '<video' + a.replace(/\sautoplay\b/, '').replace(/\spreload="[^"]*"/, '') + ' preload="none">');
/* projects for a page: the chosen ones first, then the rest with the same tag (main tag first) */
function pickProjects(p, ctx) {
  const tag = tagOf(p);
  const chosen = (p.projects || []).map((n) => ctx.projects.find((x) => plain(x.title).includes(n.toLowerCase()) || plain(x.eye).includes(n.toLowerCase()))).filter(Boolean);
  const byTag = !tag ? [] : ctx.projects.map((x, i) => ({ x, i })).filter((o) => o.x.tags.includes(tag))
    .sort((a, b) => (a.x.tags[0] !== tag) - (b.x.tags[0] !== tag) || a.x.tags.length - b.x.tags.length || a.i - b.i).map((o) => o.x);
  return [...new Set([...chosen, ...byTag])];
}
const imgOf = (x) => x.storyImage || (x.hero && x.hero.image) || '';
/* scroll screen photo: assets/services/story/<key>.jpg (free Unsplash License photos), used instead of the svg illustrations when present */
const storyPhoto = (k) => { const f = `assets/services/story/${k}.jpg`; return fs.existsSync(path.join(W, f)) ? webpOf(f) : ''; };
const STORY_ICONS =['target', 'bolt', 'chart', 'star', 'target', 'bolt'];

/* the steps of the pinned scroll: every child service (category, one scroll per child), projects (service with projects) or chapters (service without projects) */
function storySteps(p, ctx) {
  if (p.children) {
    const list = (p.storyChildren ? p.storyChildren.map((k) => p.children.find((c) => c.key === k)) : p.children).filter(Boolean);
    return list.map((ch, i) => ({ eye: p.menuEl, title: esc(ch.menuEl), text: ch.short, media: `<img src="${esc(storyPhoto(`${p.key}-${ch.key}`) || storyPhoto(ch.key) || ch.storyArt || (ch.hero && ch.hero.image) || imgOf(ch) || p.hero.image)}" alt="" loading="lazy" decoding="async">`, chips: (ch.tags || []).slice(0, 2), primary: ch.file ? ['Δείτε την υπηρεσία', ch.file] : null, icon: STORY_ICONS[i] }));
  }
  if (!(p.hide || []).includes('projects') && !p.story) {
    const list = pickProjects(p, ctx).slice(0, 3);
    if (list.length >= 2) {
      ctx.used = list;
      return list.map((x, i) => ({ eye: x.eye, title: x.title, text: x.desc, media: x.media.trim(), mediaStyle: x.style, fit: x.fit, chips: [], primary: ['Δείτε το project', x.href || 'projects.html?f=' + tagOf(p)], icon: STORY_ICONS[i] }));
    }
  }
  const ch = p.story || [];
  const imgs = ['assets/services/story-analysis.svg', p.hero.image, 'assets/services/story-results.svg'];
  const photos = [storyPhoto(p.key + '-1'), storyPhoto(p.key), storyPhoto(p.key + '-3')];
  return ch.slice(0, 3).map((s, i) => ({ eye: '', title: esc(s.t), text: s.d, media: `<img src="${esc(s.image || photos[i] || imgs[i])}" alt="" loading="lazy" decoding="async">`, chips: s.chips || [], primary: null, icon: STORY_ICONS[i] }));
}

const SECTIONS = {
  story: (p, ctx) => {
    const steps = storySteps(p, ctx);
    if (steps.length < 2) return '';
    /* category and service pages both use the web-development scroll section, so on desktop it joins the hero into one scene */
    return caseSection(p, steps);
  },
  /* = the "Χτίζουμε ψηφιακές βάσεις" services section of web-development.html, with this category's services (2, 3 or 4 cards) */
  services: (c) => {
    /* always 3 cards: the category pillars (what the CEO gets), not the child services already shown in the scroll above */
    const kids = c.pillars ? c.pillars.slice(0, 3).map((x) => ({ menuEl: x.t, short: x.d, icon3d: x.icon3d })) : c.children, n = kids.length;
    const slot = (i) => (n >= 3 && i === 2 ? 'performance' : i % 2 ? 'api' : 'cms');
    const TOPS = { 1: [30], 2: [24, 50], 3: [23, 41, 67], 4: [17, 35, 55, 73] };
    const tops = TOPS[n] || kids.map((k, i) => 17 + i * (60 / Math.max(1, n - 1)));
    const route = 'M1320 800 C1160 790 1010 760 860 760 C790 760 740 845 740 955 C740 1080 760 1160 760 1260 C760 1370 705 1430 620 1430 C565 1430 545 1360 505 1320 C465 1280 210 1320 90 1360 C10 1387 -45 1430 -50 1510 C-60 1660 -20 1790 80 1860 C250 1975 520 1995 700 1985 C750 1980 780 1920 830 1920 C960 1920 1120 1920 1300 1920';
    const pic = (ch) => (ch.icon3d || SVC_3D[ch.key]) ? `<picture><source type="image/avif" srcset="assets/services/icons/${esc(ch.icon3d || SVC_3D[ch.key])}.avif"><img src="assets/services/icons/${esc(ch.icon3d || SVC_3D[ch.key])}.webp" alt="" width="512" height="512" loading="eager" decoding="async"></picture>` : `<svg viewBox="0 0 24 24">${ICON[ch.icon || SVC_ICON[ch.key]] || ICON.star}</svg>`;
    return `<section class="dgw-services dgs-sv dgs-sv--n${n}" id="dgs-next" data-dg-nav-theme="light" data-dgw-services="" data-dgs-sv="" aria-labelledby="dgw-services-title">
  <div class="dgw-services__pin">
    <div class="dgw-services__light" aria-hidden="true"></div>
    <div class="dgw-services__canvas">
      <header class="dgw-services__intro" data-dgw-sv-reveal="intro">
        <h2 class="dgw-services__title" id="dgw-services-title">${esc(c.servicesTitle || 'Τι κάνουμε στο')} <strong class="dgw-services__title-gradient">${esc(c.menuEl)}</strong></h2>
        <p>${esc(c.offersTitle || c.lead)}</p>
      </header>
      <svg class="dgw-services__route" viewBox="0 0 1400 2500" preserveAspectRatio="none" role="presentation">
        <defs>
          <filter id="dgwSvPathGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"></feGaussianBlur></filter>
          <filter id="dgwSvNodeGlow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="3.5" result="blur"></feGaussianBlur><feMerge><feMergeNode in="blur"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter>
          <linearGradient id="dgwSvRouteGradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dce6ff"></stop><stop offset=".52" stop-color="#86a8ff"></stop><stop offset="1" stop-color="#5d7fe9"></stop></linearGradient>
        </defs>
        <path class="dgw-services__route-guide" d="${route}" fill="none" stroke="none"></path>
        <path class="dgw-services__route-glow" d="${route}"></path>
        <path class="dgw-services__route-base" d="${route}"></path>
        <path class="dgw-services__route-reflection" d="${route}"></path>
        <path class="dgw-services__route-progress" d="${route}"></path>
      </svg>
      <div class="dgw-services__ball" aria-hidden="true"><img src="assets/web/wd/gradient-mesh-globe.webp" alt="" loading="eager" decoding="async" width="558" height="558" /></div>
${kids.map((ch, i) => `      <article class="dgw-services__card dgw-services__card--${slot(i)}" data-dgw-sv-card="${slot(i)}" data-dgw-sv-reveal="${i % 2 ? 'left' : 'right'}" style="--sv-top: ${tops[i]}%">
        <span class="dgw-services__fill" aria-hidden="true"></span>
        <div class="dgw-services__icon dgs-sv__icon" aria-hidden="true"><span class="dgs-sv__glass">${pic(ch)}</span></div>
        <div class="dgw-services__copy"><h3>${ch.file ? `<a href="${esc(ch.file)}">${esc(ch.menuEl)}</a>` : esc(ch.menuEl)}</h3><p>${esc(ch.short)}</p></div>
      </article>`).join('\n')}
      <div class="dgw-services__cta-wrap"><a class="dgw-avenue__live-button dgw-services__cta" href="#dgs-form" data-dgw-cursor-expand=""><span class="dgw-avenue__live-button-text">Ζητήστε προσφορά</span></a></div>
    </div>
  </div>
</section>`;
  },  includes: (p) => {
    /* items read as numbered steps down the left column, then the right one; each gets its own icon (INC_ICON) */
    const n = p.includes.length, rows = Math.ceil(n / 2);
    return `  <section class="dgs-sec" id="dgs-next" data-dg-nav-theme="light">
    <div class="dgs-wrap">
${head('Τι περιλαμβάνει', `Όλα όσα <em>χρειάζεστε</em>`)}
      <div class="dgs-board" data-dgs-reveal>
        <div class="dgs-board__top">
          <p class="dgs-board__count"><b>${n}</b><span>παραδοτέα σε ένα ολοκληρωμένο πακέτο<small>Μία ομάδα και ένα σημείο επικοινωνίας, από την αρχή ως το τέλος</small></span></p>
          <!--CTA-->
        </div>
        <ul class="dgs-board__list" style="--rows: ${rows}">
${p.includes.map((x, i) => `          <li class="dgs-board__item${i === rows - 1 || i === n - 1 ? ' dgs-board__item--end' : ''}"><b class="dgs-board__i">${icon(x.icon || INC_ICON[x.t] || 'check')}</b><div><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;
  },
  tools: (p) => {
    const list = p.tools || (p.parent && p.parent.tools) || [];
    if (!list.length) return '';
    const item = (n) => { const t = TOOLS[n]; if (!t) throw new Error('unknown tool ' + n + ', add it to TOOLS in build-services.js'); const u = /^(https?:|data:)/.test(t[0]) ? t[0] : ICONS + t[0] + '.svg'; return `<li class="dgs-mtool" style="--c:${t[1]};${t[2] ? `--l:${t[2]};` : ''}--u:url('${u}')"><span class="dgs-mtool__tile" aria-hidden="true"><b class="dgs-mtool__logo"><i></i></b></span><span class="dgs-mtool__name">${esc(n)}</span></li>`; };
    const rows = [list];
    return `  <section class="dgs-sec dgs-tools-sec" data-dg-nav-theme="light">
    <div class="dgs-wrap">
${head('', `Με τι <em>δουλεύουμε</em>`).replace('class="dgs-head"', 'class="dgs-head dgs-head--360"').replace('</header>', `<div class="dgs-360" data-dgs-360 hidden><span class="dgs-360__ico" aria-hidden="true"><svg viewBox="0 0 48 48"><defs><linearGradient id="dgs360Top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0f1"/><stop offset="1" stop-color="#ff86c6"/></linearGradient><linearGradient id="dgs360Left" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff3d9e"/><stop offset="1" stop-color="#b5006d"/></linearGradient><linearGradient id="dgs360Right" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c0060"/><stop offset="1" stop-color="#4a002e"/></linearGradient><radialGradient id="dgs360Shade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs><path class="dgs-360__orbit dgs-360__orbit--back" d="M4 24a20 7 0 0 1 40 0"/><ellipse cx="24" cy="37.5" rx="10" ry="2.6" fill="url(#dgs360Shade)" stroke="none"/><g class="dgs-360__cube" stroke="none"><path d="M13.6 16.4L24 22.2v12.2L13.6 28.6z" fill="url(#dgs360Left)"/><path d="M24 22.2l10.4-5.8v12.2L24 34.4z" fill="url(#dgs360Right)"/><path d="M24 10.6l10.4 5.8L24 22.2 13.6 16.4z" fill="url(#dgs360Top)"/><path d="M13.6 16.4L24 22.2l10.4-5.8M24 22.2v12.2" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".7" stroke-linejoin="round"/><ellipse cx="21.2" cy="15.2" rx="3.6" ry="1.5" fill="#fff" fill-opacity=".7" transform="rotate(-28 21.2 15.2)"/></g><path class="dgs-360__orbit" d="M44 24a20 7 0 0 1 -40 0"/><circle r="2.6" class="dgs-360__dot"><animateMotion dur="2.4s" repeatCount="indefinite" path="M4 24a20 7 0 1 0 40 0a20 7 0 1 0 -40 0"/></circle></svg></span><span class="dgs-360__txt"><b><em>360°</em> προβολή</b><small class="dgs-360__fine">Σύρετε τα εικονίδια για να τα γυρίσετε</small><small class="dgs-360__touch">Αγγίξτε και σύρετε για να τα γυρίσετε</small></span></div></header>`)}
    </div>
    <div class="dgs-marquee" data-dgs-reveal>
${rows.map((r, k) => `      <div class="dgs-marquee__row${k ? ' dgs-marquee__row--rev' : ''}" style="--t:${Math.max(30, r.length * 4)}s" data-dgs-marquee><ul class="dgs-marquee__track">${r.map(item).join('')}${r.map(item).join('').replace(/<li /g, '<li aria-hidden="true" ')}</ul></div>`).join('\n')}
    </div>
    <div class="dgs-wrap">
    </div>
  </section>`;
  },
  projects: (p, ctx) => {
    const tag = tagOf(p);
    const used = ctx.used || [];
    const list = pickProjects(p, ctx).filter((x) => !used.includes(x)).slice(0, 8);
    if (!list.length) return '';
    const TAG = { web: 'Website', social: 'Social media', ads: 'Διαφημίσεις', reels: 'Reels', branding: 'Branding', events: 'Events', support: 'Support' };
    const tags = (x) => (x.tags || []).map((k) => TAG[k]).filter(Boolean).slice(0, 3).map((k) => `<li>${k}</li>`).join('');
    return `  <section class="dgs-sec dgs-focus" data-dg-nav-theme="light">
    <div class="dgs-wrap">
${head('', used.length ? `Περισσότερα <em>projects</em>` : `Projects που <em>μιλάνε</em>`)}
    </div>
    <div class="dgs-carousel" data-dgs-carousel data-dgs-focus>
      <div class="dgs-carousel__track" tabindex="0" aria-label="Projects">
${list.map((x, i) => `        <article class="dgs-proj dgs-proj--slide${((x.cls || '').match(/dgw-c--(phone|logo|toplogo|erm)\b/g) || []).map((c) => ' ' + c.replace('dgw-c--', 'dgs-proj--')).join('')}" data-dg-nav-theme="dark"><div class="dgs-proj__m"${x.style ? ` style="${x.style}"` : ''}>${lazyVideo(x.media.trim())}</div><a href="${x.href ? esc(x.href) : `projects.html?f=${esc(tag || '')}`}"><small>${x.eye}</small><h3>${x.title}</h3><span class="dgs-proj__info">${x.desc ? `<span class="dgs-proj__desc">${x.desc}</span>` : ''}<span class="dgs-proj__tags">${tags(x)}</span><span class="dgs-proj__go">Δείτε το project ${RIGHT}</span></span></a></article>`).join('\n')}
      </div>
    </div>
    <div class="dgs-wrap">
      <div class="dgs-focus__bar" aria-hidden="true"><i data-dgs-focus-fill></i></div>
      <div class="dgs-more">${list.length > 1 ? `<button type="button" class="dgs-arrow" data-dir="-1" aria-label="Προηγούμενο"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" class="dgs-arrow" data-dir="1" aria-label="Επόμενο">${RIGHT}</button>` : ''}<a class="dgs-btn dgs-btn--ghost" href="projects.html${tag ? '?f=' + esc(tag) : ''}">Όλα τα Projects ${RIGHT}</a></div>
    </div>
  </section>`;
  },
  siblings: (p) => {
    const c = p.parent;
    const sibs = c.children.filter((x) => x !== p);
    const card = (x, small, name, i) => `        <a class="dgs-scard" href="${esc(x.file)}" data-dgs-reveal style="--i:${i}"><span class="dgs-scard__img">${imgOf(x) ? `<img src="${esc(imgOf(x))}" alt="" loading="lazy" decoding="async">` : ''}</span><span class="dgs-scard__txt"><small>${small}</small><b>${esc(name)}</b></span><span class="dgs-go">${GO}</span></a>`;
    return `  <section class="dgs-sec" data-dg-nav-theme="light">
    <div class="dgs-wrap">
${head(c.menuEl, `Δείτε <em>επίσης</em>`)}
      <div class="dgs-scards">
${sibs.map((x, i) => card(x, 'Υπηρεσία', x.menuEl, i)).join('\n')}
${card(c, 'Όλη η κατηγορία', c.menuEl, sibs.length)}
      </div>
    </div>
  </section>`;
  },
  faq: (p, ctx) => `  <section class="dgs-sec" data-dg-nav-theme="light">
    <div class="dgs-wrap dgs-faq${ctx.hasProj || ctx.merge === 'dark' ? '' : ' dgs-faq--fill'}">
${head('Συχνές ερωτήσεις', `Ό,τι πρέπει <em>να γνωρίζετε</em>`).replace('class="dgs-head"', 'class="dgs-head" style="margin:0"')}
      <div class="dgs-faq__list">
${p.faq.map((f, i) => `        <details data-dgs-reveal style="--i:${i}"${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<i class="dgs-plus" aria-hidden="true"></i></summary><p>${esc(f.a)}</p></details>`).join('\n')}
      </div>
    </div>
  </section>`,
  /* category pages: the whole project request section of the live website; service pages: their own CTA section
     (text on the left) with the same live request card on the right (dgpf.css, dgpf.js) */
  cta: (p, ctx) => {
    if (p.children || p.categoryForm) return dgpfForm(p); /* a service page can use the category form with categoryForm: true */
    return `  <section class="dgs-sec" id="dgs-form">
    <div class="dgs-wrap">
      <div class="${ctx.lightCta ? 'dgs-cta--light ' : ctx.dark ? '' : 'dgs-band '}dgs-cta" data-dg-nav-theme="${ctx.lightCta ? 'light' : 'dark'}" data-dgs-reveal>
        <div class="dgpf-orb dgpf-orb--top-right" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
        <div class="dgpf-orb dgpf-orb--bottom-right" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
        <div class="dgpf-orb dgpf-orb--left" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
        <div class="dgs-cta__txt">
          <p class="dgs-eye">Το επόμενο βήμα</p>
          <h2 class="dgs-h2">${esc(p.cta.title)}</h2>
          <p>${esc(p.cta.text)}</p>
          <ul class="dgs-cta__alt">
            <li><a href="contact.html?service=${esc(p.contactService || p.parent.contactService)}">Αναλυτικό brief ${RIGHT}</a></li>
          </ul>
        </div>
${dgpfCard(p)}
      </div>
    </div>
  </section>`;
  }
};

/* 'steps' (Πώς δουλεύουμε) and 'benefits' (Τι κερδίζετε / Γιατί εμάς) were removed from every page on 2026-11-30; add them back here, or to one page with sections: [...], to show them again */
const ORDER = { category: ['story', 'services', 'tools', 'projects', 'faq', 'cta'], child: ['story', 'includes', 'projects', 'siblings', 'faq', 'cta'] }; /* the tools row stays on category pages only */

/* "Ζητήστε προσφορά" button at the end of every section between the hero and the form */
const CTA_BTN = `<a class="dgs-btn dgs-quote" href="#dgs-form">Ζητήστε προσφορά</a>`;
function addCta(s, html) {
  if (html.includes('<!--CTA-->')) return html.replace('<!--CTA-->', `<div class="dgs-sec-cta dgs-sec-cta--left">${CTA_BTN}</div>`);
  if (s === 'projects') return html.replace('<div class="dgs-more">', '<div class="dgs-more dgs-more--cta">' + CTA_BTN);
  if (s === 'faq') return html.replace('</h2></div>', `</h2><div class="dgs-sec-cta dgs-sec-cta--left">${CTA_BTN}</div></div>`);
  const end = html.lastIndexOf('\n    </div>\n  </section>');
  if (end < 0) throw new Error('section end not found for ' + s);
  return html.slice(0, end) + `\n      <div class="dgs-sec-cta" data-dgs-reveal>${CTA_BTN}</div>` + html.slice(end);
}

function render(p, kind, ctx) {
  const order = (p.sections || ORDER[kind]).filter((s) => !(p.hide || []).includes(s));
  const c = kind === 'category' ? p : p.parent;
  const trail = [{ t: 'Αρχική', href: 'index.html' }, { t: 'Υπηρεσίες' }];
  if (kind === 'category') trail.push({ t: p.menuEl }); else trail.push({ t: c.menuEl, href: c.file }, { t: p.menuEl });
  trail[1].href = undefined;
  ctx.used = null; ctx.hasProj = false;
  /* category and service pages share the web-development.html hero */
  const parts = [webHero(p, kind === 'category' ? null : trail.filter((x) => x.t !== 'Υπηρεσίες'))];
  let k = 0, mergeAt = -1;
  ctx.merge = null;
  for (const [n, s] of order.entries()) {
    if (!SECTIONS[s]) throw new Error('unknown section ' + s);
    /* sections alternate dark/light, but the form (cta) section is always dark so every service page has the same form background;
       a page can ask for a white FAQ section above the form with faqLight: true */
    ctx.dark = s === 'cta' ? true : s === 'faq' && p.faqLight ? false : k % 2 === 0;
    ctx.hasProj = !!(ctx.hasProj || (ctx.used && ctx.used.length)); /* projects shown in the pinned scroll */
    /* pages without projects: the FAQ and the form below it share one background, the form's (light category form or dark form),
       wrapped in .dgs-merge; the balls stay in the form only */
    /* the FAQ and the form below it are always one light section with the balls (2026-12-08);
       a page with faqDark: true keeps the form light but gives only the FAQ the dark background */
    const darkFaq = p.faqDark && order.includes('faq') && order[order.indexOf('faq') + 1] === 'cta';
    ctx.merge = s === 'faq' && order[n + 1] === 'cta' && !darkFaq ? 'light' : (s === 'cta' && darkFaq ? 'light' : null);
    if (s === 'faq' && darkFaq) ctx.dark = true;
    if (ctx.merge) ctx.dark = false;
    ctx.lightCta = s === 'cta' && (mergeAt >= 0 || darkFaq); /* service page form inside a light merge: light text, no dark band */
    if (ctx.lightCta) ctx.dark = false;
    let html = SECTIONS[s](p, ctx);
    if (!html) continue;
    if (ctx.merge) { mergeAt = parts.length; html = `<div class="dgs-merge dgs-merge--${ctx.merge}${s === 'cta' ? ' dgs-merge--solo' : ''}">\n` + html; }
    if (s === 'cta' && mergeAt >= 0) { html += '\n</div>'; mergeAt = -1; }
    if (s === 'projects') ctx.hasProj = true; /* the FAQ gets the gradient fill only on pages without projects */
    if (!['cta', 'story', 'tools'].includes(s) && !html.includes('data-dgs-sv')) html = addCta(s, html);
    parts.push(html.replace(/<section class="dgs-sec([^"]*)"([^>]*)>/, (m, cls, rest) => `<section class="dgs-sec${cls}${ctx.dark ? ' dgs-dark' : ''}"${rest.replace(/\s*data-dg-nav-theme="[^"]*"/, '')} data-dg-nav-theme="${ctx.dark ? 'dark' : 'light'}">`));
    k++;
  }
  return `<main class="dgs"${p.quoteGrad ? ' data-dgs-quote="grad"' : ''} style="--cat:${esc(c.color || '#ff0785')}">\n${parts.filter(Boolean).join('\n\n')}\n</main>`;
}

const HERO_PH_CSS = '\n.dgw-web-hero__ph { position: absolute; inset: 0; z-index: 0; border-radius: inherit; }\n.dgw-web-hero__video-card .dgw-web-hero__ph { background: repeating-linear-gradient(135deg, #1b0f1a 0 14px, #140a13 14px 28px) !important; }\n.dgw-web-hero__video-card .dgw-web-hero__ph svg { width: 64px; height: 64px; stroke: rgba(255, 255, 255, .22); }\n.dgw-web-hero__photo-card, .dgw-web-hero__mini-card { overflow: hidden; }\n';

/* Category pages: the project request form of the live digiglowmedia.gr website (dgpf.css, dgpf.js), with the category as the "Επιλογή" */
const GLOBE = 'assets/web/wd/gradient-mesh-globe.webp';
function dgpfForm(p) {
  return `<section class="dgpf-section" id="dgs-form" data-dg-nav-theme="light">
  <div class="dgpf-orb dgpf-orb--top-right" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
  <div class="dgpf-orb dgpf-orb--bottom-right" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
  <div class="dgpf-orb dgpf-orb--left" aria-hidden="true"><img src="${GLOBE}" alt=""></div>
  <div class="dgpf-contours" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<span style="--i:${i}"></span>`).join('')}</div>
  <div class="dgpf-inner">
    <div class="dgpf-left">
      <h2 class="dgpf-heading">
        Η επόμενη
        <span class="dgpf-gradient-word">digital</span>
        εμπειρία σας ξεκινά εδώ
      </h2>
      <p class="dgpf-intro">
        Μιλήστε μας για το project και τους στόχους σας.
        Η ομάδα μας θα σχεδιάσει μια λύση προσαρμοσμένη στις
        ανάγκες σας, με στόχο ουσιαστικά αποτελέσματα!
      </p>
      <div class="dgpf-benefits">
        <div class="dgpf-benefit">
          <div class="dgpf-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4.5 13H11l-1 9L19.5 11H13l0-9Z"/></svg></div>
          <div>
            <h3 class="dgpf-benefit-title">Στρατηγική με στόχο τα αποτελέσματα</h3>
            <p class="dgpf-benefit-text">Εστιάζουμε σε μετρήσιμα αποτελέσματα που υποστηρίζουν την ανάπτυξη της επιχείρησής σας</p>
          </div>
        </div>
        <div class="dgpf-benefit">
          <div class="dgpf-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/><path d="m8 11 2.5 2.5L16 8"/></svg></div>
          <div>
            <h3 class="dgpf-benefit-title">Ξεκινήστε με μια απλή συζήτηση</h3>
            <p class="dgpf-benefit-text">Μοιραστείτε την ιδέα σας χωρίς πίεση ή δέσμευση. Θα ακούσουμε τις ανάγκες σας και θα σας καθοδηγήσουμε με ειλικρίνεια</p>
          </div>
        </div>
        <div class="dgpf-benefit">
          <div class="dgpf-benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-5"/></svg></div>
          <div>
            <h3 class="dgpf-benefit-title">Αξιόπιστη συνεργασία</h3>
            <p class="dgpf-benefit-text">Διαφάνεια, συνέπεια και υποστήριξη σε κάθε στάδιο της συνεργασίας μας</p>
          </div>
        </div>
      </div>
    </div>
${dgpfCard(p)}
  </div>
</section>`;
}
/* the request card of the live website form (fields, service tag, Turnstile, submit); dgpf.js sends it */
function dgpfCard(p) {
  const sub = (s) => `<span class="dgpf-submit-label">${s}</span>
                <span class="dgpf-submit-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 5 7 7-7 7"/></svg>
                </span>`;
  return `    <div class="dgpf-form-wrap">
      <div class="dgpf-card">
        <div class="dgpf-card-topbar" aria-hidden="true">
          <div class="dgpf-card-dots"><span></span><span></span><span></span></div>
          <div class="dgpf-card-meta">PROJECT_REQUEST.DG</div>
        </div>
        <div class="dgpf-card-header">
          <div class="dgpf-card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7Z"/></svg></div>
          <div>
            <h3 class="dgpf-card-title">Ξεκινήστε το project σας</h3>
            <p class="dgpf-card-subtitle">Συμπληρώστε τη φόρμα και θα επικοινωνήσουμε μαζί σας εντός <strong>24 ωρών</strong></p>
          </div>
        </div>
        <p class="dgpf-service-tag"><span>Υπηρεσία</span><strong>${esc(p.menuEl)}</strong></p>
        <form class="dgpf-form" action="https://digiglowmedia.gr/wp-admin/admin-ajax.php" method="post">
          <input type="hidden" name="action" value="digiglow_send_website_form">
          <div class="dgpf-honeypot" aria-hidden="true">
            <label for="dgpf-company-website">Website</label>
            <input id="dgpf-company-website" type="text" name="company-website" tabindex="-1" autocomplete="off">
          </div>
          <div class="dgpf-row">
            <div class="dgpf-field">
              <label for="dgpf-first-name">Όνομα *</label>
              <input id="dgpf-first-name" type="text" name="first-name" placeholder="Το όνομά σας" autocomplete="given-name" required>
            </div>
            <div class="dgpf-field">
              <label for="dgpf-last-name">Επώνυμο *</label>
              <input id="dgpf-last-name" type="text" name="last-name" placeholder="Το επώνυμό σας" autocomplete="family-name" required>
            </div>
          </div>
          <div class="dgpf-row">
            <div class="dgpf-field">
              <label for="dgpf-email">Email *</label>
              <input id="dgpf-email" type="email" name="email" placeholder="Το email σας" autocomplete="email" required>
            </div>
            <div class="dgpf-field">
              <label for="dgpf-phone">Τηλέφωνο *</label>
              <input id="dgpf-phone" type="tel" name="phone" placeholder="Το τηλέφωνό σας" autocomplete="tel" required>
            </div>
          </div>
          <input type="hidden" name="project-option" value="${esc(p.key)}">
          <div class="dgpf-field">
            <label for="dgpf-message">Πείτε μας λίγα λόγια για το project σας</label>
            <textarea id="dgpf-message" name="message" placeholder="Στόχοι, βασικές λειτουργίες, χρονοδιάγραμμα ή οτιδήποτε άλλο θεωρείτε σημαντικό..."></textarea>
          </div>
          <label class="dgpf-consent">
            <input type="checkbox" name="consent" required>
            <span class="dgpf-consent-box" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.2 8.3 6.4 11.2 12.9 4.9"/></svg></span>
            <span class="dgpf-consent-text"><strong>Συμφωνώ</strong> με την επεξεργασία των στοιχείων μου αποκλειστικά για την επικοινωνία σχετικά με το αίτημά μου</span>
          </label>
          <div class="dgpf-turnstile"><div class="cf-turnstile" data-sitekey="0x4AAAAAAGIV7RhDz7PIrVkt" data-theme="auto"></div></div>
          <div class="dgpf-submit-row">
            <div class="dgpf-submit-shell">
              <div class="dgpf-submit-light" aria-hidden="true"></div>
              <div class="dgpf-submit-gradient" aria-hidden="true">${[['0s', '100s'], ['0.15s', '63.8s'], ['0.53s', '105.8s'], ['0.45s', '71.4s'], ['1.65s', '76.8s'], ['1.6s', '116.8s'], ['1.6s', '80.8s']].map(([d, u]) => `<div class="dgpf-submit-gradient-layer" style="animation-delay: ${d}; animation-duration: ${u}"></div>`).join('')}</div>
              <button class="dgpf-submit" type="submit">
                ${sub('Ας ξεκινήσουμε το project σας')}
              </button>
              <span class="dgpf-submit-overlay" aria-hidden="true">
                ${sub('Ας ξεκινήσουμε το project σας')}
              </span>
            </div>
            <p class="dgpf-form-status" role="status" aria-live="polite"></p>
          </div>
        </form>
        <div class="dgpf-privacy">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="11" x="5" y="11" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
          <span>Τα στοιχεία σας παραμένουν ασφαλή και εμπιστευτικά · <a href="/privacy-policy/">Πολιτική απορρήτου</a></span>
        </div>
      </div>
    </div>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`;
}
const SV_CSS = `
/* cards placed per category (2, 3 or 4), the road is computed by services-web.js */
@media (min-width: 1034px) { .dgs-sv .dgw-services__card { top: var(--sv-top) !important; } .dgs-sv--n4 .dgw-services__canvas { height: 165svh !important; } .dgs-sv--n2 .dgw-services__canvas { height: 110svh !important; } }
@media (min-width: 1034px) { .dgs-sv--n4 { height: 330svh !important; min-height: 2300px !important; } .dgs-sv--n2 { height: 230svh !important; min-height: 1600px !important; } }
.dgs-sv .dgw-services__copy h3 a { color: inherit; text-decoration: none; }
.dgs-sv .dgw-services__copy h3 a:hover { text-decoration: underline; text-underline-offset: 4px; }
/* service 3D icon in the same glass circle as the web-dev performance icon */
.dgs-sv .dgs-sv__icon { width: clamp(96px, 8vw, 116px); }
.dgs-sv__glass { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 50%; border: 1px solid rgba(239, 59, 159, .22); background: radial-gradient(circle at 35% 24%, rgba(255, 255, 255, .96), rgba(255, 244, 250, .72) 42%, rgba(245, 184, 220, .32) 72%, rgba(239, 59, 159, .15)); box-shadow: 0 16px 38px rgba(190, 24, 120, .2), 0 0 28px rgba(239, 59, 159, .13), inset 0 1px 0 rgba(255, 255, 255, .92); }
.dgs-sv__glass > picture { display: contents; }
/* Blender render with its own contact shadow: bigger than before and lifted so the top breaks out of the ball */
.dgs-sv__glass img { position: relative; top: -18%; width: 108%; height: 108%; max-width: none; object-fit: contain; }
.dgs-sv__glass > svg { width: 46%; height: 46%; fill: none; stroke: #d52b8b; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.dgs-sv__orbit { position: absolute; inset: -9px; border-radius: 50%; border: 1.5px dashed rgba(239, 59, 159, .3); animation: dgsIconSpin 18s linear infinite; }
.dgs-sv__orbit::after { content: ""; position: absolute; top: -4px; left: 50%; width: 8px; height: 8px; margin-left: -4px; border-radius: 50%; background: #ef3b9f; box-shadow: 0 0 10px #ef3b9f; }
@media (max-width: 1033px) { .dgs-sv .dgs-sv__icon { width: 84px; height: 84px; } }
@media (prefers-reduced-motion: reduce) { .dgs-sv__orbit { animation: none; } }
`;const CASE_CSS = '\n.dg-case__rs-highlight .dg-case__cta-row { display: flex; flex-wrap: wrap; gap: 12px; width: auto; max-width: 100%; margin: 18px 0 0; padding: 0; }\n.dg-case__rs-highlight .dg-case__cta-row .dgw-avenue__live-button { margin: 0; }\n/* second section background = the Avenue section of web-development.html (night gradient, pink glows, edge shade, ring reflection, drifting spheres) */\n.dgs-case { background: #07070d !important; }\n.dgs-case[data-dg-case][data-dg-case-version=\"4\"] .dg-case__pin { background: radial-gradient(720px circle at 50% 50%, rgba(239, 59, 159, .115), rgba(201, 0, 124, .055) 39%, transparent 69%), radial-gradient(circle at 82% 12%, rgba(239, 59, 159, .17), transparent 31%), radial-gradient(circle at 12% 82%, rgba(201, 0, 124, .12), transparent 38%), radial-gradient(circle at 66% 88%, rgba(143, 195, 212, .075), transparent 30%), linear-gradient(135deg, #07070d, #0b0710 47%, #130815 74%, #180917) !important; }\n.dgs-case[data-dg-case][data-dg-case-version=\"4\"] .dg-case__pin::after { background: linear-gradient(90deg, rgba(4, 3, 7, .66), transparent 27%, transparent 73%, rgba(13, 4, 12, .58)), linear-gradient(rgba(5, 3, 8, .24), transparent 22%, transparent 77%, rgba(5, 3, 8, .58)) !important; opacity: 1 !important; }\n.dgs-case[data-dg-case] .dg-case__pin::before, .dgs-case .dg-case__crystals, .dgs-case .dg-case__ambient-cube { display: none !important; }\n.dgs-case .dgs-story__spheres { z-index: 2; }\n/* the big ball on the dark section: stronger colour and a pink glow */\n.dgs-case .dgs-story__sphere--one { opacity: .72; filter: saturate(1.45) contrast(1.12) brightness(1.08) drop-shadow(0 0 70px rgba(239, 59, 159, .38)); }\n@media (max-width: 1033px) { .dgs-case .dgs-story__sphere--one { opacity: .4; } }\n.dgs-case__reflection { position: absolute; z-index: 2; left: 50%; top: 50%; width: min(72vw, 1220px); height: min(76vh, 760px); pointer-events: none; opacity: .1; transform: translate(-50%, -50%) rotate(-6deg); background: repeating-radial-gradient(transparent 0, transparent 36px, rgba(239, 59, 159, .07) 38px, rgba(239, 59, 159, .07) 39px, transparent 41px, transparent 70px); -webkit-mask-image: radial-gradient(#000 0, #000 34%, rgba(0, 0, 0, .45) 61%, transparent 84%); mask-image: radial-gradient(#000 0, #000 34%, rgba(0, 0, 0, .45) 61%, transparent 84%); }\n@media (max-width: 1033px) { .dgs-case__reflection { display: none; } }\n.dgs-case__mark { font-family: Manrope, sans-serif; font-size: clamp(15px, 1.1vw, 19px); font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #fff; }\n.dg-case__screen-card > img, .dg-case__rs-screen > img, .dg-case__rs-mini-browser > img { width: 100%; height: 100%; object-fit: cover; }\n.dgs-case__fit img, .dgs-case__fit video { object-fit: contain !important; }\n.dg-case__screen-card > video, .dg-case__rs-screen > video, .dg-case__rs-mini-browser > video { display: block; width: 100%; height: 100%; object-fit: cover; }\n';
/* the service styles/scripts go into assets/services/bundle/svc-<hash>.css|js instead of every page: pages with the same sections
   share one file, the browser caches it across pages, and a change gives a new name so nobody keeps an old copy */
const BUNDLE = path.join(W, 'assets/services/bundle'), bundles = new Set();
const bundle = (ext, text) => {
  if (ext === 'css') text = text.replace(/url\((['"]?)assets\//g, 'url($1../../../assets/'); /* paths in the css now start from assets/services/bundle/ */
  const name = 'svc-' + require('crypto').createHash('sha1').update(text).digest('hex').slice(0, 10) + '.' + ext;
  if (!bundles.has(name)) { fs.mkdirSync(BUNDLE, { recursive: true }); fs.writeFileSync(path.join(BUNDLE, name), text); bundles.add(name); }
  return 'assets/services/bundle/' + name;
};
function page(sh, p, body) {
  /* a url() inside a CSS variable is resolved from the stylesheet that uses it (now the bundle folder), so those paths start from the site root */
  body = body.replace(/(--[\w-]+:\s*url\(\s*['"]?)assets\//g, '$1/assets/');
  const css = read(path.join(SRC, 'services.css')), js = read(path.join(SRC, 'services.js'));
  return `<!doctype html>
<html lang="el">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.seoTitle)}</title>
<meta name="description" content="${esc(p.seoDesc)}">
<link rel="preload" href="assets/fonts/manrope-200-800-greek.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/manrope-200-800-latin.woff2" as="font" type="font/woff2" crossorigin>
<link href="assets/fonts/fonts.css" rel="stylesheet">
<style>html{scroll-behavior:smooth}body{margin:0;background:#fffafb}</style>
</head>
<body>
<!-- ===== Shared header (copied from index.html) ===== -->
${sh.headerCss}
${sh.header}
${sh.headerJs}

<!-- ===== Service page (styles and scripts in shared, cached files) ===== -->
<link rel="stylesheet" href="${bundle('css', `${css}${body.includes('data-dgw-web-hero') ? '\n/* ===== web-development.html hero (copied from pages-src/webdev/webdev.css at build time) ===== */\n' + webHeroCss() + HERO_PH_CSS + (body.includes('data-dgs-case') ? '\n/* ===== web-development.html SUGARTIA section (copied from webdev.css) ===== */\n' + webHeroCss(/dg-case|dgw-avenue__live-button|dgw-quote/) + CASE_CSS : '') + (body.includes('data-dgs-sv') ? '\n/* ===== web-development.html services section (copied from webdev.css) ===== */\n' + webHeroCss(/dgw-services|dgw-avenue__live-button/) + SV_CSS : '') + (body.includes('dgpf-form') ? '\n/* ===== project request form (copied from the live website, dgpf.css) ===== */\n' + read(path.join(SRC, 'dgpf.css')) : '') : ''}`)}">
${body}

<!-- ===== Shared footer (copied from index.html) ===== -->
${sh.footer}

<script src="${bundle('js', `${sh.svcJs}
${js}${body.includes('data-dgw-web-hero') ? '\n' + read(path.join(SRC, 'hero-web.js')) : ''}${body.includes('data-dgs-case') ? '\n' + read(path.join(SRC, 'case-web.js')) : ''}${body.includes('data-dgs-sv') ? '\n' + read(path.join(SRC, 'services-web.js')) : ''}${body.includes('dgpf-form') ? '\n' + read(path.join(SRC, 'dgpf.js')) : ''}`)}"></script>
${sh.top}
</body>
</html>
`;
}

syncMenu();
fs.copyFileSync(path.join(SRC, 'tools3d.js'), path.join(W, 'assets/services/tools3d.js'));
const sh = shell();
const ctx = { projects: projects() };
const out = {};
for (const c of categories) {
  out[c.file] = page(sh, c, render(c, 'category', ctx));
  for (const ch of c.children) if (!ch.page && !ch.noPage) out[ch.file] = page(sh, ch, render(ch, 'child', ctx));
}

for (const [f, html] of Object.entries(out)) {
  if (/[.!](?=<\/(p|h[1-3]|summary|li|small|span)>)/.test((html.match(/<main class="dgs"[\s\S]*?<\/main>/) || [''])[0])) console.log('note: ' + f + ' has a full stop at the end of a text');
  const words = ((html.match(/<main class="dgs"[\s\S]*?<\/main>/) || [''])[0]).replace(/<[^>]+>/g, '\n').split('\n').filter((l) => /[–—]|(?<!\d)-|-(?!\d)/.test(l));
  if (words.length) console.log('note: ' + f + ' has a dash in: ' + words.map((l) => l.trim()).join(' | '));
  const page = EXT.externalize(html);
  fs.writeFileSync(path.join(W, f), page);
  console.log(f, Math.round(page.length / 1024) + ' KB');
}
EXT.prune();
/* old bundle files that no page uses any more are build leftovers: remove them */
for (const f of fs.readdirSync(BUNDLE)) if (!bundles.has(f)) fs.unlinkSync(path.join(BUNDLE, f));
console.log('menu and page links updated in index.html, now rebuild the other pages so they get the new menu');
