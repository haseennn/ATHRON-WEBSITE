import { chromium } from 'playwright';
const BASE='http://localhost:4177/';
const browser = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader'] });
const context = await browser.newContext({ viewport:{width:1400,height:900} });
const page = await context.newPage();
const errs=[];
page.on('pageerror', e=>errs.push(String(e.message)));
page.on('console', m=>{ if(m.type()==='error') errs.push(m.text()); });
page.on('requestfailed', r=>errs.push('REQ:'+r.url()));

await page.goto(BASE, {waitUntil:'domcontentloaded'});
await page.locator('h1').first().waitFor();
await page.waitForTimeout(800);

// Desktop nav links
const nav = await page.evaluate(() => {
  const links = [...document.querySelectorAll('header nav[aria-label="Main navigation"] a, header nav[aria-label="Main navigation"] button')].map(a => ({text:a.textContent.trim(), href:a.getAttribute('href'), tag:a.tagName.toLowerCase(), current:a.getAttribute('aria-current')}));
  return {links, brand: document.querySelector('header a[aria-label*="ATHRON"]')?.textContent.trim().replace(/\s+/g,' ')};
});
console.log('NAV', JSON.stringify(nav));

// Vision click scrolls on home
await page.getByRole('button', {name:'Vision'}).click();
await page.waitForTimeout(900);
const visionState = await page.evaluate(() => {
  const el = document.getElementById('vision');
  const r = el?.getBoundingClientRect();
  return {y: Math.round(window.scrollY), top: r ? Math.round(r.top) : null, hash: location.hash, path: location.pathname};
});
console.log('VISION', JSON.stringify(visionState));

// Header hide/show on scroll
await page.mouse.wheel(0, 1200);
await page.waitForTimeout(300);
const hiddenAfterDown = await page.evaluate(() => {
  const h = document.querySelector('header');
  return {transform:getComputedStyle(h).transform, className:h.className.includes('-translate-y-full'), y:Math.round(window.scrollY)};
});
console.log('DOWN', JSON.stringify(hiddenAfterDown));
await page.mouse.wheel(0, -600);
await page.waitForTimeout(300);
const shownAfterUp = await page.evaluate(() => {
  const h = document.querySelector('header');
  return {className:h.className.includes('-translate-y-full'), y:Math.round(window.scrollY)};
});
console.log('UP', JSON.stringify(shownAfterUp));

// Nav to web page and active state
await page.getByRole('link', {name:'ATHRON Web'}).click();
await page.waitForLoadState('domcontentloaded');
await page.locator('h1').first().waitFor();
await page.waitForTimeout(300);
const webState = await page.evaluate(() => {
  const active = [...document.querySelectorAll('header nav[aria-label="Main navigation"] a')].map(a=>({text:a.textContent.trim(), current:a.getAttribute('aria-current'), href:a.getAttribute('href')}));
  return {url:location.href, h1:document.querySelector('h1')?.textContent.trim().slice(0,60), active};
});
console.log('WEB', JSON.stringify(webState));

// Vision from non-home page goes home then scrolls
await page.getByRole('button', {name:'Vision'}).click();
await page.waitForTimeout(1000);
const visionFromWeb = await page.evaluate(() => {
  const el = document.getElementById('vision');
  const r = el?.getBoundingClientRect();
  return {url:location.href, y:Math.round(window.scrollY), top:r?Math.round(r.top):null};
});
console.log('VISION_FROM_WEB', JSON.stringify(visionFromWeb));

console.log('ERRORS', JSON.stringify(errs.filter(e=>!e.includes('favicon')).slice(0,8)));
await browser.close();
