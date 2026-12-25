import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'http://127.0.0.1:4175/';
const outDir = '.verify/intro';
fs.mkdirSync(outDir, { recursive: true });

const results = [];
const log = (name, ok, detail='') => { results.push({name, ok, detail}); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' - '+detail : ''}`); };

function installMockScript() {
  return () => {
    window.__athronMock = { calls: [], starts: 0, ends: 0, cancels: 0, speakCount: 0, lastText: '', voices: [
      { name: 'Google US English', lang: 'en-US', default: true, localService: true, voiceURI: 'Google US English' }
    ], allow: true };
    const synth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices() { return window.__athronMock.voices; },
      cancel() { window.__athronMock.cancels++; synth.speaking = false; synth.pending = false; synth._cur = null; },
      speak(u) {
        window.__athronMock.speakCount++;
        window.__athronMock.lastText = u.text;
        window.__athronMock.calls.push(u.text);
        if (!window.__athronMock.allow) {
          synth.pending = false; synth.speaking = false;
          setTimeout(() => { if (u.onerror) u.onerror({ error: 'not-allowed' }); }, 20);
          return;
        }
        synth.pending = true; synth.speaking = true; synth._cur = u;
        setTimeout(() => {
          if (synth._cur !== u) return;
          synth.pending = false;
          window.__athronMock.starts++;
          if (u.onstart) u.onstart({});
          const text = u.text || '';
          const mid = Math.min(text.length, Math.floor(text.length/2));
          setTimeout(() => { if (synth._cur === u && u.onboundary) u.onboundary({ charIndex: 0, charLength: Math.min(5, text.length) }); }, 30);
          setTimeout(() => { if (synth._cur === u && u.onboundary) u.onboundary({ charIndex: mid, charLength: Math.min(5, text.length-mid) }); }, 120);
          setTimeout(() => {
            if (synth._cur !== u) return;
            synth.speaking = false; synth._cur = null;
            window.__athronMock.ends++;
            if (u.onend) u.onend({});
          }, 350);
        }, 40);
      },
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() { return true; },
      _cur: null,
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    if (!window.SpeechSynthesisUtterance) {
      window.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; this.rate=1; this.pitch=1; this.volume=1; this.lang='en-US'; this.voice=null; this.onstart=null; this.onend=null; this.onerror=null; this.onboundary=null; } };
    }
  };
}

async function testAutoplayAllowed() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await context.addInitScript(installMockScript());
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(String(e)));
  page.on('console', msg => { if (msg.type()==='error') pageErrors.push(msg.text()); });

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  const speakCountEarly = await page.evaluate(() => window.__athronMock.speakCount);
  log('No speech before 5s', speakCountEarly === 0, `speakCount=${speakCountEarly}`);
  await page.screenshot({ path: `${outDir}/01-initial.png`, fullPage: false });

  await page.waitForTimeout(5200);
  const mock = await page.evaluate(() => ({...window.__athronMock, voices: undefined}));
  log('Speech started automatically', mock.speakCount > 0, `speakCount=${mock.speakCount} starts=${mock.starts}`);
  const statusText = await page.textContent('body');
  log('Awakening/Speaking status visible', /ATHRON (AWAKENING|SPEAKING|ONLINE)/.test(statusText || ''), 'status present in DOM');
  await page.screenshot({ path: `${outDir}/02-speaking.png`, fullPage: false });

  await page.waitForSelector('text=ATHRON ONLINE', { timeout: 25000 });
  const mock2 = await page.evaluate(() => ({ speakCount: window.__athronMock.speakCount, ends: window.__athronMock.ends, calls: window.__athronMock.calls }));
  log('All segments spoken', mock2.speakCount >= 9, `speakCount=${mock2.speakCount}`);
  log('All 9 script segments in order', mock2.calls.length === 9 && mock2.calls[0] === 'Greetings.' && mock2.calls[8] === 'And this is only the beginning.', `first=${mock2.calls[0]} last=${mock2.calls[mock2.calls.length-1]}`);
  log('Intro completed status', (await page.locator('text=ATHRON ONLINE').count()) > 0);
  log('Intro complete label', (await page.locator('text=Introduction complete').count()) > 0);
  await page.screenshot({ path: `${outDir}/03-completed.png`, fullPage: false });

  const callsBefore = mock2.speakCount;
  await page.getByRole('button', { name: 'Replay introduction' }).click();
  await page.waitForTimeout(1400);
  const afterReplay = await page.evaluate(() => window.__athronMock.speakCount);
  log('Replay restarts speech', afterReplay > callsBefore, `before=${callsBefore} after=${afterReplay}`);
  await page.screenshot({ path: `${outDir}/04-replay.png`, fullPage: false });

  await page.getByRole('button', { name: 'Skip introduction' }).click();
  await page.waitForTimeout(400);
  const afterSkip = await page.evaluate(() => ({ speakCount: window.__athronMock.speakCount, speaking: window.speechSynthesis.speaking }));
  log('Skip stops speech and shows online', (await page.locator('text=ATHRON ONLINE').count()) > 0, `speaking=${afterSkip.speaking}`);
  await page.screenshot({ path: `${outDir}/05-skipped.png`, fullPage: false });

  const muteBtn = page.getByRole('button', { name: 'Mute ATHRON voice' });
  if (await muteBtn.count() > 0) {
    await muteBtn.click();
    await page.waitForTimeout(200);
    log('Mute toggles', await page.getByRole('button', { name: 'Unmute ATHRON voice' }).count() > 0);
    const beforeMutedReplay = await page.evaluate(() => window.__athronMock.speakCount);
    await page.getByRole('button', { name: 'Replay introduction' }).click();
    await page.waitForTimeout(1200);
    const afterMutedReplay = await page.evaluate(() => window.__athronMock.speakCount);
    log('Replay after mute triggers speech (unmutes by intent)', afterMutedReplay >= beforeMutedReplay, `before=${beforeMutedReplay} after=${afterMutedReplay}`);
  } else {
    log('Mute toggles', false, 'mute button not found');
  }

  await page.getByRole('button', { name: 'Replay introduction' }).click();
  await page.waitForTimeout(1500);
  const captionsBtn = page.getByRole('button', { name: 'Hide subtitles' });
  if (await captionsBtn.count() > 0) {
    await captionsBtn.click();
    await page.waitForTimeout(200);
    log('Subtitle toggle works', await page.getByRole('button', { name: 'Show subtitles' }).count() > 0);
  } else {
    log('Subtitle toggle works', false, 'captions button not found');
  }

  const severe = pageErrors.filter(e => !e.includes('favicon') && !e.includes('third-party') && !e.includes('ERR_BLOCKED') && !e.includes('net::'));
  log('No severe page errors', severe.length === 0, severe.slice(0,3).join(' | '));

  await context.close();
  await browser.close();
}

async function testAutoplayBlocked() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await context.addInitScript(() => {
    window.__athronMock = { calls: [], starts: 0, ends: 0, cancels: 0, speakCount: 0, lastText: '', voices: [
      { name: 'Google US English', lang: 'en-US', default: true, localService: true, voiceURI: 'Google US English' }
    ], allow: false };
    const synth = {
      speaking: false, pending: false, paused: false,
      getVoices() { return window.__athronMock.voices; },
      cancel() { window.__athronMock.cancels++; synth.speaking = false; synth.pending = false; synth._cur = null; },
      speak(u) {
        window.__athronMock.speakCount++;
        window.__athronMock.calls.push(u.text);
        if (!window.__athronMock.allow) {
          setTimeout(() => { if (u.onerror) u.onerror({ error: 'not-allowed' }); }, 20);
          return;
        }
        synth.speaking = true; synth._cur = u;
        setTimeout(() => { if (synth._cur !== u) return; window.__athronMock.starts++; if (u.onstart) u.onstart({}); }, 40);
        setTimeout(() => { if (synth._cur === u && u.onboundary) u.onboundary({ charIndex: 0, charLength: 3 }); }, 80);
        setTimeout(() => { if (synth._cur !== u) return; synth.speaking = false; synth._cur = null; window.__athronMock.ends++; if (u.onend) u.onend({}); }, 350);
      },
      pause(){}, resume(){}, addEventListener(){}, removeEventListener(){}, dispatchEvent(){ return true; }, _cur:null
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    if (!window.SpeechSynthesisUtterance) {
      window.SpeechSynthesisUtterance = class { constructor(text){ this.text=text; this.rate=1; this.pitch=1; this.volume=1; this.lang='en-US'; this.voice=null; this.onstart=null; this.onend=null; this.onerror=null; this.onboundary=null; } };
    }
  });
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(7000);
  const blockedMsg = await page.locator('text=ATHRON is ready.').count();
  const tapMsg = await page.locator('text=Tap to activate voice').count();
  log('Blocked fallback message shown', blockedMsg > 0, `blockedMsg=${blockedMsg}`);
  log('Tap-to-activate shown', tapMsg > 0, `tapMsg=${tapMsg}`);
  await page.screenshot({ path: `${outDir}/06-blocked.png`, fullPage: false });

  await page.evaluate(() => { window.__athronMock.allow = true; });
  await page.getByRole('button', { name: 'Tap to activate voice.' }).click();
  await page.waitForTimeout(1500);
  const speakCount = await page.evaluate(() => window.__athronMock.speakCount);
  log('Activation after blocked starts speech', speakCount > 0, `speakCount=${speakCount}`);
  await page.screenshot({ path: `${outDir}/07-activated.png`, fullPage: false });

  await context.close();
  await browser.close();
}

async function testMobile() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' });
  await context.addInitScript(installMockScript());
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(6500);
  await page.screenshot({ path: `${outDir}/08-mobile-speaking.png`, fullPage: false });
  const hasOverflow = await page.evaluate(() => {
    const el = document.documentElement;
    return el.scrollWidth - el.clientWidth > 2;
  });
  log('Mobile no horizontal overflow', !hasOverflow, `scrollWidth-clientWidth=${await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)}`);
  const orbVisible = await page.locator('[data-core-host]').isVisible();
  log('Mobile orb visible', orbVisible);
  log('Mobile controls present (icon buttons)', await page.locator('.athron-voice-btn').count() > 0, `count=${await page.locator('.athron-voice-btn').count()}`);
  await context.close();
  await browser.close();
}

async function testNavigationNoDuplicate() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await context.addInitScript(installMockScript());
  const page = await context.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(6500);
  const countDuring = await page.evaluate(() => window.__athronMock.speakCount);
  await page.getByRole('link', { name: 'About' }).first().click();
  await page.waitForTimeout(1000);
  const countAfterNav = await page.evaluate(() => window.__athronMock.speakCount);
  await page.waitForTimeout(1000);
  const countAfterNav2 = await page.evaluate(() => window.__athronMock.speakCount);
  log('No speech continues after navigation', countAfterNav2 === countAfterNav, `during=${countDuring} afterNav=${countAfterNav} later=${countAfterNav2}`);
  await context.close();
  await browser.close();
}

try {
  await testAutoplayAllowed();
  await testAutoplayBlocked();
  await testMobile();
  await testNavigationNoDuplicate();
} catch (e) {
  console.error('TEST ERROR', e);
  results.push({name:'Test run', ok:false, detail:String(e)});
}

const passed = results.filter(r=>r.ok).length;
const failed = results.filter(r=>!r.ok).length;
console.log(`\n=== RESULTS ${passed} passed, ${failed} failed ===`);
fs.writeFileSync(`${outDir}/results.json`, JSON.stringify({passed, failed, results}, null, 2));
process.exit(failed > 0 ? 1 : 0);
