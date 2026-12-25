# ATHRON Intelligence System — Website V2

Public concept website for **ATHRON Intelligence System**, built around the statement **ONE INTELLIGENCE. MULTIPLE FORMS.**

It is a static, client-side React website with eight pages, no CMS, no backend and no administrative area. It is compatible with GitHub Pages at `https://haseennn.github.io/ATHRON-WEBSITE/`.

> ATHRON Intelligence System is an independent technology initiative, not a registered company. Product visuals, phone screens, EVO and the capability list describe the intended identity and direction of ATHRON; the interactive phone and robot demonstrations are self-contained frontend presentations with illustrative content.

---

## Pages and routes

Hash-based routing is used so refreshing or directly loading any page works on static hosting without server rewrite rules.

| Route | Page |
| --- | --- |
| `#/` | Home — Neural Core hero, idea, ecosystem, 10 capabilities, philosophy, product introductions, team, CTA |
| `#/about` | About — identity, purpose, philosophy, broader vision |
| `#/intelligence` | ATHRON Intelligence — central conceptual view, pillars, capability list |
| `#/web` | ATHRON Web — interactive 6-state smartphone presentation and application relationship |
| `#/evo` | ATHRON EVO — front-facing conceptual robot, 4 interaction focuses, relationship to central ATHRON, environments |
| `#/team` | Team — four confirmed members with abstract initials-based profiles |
| `#/join` | Join ATHRON — validated joining application form |
| `#/contact` | Contact — official email, Instagram, joining CTA and enquiry form |

---

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev        # local development server
npm run typecheck  # TypeScript check only
npm run build      # tsc -b && vite build -> dist/
npm run preview    # preview the production build locally
```

Base path defaults to `./` (relative), which works for local static hosting and GitHub Pages project sites. To force an explicit base:

```bash
VITE_BASE=/ATHRON-WEBSITE/ npm run build   # explicit project path
VITE_BASE=/ npx vite build                  # domain root
```

---

## Editing content

All public copy and structured data live in `src/data/`:

| File | Contents |
| --- | --- |
| `site.ts` | Name, tagline, description, canonical URL, official email, Instagram, legal note, form endpoint |
| `navigation.ts` | Nav labels, codes, paths and meta descriptions |
| `capabilities.ts` | The 10 intended capabilities and their filter domains |
| `team.ts` | Confirmed team names, roles and abstract profile marks |
| `products.ts` | Product descriptions, six phone screen states, demo conversation/tasks/memory, EVO highlights and environments |
| `join.ts` | 14 areas of interest and 4 preferred teams |
| `contact.ts` | Contact form enquiry types |

Brand assets live in `public/brand/` (`athron-symbol.svg`, `favicon.svg`, `athron-wordmark.svg`, `og-image.svg`, `og-image.png`). To regenerate the PNG social preview from its SVG after editing:

```bash
node scripts/generate-og.mjs
```

Shared styles and design tokens (palette, typography, buttons, fields, panels, reduced-motion rules) are in `src/styles/index.css` and `tailwind.config.js`.

---

## Forms

Both forms are client-side only and submit to FormSubmit's AJAX endpoint for `athron.ais@gmail.com` (`src/lib/formDelivery.ts`).

**One-time activation required:** the first time a form is submitted through FormSubmit, the recipient (`athron.ais@gmail.com`) receives an activation email from FormSubmit. Delivery only works after that activation is confirmed. No live delivery is claimed until this step is completed by the ATHRON team.

If the form service is unreachable or not yet activated, both forms show a clear error message and a **prefilled `mailto:` fallback** containing the entered details, so visitors can always send their message directly to `athron.ais@gmail.com`.

Validation covers required fields, email format, optional phone format, multi-select requirements and minimum message lengths. In-flight submission locking prevents duplicate submits. Success/error messages use `role="status"` / `role="alert"` with live regions.

---

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds `dist/` with Node 20 and deploys via the official GitHub Pages actions on pushes to `main` (or manual dispatch).

1. In repository **Settings → Pages → Build and deployment**, choose **GitHub Actions** as the source.
2. Ensure the Pages deployment has write permission (configured in the workflow).
3. Push to `main` or run the workflow manually.

Static extras: `public/sitemap.xml`, `public/robots.txt`, canonical links, Open Graph and Twitter metadata in `index.html`, updated per route in `src/components/layout/Layout.tsx`.

---

## Performance, accessibility and privacy

- **Lazy loading:** every page is a React lazy chunk; the Three.js core (`src/three/core.js`, adapted from the archived V1 core) is dynamically imported only when near the viewport via `IntersectionObserver` + idle scheduling. GSAP ScrollTrigger is dynamically imported only on Home.
- **Graphics fallback:** a static holographic SVG core is always rendered beneath the WebGL canvas; reduced-motion users and WebGL-unavailable browsers keep the static visual. Three.js geometries, materials, passes and renderer are disposed on unmount; particle counts are 26,000 desktop / 6,000 mobile with bloom 0.26 and capped pixel ratio.
- **Motion:** Framer Motion page reveals and GSAP parallax respect `prefers-reduced-motion`; CSS animations are disabled under reduced motion.
- **Accessibility:** semantic landmarks and single `h1` per route, skip-to-content link, visible focus rings, keyboard-operable tabs and multi-selects, labelled fields with `aria-invalid` / `aria-describedby`, ARIA live feedback, Escape to close the mobile drawer, descriptive SVG labels.
- **Responsive:** tested at 1440, 820, 390 and 320 px with zero horizontal overflow.
- **Privacy:** no analytics, tracking cookies or local storage of form data. Form submissions are handled by a third-party form service; the Join page discloses this and advises against sharing sensitive personal data. No confidential, architectural, research or internal engineering information is published.

---

## Archive and verification

- `legacy-v1/` preserves the original V1 plain HTML/CSS/JS site for reference.
- `scripts/verify-site.mjs` checks all 8 routes across 4 viewports for headings, overflow, links, console errors, failed requests, interactive states and reduced motion.
- `scripts/verify-forms.mjs` checks form validation, duplicate-submit prevention, success and error fallback paths, enquiry-type query preselection and mobile Escape handling.

To run the checks locally (with `npm run preview` serving on port 4173):

```bash
npm run build
npm run preview -- --port 4173 --strictPort
node scripts/verify-site.mjs
node scripts/verify-forms.mjs
```
