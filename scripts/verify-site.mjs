import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:4173/ATHRON-WEBSITE/';
const ROUTES = ['/', '/about', '/intelligence', '/web', '/evo', '/team', '/join', '/contact'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small-mobile', width: 320, height: 700 },
];

mkdirSync('.verify', { recursive: true });

const issues = [];
const report = [];

for (const vp of VIEWPORTS) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  const consoleErrors = [];
  const failedRequests = [];
  const allRequests = [];
  page.on('request', (r) => allRequests.push(r.url()));
  page.on('response', (r) => {
    if (r.url().includes('/assets/')) allRequests.push(`RESP ${r.status()} ${r.url()}`);
  });
  page.on('requestfinished', (r) => {
    if (r.url().includes('/assets/')) allRequests.push(`DONE ${r.url()}`);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => consoleErrors.push(`PAGEERROR: ${err.message}`));
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} — ${req.failure()?.errorText}`));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  for (const route of ROUTES) {
    const resp = await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded' });
    if (vp.name === 'desktop' && route === '/') console.log('FIRST GOTO', page.url(), resp?.status(), (await page.content()).slice(0, 180));
    await page.locator('h1').first().waitFor({ timeout: 15000 }).catch(async (err) => {
      const rootInfo = await page.evaluate(() => ({
        rootLen: document.getElementById('root')?.innerHTML.length ?? -1,
        rootStart: document.getElementById('root')?.innerHTML.slice(0, 300),
        mainText: document.getElementById('main')?.textContent?.slice(0, 120),
        mainHTML: document.getElementById('main')?.innerHTML.slice(0, 400),
        hidden: document.hidden,
        visibility: document.visibilityState,
      }));
      console.log('WAITFAIL', vp.name, route, consoleErrors, failedRequests, rootInfo, allRequests.filter((u) => u.includes('/assets/')));
      throw err;
    });
    await page.waitForTimeout(vp.name === 'desktop' && route === '/' ? 1700 : 350);
    const metrics = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const footer = document.querySelector('footer');
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const headings = [...document.querySelectorAll('h1,h2,h3,h4')].map((h) => h.tagName);
      const links = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
      const deadControls = [...document.querySelectorAll('button')].filter((b) => !b.onclick && !b.getAttribute('type')).length;
      return {
        title: document.title,
        h1: h1?.textContent?.trim().slice(0, 90) || null,
        hasFooter: Boolean(footer),
        overflow,
        headingCount: headings.length,
        h1Count: headings.filter((h) => h === 'H1').length,
        links,
        deadControls,
      };
    });
    const badLinks = metrics.links.filter((h) => h && !h.startsWith('#/') && !h.startsWith('mailto:') && !h.startsWith('https://') && !h.startsWith('#') && !h.startsWith('/ATHRON-WEBSITE'));
    report.push({ viewport: vp.name, route, ...metrics, badLinks });
    if (metrics.h1Count !== 1) issues.push(`${vp.name} ${route}: expected 1 h1, got ${metrics.h1Count}`);
    if (metrics.overflow > 2) issues.push(`${vp.name} ${route}: horizontal overflow ${metrics.overflow}px`);
    if (!metrics.hasFooter) issues.push(`${vp.name} ${route}: missing footer`);
    if (badLinks.length) issues.push(`${vp.name} ${route}: suspicious links ${badLinks.join(', ')}`);
    try {
      if (vp.name === 'desktop') await page.screenshot({ path: `.verify/${route === '/' ? 'home' : route.slice(1)}-desktop.png`, fullPage: false, timeout: 60000 });
      if (vp.name === 'mobile') await page.screenshot({ path: `.verify/${route === '/' ? 'home' : route.slice(1)}-mobile.png`, fullPage: false, timeout: 60000 });
    } catch (err) {
      console.warn(`SCREENSHOT WARN ${vp.name} ${route}: ${err.message.split('\n')[0]}`);
    }
  }

  if (consoleErrors.length) issues.push(`${vp.name}: console errors:\n  ${consoleErrors.join('\n  ')}`);
  if (failedRequests.length) issues.push(`${vp.name}: failed requests:\n  ${failedRequests.join('\n  ')}`);
  await context.close();
  await browser.close();
}

// Interaction checks on desktop
{
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}#/web`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.getByRole('tab', { name: /Voice/ }).first().click();
  const voiceVisible = await page.getByText('“ATHRON, organise my day.”').isVisible();
  if (!voiceVisible) issues.push('Web: voice tab did not update phone state');
  await page.getByRole('tab', { name: /Agentic tasks/ }).first().click();
  const tasksVisible = await page.getByText('Organising your day').isVisible();
  if (!tasksVisible) issues.push('Web: tasks tab did not update phone state');

  await page.goto(`${BASE}#/evo`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: /Voice interaction/ }).click();
  const voiceSignal = await page.getByText('SPEAK · LISTEN · RESPOND').isVisible();
  if (!voiceSignal) issues.push('EVO: focus tab did not update highlight');

  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Action', exact: true }).click();
  const actionCards = await page.locator('article.panel').count();
  if (actionCards < 2) issues.push('Home: capability filter did not render Action capabilities');

  await page.goto(`${BASE}#/join`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Submit application' }).click();
  const requiredErrors = await page.locator('[role="alert"]').count();
  if (requiredErrors < 4) issues.push(`Join: validation errors missing (${requiredErrors})`);
  const areaBtn = page.getByRole('button', { name: /Artificial Intelligence/ }).first();
  await areaBtn.click();
  await areaBtn.click();
  if ((await areaBtn.getAttribute('aria-pressed')) !== 'false') issues.push('Join: multi-select toggle failed');
  await areaBtn.click();
  if ((await areaBtn.getAttribute('aria-pressed')) !== 'true') issues.push('Join: multi-select select failed');

  await page.goto(`${BASE}#/contact`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Send message' }).click();
  const contactErrors = await page.locator('[role="alert"]').count();
  if (contactErrors < 2) issues.push(`Contact: validation errors missing (${contactErrors})`);

  await ctx.close();
  await browser.close();
}

// Mobile menu check
{
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  const menuVisible = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible();
  if (!menuVisible) issues.push('Mobile: menu did not open');
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: /Join ATHRON/ }).click();
  await page.waitForTimeout(400);
  if (!page.url().includes('#/join')) issues.push('Mobile: menu navigation failed');
  await ctx.close();
  await browser.close();
}

// Reduced motion check
{
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  for (const route of ROUTES) {
    await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('h1').first().waitFor({ timeout: 10000 }).catch(() => {});
    const h1 = await page.locator('h1').count();
    if (h1 !== 1) issues.push(`Reduced motion ${route}: h1 count ${h1}`);
  }
  if (errs.length) issues.push(`Reduced motion page errors: ${errs.join('; ')}`);
  await ctx.close();
  await browser.close();
}

console.log(JSON.stringify({ report: report.map(({ links, ...r }) => r), issues }, null, 2));
if (issues.length) process.exitCode = 1;
