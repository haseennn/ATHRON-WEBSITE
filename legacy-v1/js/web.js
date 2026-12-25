/* ATHRON — ATHRON web page behaviour
   Pinned six-feature story on desktop, stacked per-feature phones on small
   screens, and a clearly labelled scripted demo. */

import { initNav, initCopyEmail, motion, prefersReducedMotion } from './shared.js';

initNav();
initCopyEmail();
const m = motion();

const sourceHost = document.querySelector('[data-screen-host]');
const storyScreens = document.querySelector('[data-story-screens]');
const storyStack = document.querySelector('[data-story-stack]');
const steps = Array.from(document.querySelectorAll('.story-step'));

const sourceStates = sourceHost ? Array.from(sourceHost.querySelectorAll('.screen-state')) : [];
const sourceStatus = sourceHost ? sourceHost.previousElementSibling : null;

/* Clone the six screens into the story phone and into the stacked phones. */
if (sourceStates.length && storyScreens) {
  sourceStates.forEach((state) => {
    const clone = state.cloneNode(true);
    clone.classList.remove('is-active');
    storyScreens.appendChild(clone);
  });
}

if (sourceStates.length && storyStack && steps.length) {
  sourceStates.forEach((state, i) => {
    const item = document.createElement('div');
    item.className = 'stack-item';

    const phone = document.createElement('div');
    phone.className = 'phone-device';
    const bezel = document.createElement('div');
    bezel.className = 'phone-bezel';
    const screen = document.createElement('div');
    screen.className = 'phone-screen';
    if (sourceStatus) screen.appendChild(sourceStatus.cloneNode(true));
    const content = document.createElement('div');
    content.className = 'phone-screen__content';
    const active = state.cloneNode(true);
    active.classList.add('is-active');
    content.appendChild(active);
    screen.appendChild(content);
    bezel.appendChild(screen);
    phone.appendChild(bezel);

    const text = steps[i].cloneNode(true);
    text.classList.add('is-active');
    item.append(phone, text);
    storyStack.appendChild(item);
  });
}

/* ---- Story state ---- */
let currentScreen = 0;
function setScreen(index) {
  currentScreen = index;
  if (storyScreens) {
    Array.from(storyScreens.children).forEach((el, i) => el.classList.toggle('is-active', i === index));
  }
  steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
}
setScreen(0);

if (m) {
  m.gsap.from('.hero__text > *', {
    y: 22, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power2.out',
  });
  m.gsap.from('.hero__phone', { y: 24, opacity: 0, duration: 0.9, ease: 'power2.out' });

  const mm = m.gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const pin = m.ScrollTrigger.create({
      trigger: '.story__device',
      start: 'top top+=96',
      endTrigger: '.story__steps',
      end: 'bottom bottom-=96',
      pin: '.story__device-inner',
      pinSpacing: false,
      anticipatePin: 1,
    });

    steps.forEach((step, i) => {
      m.ScrollTrigger.create({
        trigger: step,
        start: 'top 58%',
        onEnter: () => setScreen(i),
        onEnterBack: () => setScreen(i),
      });
      m.gsap.from(step, {
        y: 22, opacity: 0, duration: 0.75, ease: 'power2.out',
        scrollTrigger: { trigger: step, start: 'top 90%' },
      });
    });

    return () => pin.kill();
  });

  m.gsap.from('.demo__questions, .demo__device, .connection__art, .connection__title', {
    y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out',
    scrollTrigger: { trigger: '.scene--demo', start: 'top 80%' },
  });
}

/* ---- Scripted demo: listening → thinking → answering ---- */
const SCRIPTED = [
  {
    q: 'Where is the library?',
    a: 'Demo reply: ATHRON will guide students to the library when connected to campus information.',
  },
  {
    q: "What's happening on campus?",
    a: 'Demo reply: ATHRON will share campus updates once connected to the college app.',
  },
  {
    q: 'How do I reach the help desk?',
    a: 'Demo reply: ATHRON will point the way to the help desk and show each step as it works.',
  },
  {
    q: 'Remind me about events.',
    a: 'Demo reply: ATHRON will keep event reminders in a student\'s own profile.',
  },
];

const demoButtons = Array.from(document.querySelectorAll('.demo-q'));
const demoScreen = document.querySelector('[data-demo-screen]');
const demoState = document.querySelector('[data-demo-state]');
const demoQuestion = document.querySelector('[data-demo-question]');
const demoAnswer = document.querySelector('[data-demo-answer]');
const demoLive = document.querySelector('[data-demo-live]');
let timers = [];

function clearTimers() {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
}

function playScripted(index) {
  const item = SCRIPTED[index];
  if (!item || !demoScreen) return;
  clearTimers();

  demoButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  demoQuestion.textContent = item.q;
  demoAnswer.textContent = '';
  demoScreen.dataset.phase = 'listening';
  demoState.textContent = 'Listening…';
  if (demoLive) demoLive.textContent = 'Listening — scripted demo';

  if (prefersReducedMotion()) {
    demoScreen.dataset.phase = 'answering';
    demoState.textContent = 'ATHRON replies';
    demoAnswer.textContent = item.a;
    if (demoLive) demoLive.textContent = 'Answering — scripted demo, no live AI or college data';
    return;
  }

  timers.push(setTimeout(() => {
    demoScreen.dataset.phase = 'thinking';
    demoState.textContent = 'Thinking…';
    if (demoLive) demoLive.textContent = 'Thinking — scripted demo';
  }, 900));

  timers.push(setTimeout(() => {
    demoScreen.dataset.phase = 'answering';
    demoState.textContent = 'ATHRON replies';
    demoAnswer.textContent = item.a;
    if (demoLive) demoLive.textContent = 'Answering — scripted demo, no live AI or college data';
  }, 1750));
}

demoButtons.forEach((button) => {
  button.addEventListener('click', () => playScripted(Number(button.dataset.q)));
});

void currentScreen;
