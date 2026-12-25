/* ATHRON — EVO page behaviour
   Pointer-following head, pinned five-ability story, scroll reveals. */

import { initNav, initCopyEmail, motion, prefersReducedMotion } from './shared.js';

initNav();
initCopyEmail();
const m = motion();

const heroFigure = document.querySelector('.hero__figure .evo-figure');
const storyFigureHost = document.querySelector('[data-story-figure]');
let storyFigure = null;

/* Reuse the same humanoid illustration for the pinned story. */
if (heroFigure && storyFigureHost) {
  const clone = heroFigure.cloneNode(true);
  // Give the cloned SVG its own gradient IDs so the document stays valid.
  clone.innerHTML = clone.innerHTML
    .replace(/id="evo([A-Za-z]+)"/g, 'id="evoStory$1"')
    .replace(/url\(#evo([A-Za-z]+)\)/g, 'url(#evoStory$1)');
  clone.setAttribute('aria-hidden', 'true');
  clone.removeAttribute('data-evo-figure');
  clone.querySelector('svg')?.setAttribute('aria-hidden', 'true');
  storyFigureHost.appendChild(clone);
  storyFigure = clone;
}

/* ---- Head turns toward the pointer ---- */
const trackedFigures = [heroFigure, storyFigure].filter(Boolean);

if (!prefersReducedMotion()) {
  const movers = trackedFigures.map((figure) => figure.querySelector('[data-evo-head]')).filter(Boolean);

  let frame = 0;
  window.addEventListener('pointermove', (e) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const dx = Math.max(-1, Math.min(1, (e.clientX - vw / 2) / (vw / 2)));
      const dy = Math.max(-1, Math.min(1, (e.clientY - vh / 2) / (vh / 2)));
      const tx = dx * 9;
      const ty = dy * 6;
      const rot = dx * 5;
      movers.forEach((head) => {
        head.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
      });
    });
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    movers.forEach((head) => { head.style.transform = ''; });
  });
}

/* ---- Ability story ---- */
const steps = Array.from(document.querySelectorAll('.story__grid .story-step'));

function setFocus(key, index) {
  // The hero figure keeps its amber chest core lit; the pinned figure tracks the story.
  if (storyFigure) storyFigure.dataset.active = key;
  steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
}

if (steps.length) setFocus(steps[0].dataset.focus, 0);

if (m) {
  m.gsap.from('.hero__text > *', {
    y: 22, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power2.out',
  });
  m.gsap.from('.hero__figure', { y: 24, opacity: 0, duration: 0.9, ease: 'power2.out' });

  const mm = m.gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const pin = m.ScrollTrigger.create({
      trigger: '.story__figure',
      start: 'top top+=96',
      endTrigger: '.story__steps',
      end: 'bottom bottom-=96',
      pin: '.story__figure-inner',
      pinSpacing: false,
      anticipatePin: 1,
    });

    const story = m.ScrollTrigger.create({
      trigger: '.story__steps',
      start: 'top bottom',
      end: 'bottom top',
      onUpdate() {
        const mid = window.innerHeight / 2;
        let index = 0;
        let distance = Infinity;
        steps.forEach((step, i) => {
          const rect = step.getBoundingClientRect();
          const d = Math.abs((rect.top + rect.bottom) / 2 - mid);
          if (d < distance) { distance = d; index = i; }
        });
        setFocus(steps[index].dataset.focus, index);
      },
    });

    steps.forEach((step, i) => {
      step.tabIndex = 0;
      step.addEventListener('focus', () => setFocus(step.dataset.focus, i));
      m.gsap.from(step, {
        y: 22, opacity: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: step, start: 'top 90%' },
      });
    });

    return () => { pin.kill(); story.kill(); };
  });

  m.gsap.from('.day__item', {
    y: 24, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power2.out',
    scrollTrigger: { trigger: '.day__list', start: 'top 80%' },
  });

  m.gsap.from('.system__stage, .closing__inner', {
    y: 24, opacity: 0, duration: 0.85, stagger: 0.12, ease: 'power2.out',
    scrollTrigger: { trigger: '.scene--system', start: 'top 80%' },
  });
}
