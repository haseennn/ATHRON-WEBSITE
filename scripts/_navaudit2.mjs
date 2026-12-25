import { chromium } from 'playwright';
const BASE='http://localhost:4177/';
const browser = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader'] });
const context = await browser.newContext({ viewport:{width:1400,height:900} });
const page = await context.newPage();
await page.goto(BASE, {waitUntil:'domcontentloaded'});
await page.locator('h1').first().waitFor();
await page.waitForTimeout(800);

await page.getByRole('button', {name:'Vision'}).click();
await page.waitForTimeout(900);
await page.locator('body').click({position:{x:700,y:400}}); // blur header
await page.waitForTimeout(100);

await page.mouse.wheel(0, 1600);
await page.waitForTimeout(400);
const down = await page.evaluate(() => ({hidden: document.querySelector('header').className.includes('-translate-y-full'), y:Math.round(window.scrollY)}));
console.log('DOWN', JSON.stringify(down));

await page.mouse.wheel(0, -500);
await page.waitForTimeout(400);
const up = await page.evaluate(() => ({hidden: document.querySelector('header').className.includes('-translate-y-full'), y:Math.round(window.scrollY)}));
console.log('UP', JSON.stringify(up));

// Web page active state
await page.goto(`${BASE}#/web`, {waitUntil:'domcontentloaded'});
await page.locator('h1').first().waitFor();
await page.waitForTimeout(400);
const web = await page.evaluate(() => ({
  url: location.hash,
  active: [...document.querySelectorAll('header nav[aria-label="Main navigation"] a, header nav[aria-label="Main navigation"] button')].map(a=>({text:a.textContent.trim(), current:a.getAttribute('aria-current')}))
}));
console.log('WEB', JSON.stringify(web));

// Vision from web
await page.getByRole('navigation', {name:'Main navigation'}).getByRole('button', {name:'Vision'}).click();
await page.waitForTimeout(1000);
const v = await page.evaluate(()=>{ const r=document.getElementById('vision')?.getBoundingClientRect(); return {hash:location.hash, y:Math.round(window.scrollY), top:r?Math.round(r.top):null}; });
console.log('VISION_FROM_WEB', JSON.stringify(v));

await browser.close();
