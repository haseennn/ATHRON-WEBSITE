import { chromium } from 'playwright';

const BASE = 'http://localhost:4173/ATHRON-WEBSITE/';
const launch = () => chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const issues = [];

// 1. In-page jump buttons must scroll without breaking the hash route
{
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));

  const jumps = [
    ['/', 'Discover the ecosystem', 'ecosystem'],
    ['/web', 'Explore the interface', 'experience'],
    ['/evo', 'Explore EVO', 'evo-experience'],
    ['/join', 'Start your application', 'application'],
  ];
  for (const [route, label, targetId] of jumps) {
    await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('h1').waitFor();
    await page.waitForTimeout(1400);
    await page.getByRole('button', { name: label }).click();
    await page.waitForTimeout(1100);
    const state = await page.evaluate((id) => ({
      hash: location.hash,
      scrollY: Math.round(window.scrollY),
      targetTop: Math.round(document.getElementById(id)?.getBoundingClientRect().top ?? -9999),
    }), targetId);
    console.log('JUMP', route, label, JSON.stringify(state));
    if (state.hash !== `#${route}`) issues.push(`${route}: jump button changed hash to ${state.hash}`);
    if (state.scrollY < 200 || state.targetTop < 0 || state.targetTop > 160) {
      issues.push(`${route}: jump button did not scroll cleanly to #${targetId}`);
    }
  }
  if (errors.length) issues.push('console errors: ' + errors.join('; '));
  await browser.close();
}

// 2. Skip link in fresh context
{
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.locator('h1').waitFor();
  await page.waitForTimeout(1600);
  await page.keyboard.press('Tab');
  const focused = await page.evaluate(() => ({ text: document.activeElement?.textContent?.trim(), href: document.activeElement?.getAttribute('href') }));
  console.log('FIRST TAB FOCUS', JSON.stringify(focused));
  if (focused.text !== 'Skip to content') issues.push(`Skip link not first tab stop: ${focused.text}`);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => ({ hash: location.hash, activeId: document.activeElement?.id }));
  console.log('AFTER SKIP LINK', JSON.stringify(after));
  if (after.hash !== '#/' || after.activeId !== 'main') issues.push('Skip link did not focus main without breaking route');
  await browser.close();
}

// 3. Reveal visibility after realistic scroll through every route
{
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const route of ['/', '/about', '/intelligence', '/web', '/evo', '/team', '/join', '/contact']) {
    await page.goto(`${BASE}#${route}`, { waitUntil: 'domcontentloaded' });
    await page.locator('h1').waitFor();
    await page.evaluate(async () => {
      const step = Math.round(window.innerHeight * 0.6);
      for (let y = 0; y <= document.body.scrollHeight; y += step) {
        window.scrollTo({ top: y, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 160));
      }
    });
    await page.waitForTimeout(900);
    const invisible = await page.evaluate(() =>
      [...document.querySelectorAll('#main div')]
        .filter((el) => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return Number(s.opacity) < 0.05 && r.height > 30 && r.width > 30 && s.display !== 'none' && el.className === '';
        })
        .map((el) => ({ top: Math.round(el.getBoundingClientRect().top + window.scrollY), text: el.textContent?.trim().slice(0, 60) }))
    );
    if (invisible.length) {
      console.log('INVISIBLE REVEALS', route, JSON.stringify(invisible));
      issues.push(`${route}: ${invisible.length} Reveal block(s) stayed invisible after scroll`);
    }
  }
  await browser.close();
}

// 4. WebGL core state + interaction + reduced motion fallback
{
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.locator('[data-core-host]').waitFor();
  await page.waitForTimeout(2200);
  const state = await page.getAttribute('[data-core-host]', 'data-core-state');
  console.log('WEBGL CORE STATE', state);
  console.log('WEBGL CANVASES', await page.locator('[data-core-host] canvas').count());
  if (state !== 'webgl' && state !== 'static') issues.push('Core state invalid: ' + state);
  const box = await page.locator('[data-core-host]').boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40, { steps: 6 });
    await page.mouse.up();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  await browser.close();

  const browser2 = await launch();
  const ctx = await browser2.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const rpage = await ctx.newPage();
  await rpage.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await rpage.locator('[data-core-host]').waitFor();
  await rpage.waitForTimeout(500);
  const rstate = await rpage.getAttribute('[data-core-host]', 'data-core-state');
  console.log('REDUCED MOTION CORE STATE', rstate);
  if (rstate !== 'static') issues.push('Reduced motion core should be static, got ' + rstate);
  await browser2.close();
}

// 5. Loader must not linger / block clicks
{
  const browser = await launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.locator('h1').waitFor();
  await page.waitForTimeout(2200);
  const loaderCount = await page.locator('[aria-hidden="true"].fixed.inset-0.z-\\[90\\]').count();
  console.log('LOADER OVERLAYS AFTER 2.2s', loaderCount);
  if (loaderCount > 0) issues.push('Loader overlay still present after intro');
  await browser.close();
}

console.log('ISSUES', JSON.stringify(issues, null, 2));
if (issues.length) process.exitCode = 1;
