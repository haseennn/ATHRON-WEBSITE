# ATHRON V2 — Development Report

## Scope delivered
Complete replacement of the V1 static concept site with an 8-page React + TypeScript + Vite + Tailwind CSS V3 website expressing **ONE INTELLIGENCE. MULTIPLE FORMS.** The original V1 site is preserved in `legacy-v1/` rather than deleted.

## Brand and visual system
- New original **Neural Core / Intelligence Orb** mark (central orb + interconnected neural nodes), wordmark, SVG favicon, 1200×630 social preview (SVG + PNG generated via `sharp`) and animated loading intro.
- Palette: `#08090D` / `#0D1018` / `#171B25` with gold `#D6A84B` / `#F0CF83` / `#9B7130`, blue `#167BFF` / `#83C7FF` / `#103B86`, red `#F04452` / `#8C1828`, and chalk/silver/muted neutrals. Space Grotesk, Inter and IBM Plex Mono.
- Reused and adapted the original V1 Three.js holographic core (new palette, 26,000 desktop / 6,000 mobile particles, bloom 0.26) and the original EVO external SVG concept.

## Pages and features
- **Home:** cinematic Neural Core hero, introduction, conceptual ecosystem diagram, filterable 10-capability grid, philosophy, Web + EVO introductions, team cards and final CTA.
- **About / Intelligence:** identity, purpose, philosophy, conceptual central-intelligence view, four interaction pillars and the ten intended capabilities.
- **ATHRON Web:** interactive 6-state smartphone presentation (conversation, voice, agentic tasks, memory, dashboard, intelligence core) with animated transitions and clear disclosure that it is a self-contained illustrative frontend demonstration.
- **ATHRON EVO:** front-facing friendly conceptual robot with 4 selectable interaction focuses (voice, perception, physical interaction, specialised intelligence), its relationship with central ATHRON, and environment concepts. External identity only — no internal engineering, wiring, fabrication or system design.
- **Team:** exact four confirmed members with abstract initials-based identity marks and no fabricated photographs.
- **Join ATHRON:** full validated application (all required and optional fields, 14 multi-select interests, 4 multi-select preferred teams), duplicate-submit lock, status feedback and prefilled email fallback.
- **Contact:** `athron.ais@gmail.com`, `@athron.ais` / Instagram link, enquiry form with subject preselection support and joining CTA.

All content is centralised in `src/data/*.ts` for straightforward editing; no CMS, admin panel, confidential details, research pages or invented legal/corporate claims.

## Hosting and delivery
- `HashRouter` with `base: '/ATHRON-WEBSITE/'` (overridable with `VITE_BASE`) guarantees working refresh on every route on GitHub Pages without server rewrites.
- Added `.github/workflows/deploy.yml`, `public/sitemap.xml`, `public/robots.txt`, per-route canonical/title/description, OG and Twitter meta.
- Forms post to FormSubmit AJAX for `athron.ais@gmail.com` with a prefilled `mailto:` fallback on failure. **FormSubmit's one-time recipient activation is still required** before live email delivery is confirmed; the README documents this explicitly.

## Verification
- `npm run build` succeeds cleanly (`tsc -b && vite build`), producing code-split lazy chunks; Three.js bundle (~120 kB gzip) loads only when the hero core is near the viewport.
- Automated Playwright checks (`scripts/verify-site.mjs`, `scripts/verify-forms.mjs`) pass with **zero issues**:
  - 8 routes × 4 viewports (1440, 820, 390, 320 px): one `h1` per page, footer present, zero horizontal overflow, no console/page errors, no failed requests, no suspicious/dead links.
  - Interactive states for capability filtering, phone screens, EVO focuses, mobile navigation and Escape key.
  - Reduced-motion mode across all routes.
  - Form validation, multi-select toggling, duplicate-submit prevention, success and failure fallback, enquiry-type query preselection.
- WebGL static fallback and full Three.js resource disposal are implemented; CSS and motion respect `prefers-reduced-motion`.

## Notes
No commits were pushed and no remote GitHub settings were changed. All work is present in the local working tree.
