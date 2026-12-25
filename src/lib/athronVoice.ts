import type { IntroSegment } from '../data/athronIntro';

export type VoiceBlockReason = 'unsupported' | 'autoplay-blocked' | 'error';

export interface VoiceCallbacks {
  onSegmentStart?: (index: number, segment: IntroSegment) => void;
  onBoundary?: (index: number, segment: IntroSegment, charIndex: number, charLength?: number) => void;
  onSegmentEnd?: (index: number, segment: IntroSegment) => void;
  onComplete?: () => void;
  onError?: (reason: VoiceBlockReason) => void;
}

export interface SpeakOptions {
  muted?: boolean;
  rate?: number;
  pitch?: number;
  volume?: number;
}

// Tuned for a calm, confident, sophisticated personal-assistant delivery.
// Slightly slower and slightly deeper than default browser speech.
export const ATHRON_VOICE_DEFAULTS = {
  rate: 0.9,
  pitch: 0.92,
  volume: 1,
} as const;

// Preference hints only (not hard requirements). The final choice is always
// made dynamically from the voices actually available on the current device.
const PREFERRED_VOICE_NAME_HINTS = [
  'Google UK English Male',
  'Microsoft Ryan Online (Natural)',
  'Microsoft George Online (Natural)',
  'Daniel',
  'Arthur',
  'George',
  'Ryan',
  'Oliver',
  'Thomas',
  'Brian',
  'Google UK English Female',
  'Microsoft Sonia Online (Natural)',
  'Microsoft Libby Online (Natural)',
  'Serena',
  'Kate',
  'Martha',
  'Microsoft Guy Online (Natural)',
  'Christopher',
  'Andrew',
  'Roger',
  'Eric',
];

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = (voice.lang || '').toLowerCase().replace('_', '-');
  let score = 0;

  // Language: strongly prefer British English for the requested accent.
  if (lang === 'en-gb') score += 140;
  else if (lang.startsWith('en-gb')) score += 130;
  else if (lang === 'en-ie' || lang.startsWith('en-ie')) score += 70; // nearby accent, acceptable
  else if (lang === 'en-au' || lang.startsWith('en-au')) score += 55;
  else if (lang === 'en-nz' || lang.startsWith('en-nz')) score += 50;
  else if (lang === 'en-us' || lang.startsWith('en-us')) score += 35;
  else if (lang.startsWith('en')) score += 30;
  else return -1000; // non-English voices are not suitable for this intro

  // Voice quality: prefer natural/neural/premium voices for smooth delivery.
  if (name.includes('natural')) score += 60;
  if (name.includes('neural')) score += 55;
  if (name.includes('online')) score += 16;
  if (name.includes('premium')) score += 18;
  if (name.includes('enhanced')) score += 14;

  // Personality: prefer mature male voices when labeled (slightly deeper tone).
  if (name.includes('male')) score += 14;
  if (name.includes('daniel')) score += 18;
  if (name.includes('george')) score += 18;
  if (name.includes('arthur')) score += 16;
  if (name.includes('ryan')) score += 16;
  if (name.includes('oliver')) score += 12;
  if (name.includes('thomas')) score += 10;
  if (name.includes('brian')) score += 10;
  if (name.includes('james')) score += 8;
  if (name.includes('guy')) score += 10;
  if (name.includes('christopher')) score += 8;
  if (name.includes('andrew')) score += 8;
  if (name.includes('roger')) score += 8;
  if (name.includes('eric')) score += 6;

  // Good British female voices are acceptable fallback (still British accent).
  if (name.includes('sonia')) score += 10;
  if (name.includes('libby')) score += 10;
  if (name.includes('serena')) score += 9;
  if (name.includes('kate')) score += 8;
  if (name.includes('martha')) score += 8;
  if (name.includes('hazel')) score += 6;

  // Avoid novelty/compact/childish voices.
  if (name.includes('compact')) score -= 20;
  if (name.includes('whisper')) score -= 40;
  if (name.includes('child')) score -= 40;
  if (name.includes('kid')) score -= 40;

  // Mild preference hints (dynamic; only applied when name matches).
  for (let i = 0; i < PREFERRED_VOICE_NAME_HINTS.length; i++) {
    if (name.includes(PREFERRED_VOICE_NAME_HINTS[i].toLowerCase())) {
      score += Math.max(0, 14 - i);
    }
  }

  // Small tie-breakers.
  if (voice.localService) score += 2;
  if (voice.default) score += 1;
  return score;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function getPreferredVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const english = voices.filter((v) => (v.lang || '').toLowerCase().startsWith('en'));
  const pool = english.length ? english : voices;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;
  for (const voice of pool) {
    const s = scoreVoice(voice);
    if (s > bestScore) {
      bestScore = s;
      best = voice;
    }
  }
  return best;
}

export async function warmupVoices(timeoutMs = 1200): Promise<SpeechSynthesisVoice | null> {
  if (!isSpeechSupported()) return null;
  const existing = getPreferredVoice();
  if (existing) return existing;

  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', onChange);
      resolve(getPreferredVoice());
    };
    const onChange = () => {
      const v = getPreferredVoice();
      if (v) finish();
    };

    window.speechSynthesis.addEventListener?.('voiceschanged', onChange);
    // Some browsers populate voices lazily after a call to getVoices().
    try {
      window.speechSynthesis.getVoices();
    } catch {
      // ignore
    }
    window.setTimeout(finish, timeoutMs);
  });
}

