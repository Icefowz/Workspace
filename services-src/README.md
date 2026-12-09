# Service pages

Every category page (like Web Development) and service page (like UX/UI Design) is generated from two templates and one content file.

## Files

- `content.js`: all categories and their services, with every text, picture, FAQ and step
- `services.css`: the design of every service page
- `services.js`: the scroll fade in
- `build-services.js`: builds the pages and keeps the header menu and footer links in sync

## Build

From the Workspace folder:

```
node services-src/build-services.js
```

It writes `service-<category>.html` for each category and `service-<category>-<service>.html` for each service, and it updates the Υπηρεσίες menu in `index.html`. After a build, rebuild the other pages (and the blog with `node blog-src/build-blog.js`) so they get the updated menu.

## Add a category

Copy the Web Development block in `content.js`, change `key` to the key the menu already uses for that category (`dm`, `events`, `pr`, `strategy`, `branding`), then fill in the texts. Only categories listed in `content.js` are generated, the rest of the menu stays as it is.

## Add a service

Add an entry to the category's `children`. Give it a `key`, `slug`, menu names, texts and lists (`includes`, `benefits`, `steps`, `faq`, `cta`).

A service that already has its own designed page uses `page: 'file.html'` instead, like Κατασκευή Ιστοσελίδων & E-shops which links to `web-development.html`.

## A category without service pages

`noPages: true` on a category (now Business & Marketing Strategy) builds no page for its services and removes them from the Υπηρεσίες menu and the footer maps (the menu shows only the category). Their content stays on the category page (scroll steps, cards), without "Δείτε την υπηρεσία" links. Remove the line to bring the pages back.

## Change one page only

- `hide: ['steps', 'faq']` removes sections from that page
- `sections: ['includes', 'faq', 'cta']` sets the exact sections and order

