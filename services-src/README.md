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

## Change one page only

- `hide: ['steps', 'faq']` removes sections from that page
- `sections: ['includes', 'faq', 'cta']` sets the exact sections and order

Category sections: `services`, `benefits`, `steps`, `projects`, `faq`, `cta`.
Service sections: `includes`, `benefits`, `steps`, `projects`, `siblings`, `faq`, `cta`.

## Page layout (2026 redesign)

Hero, then a pinned scroll section with 2 or 3 steps (like the Sugartia section on web-development.html), then: on category pages the services route (pinned like "Χτίζουμε ψηφιακές βάσεις" on web-development.html: one card per service with its tags and offers, zig-zag, filling in along a glowing line), on service pages "Τι περιλαμβάνει" (a pinned dark panel with the number of items and the hero illustration on the left, every item as a row with a yellow check on the right), tools (one sliding row that pauses on hover and can be dragged or swiped; when it gets near the screen, `tools3d.js` loads Three.js from `assets/vendor/three/` and draws every logo as a real 3D block that keeps turning, leans towards the mouse and spins when dragged. On a slow graphics card, or with reduced motion on, the flat CSS tiles stay. A "360° προβολή" hint next to the title shows only while the 3D runs and fades after the visitor's first spin. The build copies `tools3d.js` to `assets/services/`), projects (draggable carousel), related services (service pages only), FAQ and the form. Every section between the hero and the form ends with a "Ζητήστε προσφορά" button.

The scroll steps are picked automatically:

- category page: its first 3 services (change with `storyChildren: ['dm-ads', 'dm-seo', 'dm-email']`), using each service's hero picture or `storyImage`
- service page with 2 or more matching projects: those projects (they are then left out of the carousel)
- any other service page: the 3 chapters in `story: [{ t, d }, ...]`, shown with `assets/services/story-analysis.svg`, the page's hero picture and `story-results.svg` (a chapter can set its own `image`)

The service cards on a category page each get their own colour (black pink, navy, magenta, purple, in that order) and an animated 3D icon picked in `SVC_3D` in `build-services.js`. The icons are from 3dicons.co (CC0, free for commercial use), saved as 240px WebP in `assets/services/icons/`; a service can set its own with `icon3d: 'rocket'`. A service with no 3D icon falls back to a line icon (`SVC_ICON`, or `icon: 'camera'`). The road between them is the light blue line from web-development.html. Every category shows its cards in one equal row on wide screens (2 per row on tablets, 1 on phones); the road and its ball only come back if a category gets `road: true`. The hero shows a placeholder too until the page gets `hero: { photo: 'assets/....webp' }`; `hero.image` (the illustration) is still used in the scroll steps and related service cards.

## Hero pictures

Each page's hero picture is set in `content.js` with `hero: { image: '...' }`. The pictures in `assets/services/` are SVG illustrations drawn by `hero-art.js`, with no client projects. To change one, edit its block in `hero-art.js` and run:

```
node services-src/hero-art.js
```

## Projects

The projects section takes 3 cards from `projects.html` whose filter tags include the page's `projectTag` (web, social, ads, reels, branding, events, support). Projects whose main tag (the first one in their `data-c`) matches come first, so a project shows first on the pages of its main service. Its button opens the Projects page with that filter already selected.

To choose the projects yourself, add `projects: ['Sugartia', 'Avenue', 'Mpatsiolas']` to a category or service (names as they appear on the cards).

Visible copy has no full stops or dashes. The build prints a note if a text ends with a full stop.