export class AthronSpeechSession {
  private cancelled = false;
  private timers: number[] = [];
  private started = false;

  constructor(
    private segments: IntroSegment[],
    private callbacks: VoiceCallbacks,
    private options: SpeakOptions = {},
  ) {}

  get hasStarted() {
    return this.started;
  }

  cancel() {
    this.cancelled = true;
    for (const t of this.timers) window.clearTimeout(t);
    this.timers = [];
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
    if (synth) {
      try {
        synth.cancel();
      } catch {
        // ignore
      }
    }
  }

  private schedule(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      if (!this.cancelled) fn();
    }, ms);
    this.timers.push(id);
  }

  async start(): Promise<void> {
    if (!isSpeechSupported()) {
      this.callbacks.onError?.('unsupported');
      return;
    }
    if (this.cancelled) return;
    if (this.options.muted) {
      // Muted means no audible speech; treat as a no-op start that completes silently.
      // The UI should prevent this path, but keep it safe.
      this.callbacks.onComplete?.();
      return;
    }

    await warmupVoices();
    if (this.cancelled) return;

    const voice = getPreferredVoice();
    this.speakSegment(0, voice);
  }

  private speakSegment(index: number, voice: SpeechSynthesisVoice | null) {
    if (this.cancelled) return;
    const synth = window.speechSynthesis;
    const segment = this.segments[index];
    if (!segment) {
      this.callbacks.onComplete?.();
      return;
    }

    // Cancel anything lingering before the first segment/restart.
    if (index === 0) {
      try {
        synth.cancel();
      } catch {
        // ignore
      }
    }

    let utterance: SpeechSynthesisUtterance;
    try {
      utterance = new SpeechSynthesisUtterance(segment.text);
    } catch {
      this.callbacks.onError?.('error');
      return;
    }

    if (voice) {
      try {
        utterance.voice = voice;
      } catch {
        // Some environments reject non-native voice objects; fall back to lang/rate only.
      }
    }
    // Calm, confident, measured delivery (slightly deep, not rushed).
    utterance.rate = this.options.rate ?? ATHRON_VOICE_DEFAULTS.rate;
    utterance.pitch = this.options.pitch ?? ATHRON_VOICE_DEFAULTS.pitch;
    utterance.volume = this.options.volume ?? ATHRON_VOICE_DEFAULTS.volume;
    utterance.lang = voice?.lang || 'en-GB';

    let startFired = false;
    let endFired = false;
    let blockedTimer: number | null = null;

    const clearBlockedTimer = () => {
      if (blockedTimer !== null) {
        window.clearTimeout(blockedTimer);
        blockedTimer = null;
      }
    };

    utterance.onstart = () => {
      if (this.cancelled) return;
      startFired = true;
      this.started = true;
      clearBlockedTimer();
      this.callbacks.onSegmentStart?.(index, segment);
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (this.cancelled) return;
      // Some browsers only fire word boundaries; that's fine.
      if (typeof event.charIndex === 'number') {
        this.callbacks.onBoundary?.(index, segment, event.charIndex, (event as any).charLength);
      }
    };

    utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
      if (this.cancelled || endFired) return;
      clearBlockedTimer();
      const err = (event?.error || '').toLowerCase();
      // 'canceled'/'interrupted' are expected during manual cancel/skip.
      if (err === 'canceled' || err === 'interrupted') {
        return;
      }
      if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-busy') {
        this.callbacks.onError?.('autoplay-blocked');
        return;
      }
      // For unknown errors on the very first segment before start, treat as blocked.
      if (!startFired && index === 0) {
        this.callbacks.onError?.('autoplay-blocked');
        return;
      }
      this.callbacks.onError?.('error');
    };

    utterance.onend = () => {
      if (this.cancelled || endFired) return;
      endFired = true;
      clearBlockedTimer();
      this.callbacks.onSegmentEnd?.(index, segment);
      const next = index + 1;
      if (next >= this.segments.length) {
        this.callbacks.onComplete?.();
        return;
      }
      const pause = Math.max(0, segment.pauseAfterMs ?? 0);
      this.schedule(() => this.speakSegment(next, voice), pause);
    };

    // If autoplay is blocked, some browsers throw or fire error; others just never start.
    blockedTimer = window.setTimeout(() => {
      if (this.cancelled || startFired) return;
      // No start after grace period: assume blocked/autoplay restriction.
      try {
        synth.cancel();
      } catch {
        // ignore
      }
      this.callbacks.onError?.('autoplay-blocked');
    }, 1200);

    try {
      synth.speak(utterance);
      // Some Chrome versions pause speech synthesis unexpectedly; a resume nudge is harmless.
      // We do it once, not repeatedly.
      this.schedule(() => {
        try {
          if (!this.cancelled && !startFired && synth.pending && !synth.speaking) {
            synth.resume();
          }
        } catch {
          // ignore
        }
      }, 250);
    } catch {
      clearBlockedTimer();
      this.callbacks.onError?.('autoplay-blocked');
    }
  }
}

export function createSpeechSession(
  segments: IntroSegment[],
  callbacks: VoiceCallbacks,
  options: SpeakOptions = {},
) {
  return new AthronSpeechSession(segments, callbacks, options);
}
