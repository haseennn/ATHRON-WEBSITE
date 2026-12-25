import { chromium } from 'playwright';
const BASE = 'http://127.0.0.1:4175/';
function installMockScript() {
  return () => {
    window.__athronMock = { calls: [], starts: 0, ends: 0, cancels: 0, speakCount: 0, lastText: '', voices: [
      { name: 'Google US English', lang: 'en-US', default: true, localService: true, voiceURI: 'Google US English' }
    ], allow: true };
    const synth = {
      speaking: false, pending: false, paused: false,
      getVoices() { return window.__athronMock.voices; },
      cancel() { window.__athronMock.cancels++; synth.speaking = false; synth.pending = false; synth._cur = null; },
      speak(u) {
        window.__athronMock.speakCount++;
        window.__athronMock.calls.push(u.text);
        if (!window.__athronMock.allow) { setTimeout(() => { if (u.onerror) u.onerror({ error: 'not-allowed' }); }, 20); return; }
        synth.speaking = true; synth._cur = u;
        setTimeout(() => { if (synth._cur !== u) return; window.__athronMock.starts++; if (u.onstart) u.onstart({}); }, 40);
        setTimeout(() => { if (synth._cur === u && u.onboundary) u.onboundary({ charIndex: 0, charLength: 3 }); }, 80);
        setTimeout(() => { if (synth._cur !== u) return; synth.speaking = false; synth._cur = null; window.__athronMock.ends++; if (u.onend) u.onend({}); }, 350);
      },
      pause(){}, resume(){}, addEventListener(){}, removeEventListener(){}, dispatchEvent(){ return true; }, _cur:null
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  };
}
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
await context.addInitScript(installMockScript());
const page = await context.newPage();
page.on('pageerror', e => console.log('PAGE_ERR:', e.message));
page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(7000);
const state = await page.evaluate(() => ({
  speakCount: window.__athronMock.speakCount,
  starts: window.__athronMock.starts,
  ends: window.__athronMock.ends,
  cancels: window.__athronMock.cancels,
  calls: window.__athronMock.calls,
  allow: window.__athronMock.allow,
  voices: window.__athronMock.voices.length,
  hasSynth: !!window.speechSynthesis,
  hasUtter: typeof window.SpeechSynthesisUtterance,
  status: document.body.innerText.match(/ATHRON (AWAKENING|SPEAKING|ONLINE|CORE|VOICE READY)/)?.[0] || null,
  blocked: document.body.innerText.includes('ATHRON is ready'),
  sessionFlag: sessionStorage.getItem('athron:intro:played:v1'),
}));
console.log(JSON.stringify(state, null, 2));
await page.screenshot({ path: '.verify/intro/debug.png' });
await browser.close();