Category sections: `story`, `services`, `tools`, `projects`, `faq`, `cta`.
Service sections: `story`, `includes`, `projects`, `siblings`, `faq`, `cta`.
(The old `benefits` and `steps` sections, the old service hero, the old pinned story, the services road with `.dgs-route` cards, tabs and the timeline were removed on 2026-12-02; `benefits` is still used as the hero's floating note on category pages.)

## Page layout (2026 redesign)

Hero, then a pinned scroll section with 2 or 3 steps (like the Sugartia section on web-development.html), then: on category pages the services route (pinned like "Χτίζουμε ψηφιακές βάσεις" on web-development.html: one card per service with its tags and offers, zig-zag, filling in along a glowing line), on service pages "Τι περιλαμβάνει" (one dark board: the number of items and the quote button on top, every item with a yellow check in two columns, no picture), tools (category pages only, not on service pages; one sliding row that pauses on hover and can be dragged or swiped; when it gets near the screen, `tools3d.js` loads Three.js from `assets/vendor/three/` and draws every logo as a real 3D block that keeps turning, leans towards the mouse and spins when dragged. On a slow graphics card, or with reduced motion on, the flat CSS tiles stay. A "360° προβολή" hint next to the title shows only while the 3D runs and fades after the visitor's first spin. The build copies `tools3d.js` to `assets/services/`), projects (draggable carousel), related services (service pages only), FAQ and the form. Every section between the hero and the form ends with a "Ζητήστε προσφορά" button.

The scroll steps are picked automatically:

- category page: its first 3 services (change with `storyChildren: ['dm-ads', 'dm-seo', 'dm-email']`), using each service's hero picture or `storyImage`
- service page with 2 or more matching projects: those projects (they are then left out of the carousel)
- any other service page: the 3 chapters in `story: [{ t, d }, ...]`, shown with `assets/services/story-analysis.svg`, the page's hero picture and `story-results.svg` (a chapter can set its own `image`)

The service cards on a category page each get their own colour (black pink, navy, magenta, purple, in that order) and an animated 3D icon picked in `SVC_3D` in `build-services.js`. The icons are our own Blender Cycles renders (real geometry and materials, baked contact shadow), saved as 512px AVIF with a WebP fallback in `assets/services/icons/`; a service can set its own with `icon3d: 'rocket'`. A service with no 3D icon falls back to a line icon (`SVC_ICON`, or `icon: 'camera'`). The road between them is the light blue line from web-development.html. Every category shows its cards in one equal row on wide screens (2 per row on tablets, 1 on phones); the road and its ball only come back if a category gets `road: true`. The hero shows a placeholder too until the page gets `hero: { photo: 'assets/....webp' }`; `hero.image` (the illustration) is still used in the scroll steps and related service cards.

## Category hero

Category pages use the same hero as web-development.html: same markup and classes, its styles copied from `pages-src/webdev/webdev.css` at every build (so a change to that hero carries over), and `hero-web.js` for the scrambled title, the entrance and the mouse and scroll parallax. Title = `title` (dark) and `accent` (gradient), then `lead`, the three `hero.chips` as ticks, the big card caption = `heroCaption` (or the `cta` title), the floating note = the first three `benefits` titles. The video, photo and small card show placeholders. Service pages use the same hero with a breadcrumb above the title and only the centre card (no side cards, no note).

The second section of a category page is the SUGARTIA section of web-development.html (`dg-case` markup and styles copied from webdev.css, behaviour in `case-web.js`), filled with the category's 2 or 3 steps (its services, their pictures, texts and buttons). On desktop it pins, the screens flip in 3D, the titles scramble and the progress line fills. The hero and this section are ONE SCENE on desktop: `case-web.js` moves the hero into this section's pin as its top layer (the section gets one extra screen of height) and a single scrubbed GSAP timeline plays the hero text fading, the hero's light background (a separate `.dgs-scene-bg` layer) fading into the section's dark background, the real hero card and the real browser flying together and crossfading, and then the steps. Scrolling back plays the same frames in reverse, so there are no covers or copies that could jump. `hero-web.js` skips its own scroll parallax on these pages, and finishes its entrance on the first scroll. Tablets and phones keep the hero as its own block and get the stacked version. The Sugartia only extras (mascots, device shots, product and recipe cards) are left out.

The services section of a category page is the "Χτίζουμε ψηφιακές βάσεις" section of web-development.html (`dgw-services` markup and styles copied from webdev.css, behaviour in `services-web.js`): one card per service (2, 3 or 4) zig-zagging right and left, a glowing road drawn while the gradient ball rolls along it, each card filling with its colour (black pink, navy, magenta, navy) as the ball passes, light following the mouse (no fold transition: the previous section and this one scroll flat). The road is computed from where the cards are, so it works for any number of cards; each card shows its service's 3D icon (`SVC_3D`) in the glass circle. Tablets and phones get the stacked cards.

## Hero pictures

Each page's hero picture is set in `content.js` with `hero: { image: '...' }`. The pictures in `assets/services/` are SVG illustrations drawn by `hero-art.js`, with no client projects. To change one, edit its block in `hero-art.js` and run:

```
node services-src/hero-art.js
```

## Projects

The projects section takes 3 cards from `projects.html` whose filter tags include the page's `projectTag` (web, social, ads, reels, branding, events, support). Projects whose main tag (the first one in their `data-c`) matches come first, so a project shows first on the pages of its main service. Its button opens the Projects page with that filter already selected.

To choose the projects yourself, add `projects: ['Sugartia', 'Avenue', 'Mpatsiolas']` to a category or service (names as they appear on the cards).

Visible copy has no full stops or dashes. The build prints a note if a text ends with a full stop.

## Shared CSS and JS files

All four builders (services, pages, projects, blog) pass every page through `pages-src/externalize.js` before writing it. Each inline <style> or <script> over 1.5 KB (header, menu, footer, page code) is saved as `assets/shared/<hash>.css|js` and linked in the same spot, so scripts run in the same order. Pages with the same block share one file and the browser caches it. `url(assets/...)` in that CSS becomes `url(../../assets/...)`, and `url()` inside CSS variables in the HTML starts from the root (`/assets/`). After each build, files that no page links any more are removed. index.html, 404.html and thank-you.html are not built, so they keep their code inline. Upload `assets/shared/` (and `assets/services/bundle/`, `assets/fonts/`) together with the pages.
