/**
 * Scroll to an in-page section without touching location.hash (HashRouter owns the hash).
 * Uses window.scrollTo rather than Element.scrollIntoView for reliable smooth scrolling
 * alongside ScrollTrigger parallax and sticky headers.
 */
export function scrollToElement(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = Number.parseInt(getComputedStyle(document.documentElement).scrollPaddingTop, 10) || 96;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - pad);
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
}
