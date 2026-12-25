/* ATHRON — vision page behaviour */

import { createCore } from './core.js';
import { initNav, initCopyEmail, motion, prefersReducedMotion } from './shared.js';

initNav();
initCopyEmail();

const frame = document.getElementById('core-frame');
if (frame) createCore(frame, { label: 'ATHRON holographic core — drag to spin, click for a pulse' });

const m = motion();

/* ---- Hero entrance ---- */
if (m) {
  m.gsap.from('.hero__text > *', {
    y: 22, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power2.out',
  });
  m.gsap.from('.hero__core', { opacity: 0, duration: 0.9, ease: 'power2.out' });
}

/* ---- Vision lines light up on scroll ---- */
const lines = Array.from(document.querySelectorAll('.vision-line'));
if (m) {
  lines.forEach((line) => {
    m.ScrollTrigger.create({
      trigger: line,
      start: 'top 82%',
      end: 'bottom 18%',
      onEnter: () => line.classList.add('is-lit'),
      onEnterBack: () => line.classList.add('is-lit'),
      onLeaveBack: () => line.classList.remove('is-lit'),
    });
  });
  m.gsap.from('.vision__support', {
    y: 20, opacity: 0, duration: 0.8, ease: 'power2.out',
    scrollTrigger: { trigger: '.vision__support', start: 'top 88%' },
  });
} else {
  lines.forEach((line) => line.classList.add('is-lit'));
}

/* ---- Interactive isometric campus ---- */
const PLACES = {
  students: 'EVO will greet students across campus and point them toward what they need.',
  classrooms: 'EVO will guide visitors to the right classroom and help them arrive on time.',
  library: 'EVO will answer questions about the library and help students find their way there.',
  helpdesk: 'EVO will bring people to the help desk when they need a hand.',
  app: "The same ATHRON intelligence will live in a student's phone, carrying a conversation from campus into their pocket.",
};

const buttons = Array.from(document.querySelectorAll('.place-btn'));
const hotspots = Array.from(document.querySelectorAll('.campus__hotspot'));
const sentence = document.querySelector('[data-campus-sentence]');
const travelers = document.querySelector('[data-travelers]');
let selectedPlace = null;

function runTraveler(place) {
  if (!travelers || prefersReducedMotion()) return;
  travelers.replaceChildren();
  const path = document.getElementById(`campus-path-${place}`);
  if (!path) return;

  const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  circle.setAttribute('r', '4.5');
  circle.setAttribute('class', 'campus__traveler');
  const motionNode = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion');
  motionNode.setAttribute('dur', '0.85s');
  motionNode.setAttribute('fill', 'freeze');
  motionNode.setAttribute('calcMode', 'spline');
  motionNode.setAttribute('keySplines', '0.22 1 0.36 1');
  motionNode.setAttribute('keyTimes', '0;1');
  const mpath = document.createElementNS('http://www.w3.org/2000/svg', 'mpath');
  mpath.setAttribute('href', `#campus-path-${place}`);
  motionNode.appendChild(mpath);
  circle.appendChild(motionNode);
  travelers.appendChild(circle);
  if (motionNode.beginElement) motionNode.beginElement();
}

function selectPlace(place) {
  if (!PLACES[place]) return;
  selectedPlace = place;

  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.place === place)));
  document.querySelectorAll('.campus__path, .campus__hotspot, .campus__building').forEach((el) => {
    el.classList.toggle('is-active', el.dataset.place === place || (el.classList.contains('campus__path') && el.id === `campus-path-${place}`));
  });
  if (sentence) {
    sentence.textContent = PLACES[place];
    sentence.classList.add('has-selection');
  }
  runTraveler(place);
}

buttons.forEach((button) => {
  button.addEventListener('click', () => selectPlace(button.dataset.place));
});

hotspots.forEach((spot) => {
  spot.addEventListener('click', () => selectPlace(spot.dataset.place));
  spot.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectPlace(spot.dataset.place);
    }
  });
});

if (m) {
  m.gsap.from('.campus__stage, .campus__panel', {
    y: 26, opacity: 0, duration: 0.85, stagger: 0.12, ease: 'power2.out',
    scrollTrigger: { trigger: '.campus__layout', start: 'top 82%' },
  });
}

/* ---- Gateway and team reveals ---- */
if (m) {
  m.gsap.from('.gateway', {
    y: 30, opacity: 0, duration: 0.85, stagger: 0.14, ease: 'power2.out',
    scrollTrigger: { trigger: '.gateways__grid', start: 'top 82%' },
  });
  m.gsap.from('.team__list li, .team__guide', {
    y: 18, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power2.out',
    scrollTrigger: { trigger: '.team__list', start: 'top 85%' },
  });
}

// Keep the initial state explicit for assistive tech without selecting a place.
void selectedPlace;
