import { chromium } from 'playwright';

const BASE = 'http://localhost:4173/ATHRON-WEBSITE/';
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const issues = [];

async function fillJoin(page) {
  await page.fill('#join-fullName', 'Test Applicant');
  await page.fill('#join-email', 'test@example.com');
  await page.fill('#join-education', 'Student');
  await page.fill('#join-skills', 'Python, Design');
  await page.getByRole('button', { name: /Artificial Intelligence/ }).click();
  await page.fill('#join-motivation', 'I would love to help build intelligent systems.');
}

// 1. Success path + duplicate-submit prevention
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  let calls = 0;
  await page.route('https://formsubmit.co/**', async (route) => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 250));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
  });
  await page.goto(`${BASE}#/join`, { waitUntil: 'domcontentloaded' });
  await page.locator('#join-fullName').waitFor();
  await fillJoin(page);
  const submit = page.getByRole('button', { name: 'Submit application' });
  await submit.click();
  await submit.click({ force: true }).catch(() => {});
  await page.waitForTimeout(500);
  const success = await page.getByRole('status').count();
  if (success !== 1) issues.push(`Join success: expected 1 status message, got ${success}`);
  if (calls !== 1) issues.push(`Join duplicate submit: expected 1 request, got ${calls}`);
  const nameAfter = await page.inputValue('#join-fullName');
  if (nameAfter !== '') issues.push('Join success: form did not reset');
  await ctx.close();
}

// 2. Failure path -> prefilled mailto fallback
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.route('https://formsubmit.co/**', (route) => route.abort('failed'));
  await page.goto(`${BASE}#/join`, { waitUntil: 'domcontentloaded' });
  await page.locator('#join-fullName').waitFor();
  await fillJoin(page);
  await page.getByRole('button', { name: 'Submit application' }).click();
  await page.getByRole('alert').first().waitFor({ timeout: 10000 });
  const mailto = await page.locator('a[href^="mailto:"]').all();
  const fallback = await page.locator('a[href^="mailto:"]').evaluateAll((els) => els.some((e) => e.textContent?.includes('Open prefilled email')));
  if (!fallback) issues.push('Join error: prefilled email fallback missing');
  await ctx.close();
}

// 3. Contact success + prefilled type from query param
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.route('https://formsubmit.co/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) }));
  await page.goto(`${BASE}#/contact?type=Collaboration%20enquiry`, { waitUntil: 'domcontentloaded' });
  await page.locator('#contact-name').waitFor();
  const type = await page.inputValue('#contact-enquiryType');
  if (type !== 'Collaboration enquiry') issues.push(`Contact query type: got "${type}"`);
  await page.fill('#contact-name', 'Test Visitor');
  await page.fill('#contact-email', 'visitor@example.com');
  await page.fill('#contact-message', 'Hello ATHRON, I would like to collaborate.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await page.getByRole('status').first().waitFor({ timeout: 10000 });
  await ctx.close();
}

// 4. Keyboard / Escape mobile nav
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}#/`, { waitUntil: 'domcontentloaded' });
  await page.locator('h1').waitFor();
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.keyboard.press('Escape');
  const expanded = await page.getByRole('button', { name: 'Open navigation menu' }).getAttribute('aria-expanded');
  if (expanded !== 'false') issues.push('Mobile nav: Escape did not close menu');
  await ctx.close();
}

await browser.close();
console.log(JSON.stringify({ issues }, null, 2));
if (issues.length) process.exitCode = 1;
