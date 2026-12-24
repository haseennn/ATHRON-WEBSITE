/* ATHRON — behaviour shared by all three pages
   Slim auto-hiding navigation, single footer copy button, GSAP helper. */

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initNav() {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (!header || !nav) return;

  let lastY = window.scrollY;
  let ticking = false;

  function closeMenu() {
    if (!toggle || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    header.classList.remove('is-hidden');
  }

  function onScroll() {
    const y = window.scrollY;
    const menuOpen = nav.classList.contains('is-open');
    if (!menuOpen && Math.abs(y - lastY) > 6) {
      if (y > 90 && y > lastY) header.classList.add('is-hidden');
      else header.classList.remove('is-hidden');
      lastY = y;
    }
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  if (toggle) {
    toggle.addEventListener('click', () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (open) header.classList.remove('is-hidden');
    });
  }

  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) closeMenu();
  });
}

export function initCopyEmail() {
  const button = document.querySelector('[data-copy-email]');
  const status = document.querySelector('[data-copy-status]');
  const link = document.querySelector('.site-footer a[href^="mailto:"]');
  if (!button || !link) return;

  const email = link.getAttribute('href').replace(/^mailto:/, '');

  button.addEventListener('click', async () => {
    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch (_) { /* try the older method */ }
    }
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = email;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch (_) { /* ignore */ }
      field.remove();
    }
    if (status) status.textContent = copied ? 'Copied to clipboard' : 'Copy unavailable — please select the address';
  });
}

/* GSAP and ScrollTrigger are loaded from jsDelivr as classic scripts.
   If the CDN is unavailable the pages still render and work without animation. */
export function motion() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || prefersReducedMotion()) return null;
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}
