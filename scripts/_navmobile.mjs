import { chromium } from 'playwright';
const BASE='http://localhost:4177/';
const browser = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader'] });
const context = await browser.newContext({ viewport:{width:390,height:844} });
const page = await context.newPage();
await page.goto(BASE, {waitUntil:'domcontentloaded'});
await page.locator('h1').first().waitFor();
await page.waitForTimeout(800);

const toggle = page.getByRole('button', {name:'Open navigation menu'});
await toggle.click();
await page.waitForTimeout(300);
const openState = await page.evaluate(()=>({
  expanded: document.querySelector('button[aria-controls="mobile-nav"]')?.getAttribute('aria-expanded'),
  hidden: document.getElementById('mobile-nav')?.getAttribute('aria-hidden'),
  bodyOverflow: document.body.style.overflow,
  active: document.activeElement?.textContent?.trim().slice(0,30),
}));
console.log('OPEN', JSON.stringify(openState));

// Escape closes
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
const afterEsc = await page.evaluate(()=>({
  expanded: document.querySelector('button[aria-controls="mobile-nav"]')?.getAttribute('aria-expanded'),
  bodyOverflow: document.body.style.overflow,
  activeLabel: document.activeElement?.getAttribute('aria-label'),
}));
console.log('ESC', JSON.stringify(afterEsc));

// Open and click a link
await toggle.click();
await page.waitForTimeout(200);
await page.getByRole('navigation', {name:'Mobile navigation'}).getByRole('link', {name:'Team', exact:true}).click();
await page.waitForTimeout(500);
const afterNav = await page.evaluate(()=>({url:location.hash, expanded: document.querySelector('button[aria-controls="mobile-nav"]')?.getAttribute('aria-expanded'), bodyOverflow: document.body.style.overflow, h1:document.querySelector('h1')?.textContent.trim().slice(0,50)}));
console.log('NAV_TEAM', JSON.stringify(afterNav));

// Vision from mobile menu on another page
await page.getByRole('button', {name:'Open navigation menu'}).click();
await page.waitForTimeout(200);
await page.getByRole('navigation', {name:'Mobile navigation'}).getByRole('button', {name:'Vision'}).click();
await page.waitForTimeout(900);
const visionMobile = await page.evaluate(()=>{ const r=document.getElementById('vision')?.getBoundingClientRect(); return {hash:location.hash, y:Math.round(window.scrollY), top:r?Math.round(r.top):null}; });
console.log('VISION_MOBILE', JSON.stringify(visionMobile));

await browser.close();
