# ATHRON website

The public concept website for **ATHRON**: one intelligence for a smarter campus, expressed in two places — **ATHRON in your pocket** (an app concept) and **EVO** (the central robot concept).

Everything is plain HTML, CSS and JavaScript. There is **no framework, no build step and no backend**. All local links are relative (`./...`), so the site works on GitHub Pages at the root or in a subfolder.

The site describes a vision using "will". Phone screens and the robot are labelled **Concept**, the phone demo is explicitly a **Scripted demo**, and no statistics, dates, partners, specifications, testimonials or live college data are invented.

---

## Pages and files

```
index.html          Vision: hero + core, vision statement, interactive campus, gateways, team
athron-web.html     ATHRON web: phone concept, six-feature story, scripted demo, link to EVO
evo.html            EVO: humanoid concept, five abilities, campus day, system diagram

css/base.css        Shared tokens, typography, 12-column grid, nav and single footer
css/core.css        Core frame and static CSS fallback when WebGL is unavailable
css/home.css        Vision page layout
css/web.css         Phone concept and story layout
css/evo.css         EVO humanoid, timeline and diagram layout

js/core.js          Three.js 0.170.0 holographic core (40,000 desktop / 8,000 phone particles)
js/shared.js        Auto-hiding nav, copy-email button, GSAP/ScrollTrigger helper
js/home.js          Hero, vision lines, interactive isometric campus, reveals
js/web.js           Phone screen states, pinned/stacked story, scripted demo
js/evo.js           Pointer-following head, pinned/stacked ability story, reveals
```

### Shared design rules

- Colours live in `:root` in `css/base.css`: `#050914`, `#0b1222`, `#eef0f6`, `#7f93b8`, `#ffab2e`, `#ffe2a3`.
- Space Grotesk for headings, Source Sans 3 for body (Google Fonts with system fallbacks).
- 12-column grid, 1200px content width, 120–160px between desktop scenes, 72px on phones.
- The slim translucent header hides on scroll down and returns on scroll up; below 720px it becomes an accessible toggle menu.
- **One footer shared by every page** is the only place with Instagram (`@athron.ais`, opens in a new tab with `rel="noopener noreferrer"`) and email (`athron.ais@gmail.com`, with a small copy button). The nav "Contact" link scrolls there.

### What the code does

- **`js/core.js`** draws the amber core only inside `.core-frame` — never as a fixed page background. It uses shader particles with flowing 3D noise, a swirling inner vortex, eight broken bands of instanced segments/ticks/glyph blocks, spiral streams, a white-gold heart, periodic pulse waves and restrained bloom. It assembles from dust on load and responds to pointer repulsion, drag spin and click/tap or keyboard shockwaves. Camera fit keeps all rings inside the frame; pixel ratio is capped at 1.5 on phones; rendering pauses off-screen or on a hidden tab.
- **`js/shared.js`** handles navigation, the copy-email button, and a `motion()` helper that returns GSAP + ScrollTrigger only when loaded and reduced motion is off. If either CDN fails, the pages remain fully readable and usable.
- **`js/home.js`** lights the vision lines on scroll and drives the original isometric SVG campus: choose one of five places (by button or keyboard-accessible SVG hotspot) to send a travelling pulse from EVO along the glowing path and show one "will" sentence.
- **`js/web.js`** clones six original HTML/CSS/SVG phone screens into a desktop pinned scroll story and into a mobile/reduced-motion stack where each feature sits under its own phone state. The scripted demo steps through listening → thinking → answering without live AI or college data.
- **`js/evo.js`** clones the original layered SVG humanoid into the pinned ability story, turns its head toward the pointer, and highlights See, Listen and speak, Think (with ATHRON), Move and Act.

### Accessibility and performance

- `prefers-reduced-motion: reduce` disables pinning, head tracking, looping animations and the scripted demo's timed phases; visuals stay still and readable.
- Without WebGL, `.core-frame` shows a CSS-only static core.
- Interactive SVG hotspots, story steps and buttons are keyboard accessible with visible focus outlines; status text uses `aria-live`.

---

## Run locally

ES modules need a local server (opening `index.html` via `file://` is blocked by browsers).

- **VS Code:** right-click `index.html` → **Open with Live Server**.
- **Node.js:** run `npx serve .` in this folder and open the printed `http://localhost:...` address.

---

## Deploy to GitHub Pages

1. Create a repository for this folder.
2. Upload all files shown above.
3. In **Settings → Pages**, choose **Deploy from a branch** → **main** → **/(root)**.
4. The site will be at `https://<your-username>.github.io/<repository-name>/`. No link changes are needed.

---

## Editing content

Text lives directly in the HTML files (team names and titles are in `index.html`; campus sentences are in `js/home.js`; scripted demo replies are in `js/web.js`). Colours and spacing live in `css/base.css`.

When editing, keep the honesty rules: describe abilities with "will", keep **Concept** labels on the phone and robot, and do not add fake statistics, dates, partners, specifications or testimonials. Instagram is `@athron.ais` and email is `athron.ais@gmail.com`, each appearing once in the shared footer.
