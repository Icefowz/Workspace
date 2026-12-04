# Handoff: DigiGlow Media website (static prototype)

Read this first, then ask the user what to do next. Do not start changes on your own.

## Where things are
- Project folder: `C:\Users\digig_k7nxz1x\Documents\Workspace`
- Local preview: Live Server at `http://127.0.0.1:5500/`
- The final site will be a custom WordPress theme (Hostinger Cloud, new.digiglowmedia.com, ACF Free, Rank Math Free). These HTML pages are the design source for it.
- Git: do NOT commit, push, branch or pull unless the user asks. Nothing from recent work is committed.

## How the site is built (Node.js builders, no framework)
`index.html` is the master: header, footer, header scripts and menu live there and are copied into every other page by the builders.

| Builder | Source | Output |
|---|---|---|
| `node services-src/build-services.js` | `services-src/content.js` (+ services.css, services.js, hero-web.js, case-web.js, services-web.js, dgpf.css/js) | `service-*.html` category and service pages; also syncs the header/footer menu maps in index.html |
| `node projects-src/build-projects.js` | `projects-src/content.js` + design `projects-src/project.html` | `projects/project-<slug>.html` (19 pages); links the "Δείτε το project" buttons in `pages-src/projects/body.html` |
| `node pages-src/build-pages.js` | `pages-src/<page>/` (body.html, css, js) | about, contact, web-development, projects, reels .html |
| `node blog-src/build-blog.js` | `blog-src/posts/*.html` | blog.html + blog-<slug>.html |

Build order after changes: services, projects, pages, blog. (services reads the card links from projects.html, so if card links change: projects, pages, services, pages, blog.)

## Rules the user cares about (follow strictly)
- Change ONLY what was asked. Never restyle, move or add things that were not requested. If unsure, ask.
- No "-" dashes in visible copy (even "e-shop"); numbers are the only exception. No full stop at the end of a text.
- Brand yellow = `#e8e06a`; pink `#ff0785`.
- No backup copies before edits. Delete files by sending them to the Recycle Bin (`Microsoft.VisualBasic.FileIO.FileSystem.DeleteFile(path,'OnlyErrorDialogs','SendToRecycleBin')`, one file at a time).
- Tell the user which technology each change uses.
- On the Projects page the Διαβαλκανικό card always stays last.
- Reels page keeps its animations on phones and tablets.
- The user's PC is slow: no heavy effects (no bloom).
- The footer is dark: the last section before it should be light.
- Confirm with the user before big rebuilds; the user prefers small, targeted fixes.

## Recent work (this session)
- Service pages: the scroll section after the hero has one step per child service; the cards section always shows 3 CEO focused "pillars" per category (`pillars` in services-src/content.js).
- New service children: "Εταιρικά Events" (Event Management) and "Φωτογραφική και Βιντεοληπτική Κάλυψη" (Film Production).
- Stronger ball (sphere) on the dark sections of category pages and web-development.html.
- Footer: "Terms of Use" link added next to Privacy Policy (`/terms-of-use/`, page not created yet in WordPress).
- Projects page: "Live project" buttons removed.
- Project pages: 19 pages in `projects/` from the Avenue design (`projects-src/project.html`). Each page has `<base href="../">` so root paths work; in page `#` links are rewritten to the page itself. The form section keeps the project's own title/text with the service pages request card (dgpf, admin-ajax + Turnstile) inside.
- A full rebuild of the project pages on the service page system was tried and REVERTED at the user's request. Do not redo it unless asked.
- The old `project-template` and `digiglow-noir-plugin` folders were deleted.

## Open points (only do them if the user asks)
- 3D robot SAMPLE, kept for later: `assets/robot/dg-robot.js` (Three.js from jsDelivr, built from shapes in code, modelled on the user's robot drawing) and the test page `robot-demo.html` (not linked anywhere). It follows the cursor, looks at the focused field, smiles and waves on the send button, looks worried on missing fields, celebrates on success (`mountRobot(el, { form })`, hooks into the dgpf form status). Not placed on any site form yet; do not delete the test page or place it until the user asks.
- The user said the project page design (from another agent) has "a lot of mistakes". They rejected a full rebuild; ask them which specific things to fix and fix them one by one.
- Project content in `projects-src/content.js` is drafted from the cards; domains in the browser mockups are guesses; samples reuse one image and show "Θέση δείγματος" notes.
- The 3 "Νέο project" placeholder cards have no page.
- Category pages print "full stop at the end of a text" notes in the build (pre existing, from the form intro text).
- Turnstile shows error 110200 on localhost; normal, it works on the live domain.
- About page: letter-paper.webp and envelope.webp are unlicensed placeholders, replace before launch.

## Checking work
- Use the browser preview at `http://127.0.0.1:5500/...`. If animations look stuck, the preview window may be hidden (no animation frames); jump GSAP timelines to the end to check layout.
- After a build, check for broken links, e.g. every `href="projects/project-*.html"` exists.
