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

const PREFERRED_VOICE_NAMES = [
  'Microsoft Guy Online (Natural)',
  'Microsoft Aria Online (Natural)',
  'Microsoft Jenny Online (Natural)',
  'Google UK English Male',
  'Google US English',
  'Daniel',
  'Alex',
  'Samantha',
  'Arthur',
];

function scoreVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = (voice.lang || '').toLowerCase();
  let score = 0;

  if (lang.startsWith('en')) score += 20;
  if (lang === 'en-us') score += 6;
  if (lang === 'en-gb') score += 8;
  if (lang.startsWith('en-')) score += 2;

  // Prefer natural/neural/premium voices when available.
  if (name.includes('natural')) score += 40;
  if (name.includes('neural')) score += 35;
  if (name.includes('online')) score += 18;
  if (name.includes('premium')) score += 12;
  if (name.includes('enhanced')) score += 10;

  // Prefer a calm male-leaning voice when clearly labeled, but don't overfit.
  if (name.includes('guy')) score += 18;
  if (name.includes('daniel')) score += 14;
  if (name.includes('alex')) score += 10;
  if (name.includes('arthur')) score += 10;
  if (name.includes('george')) score += 10;
  if (name.includes('james')) score += 8;
  if (name.includes('ryan')) score += 8;
  if (name.includes('male')) score += 4;

  // Deprioritize obviously novelty/compact voices.
  if (name.includes('compact')) score -= 10;
  if (name.includes('whisper')) score -= 20;

  for (let i = 0; i < PREFERRED_VOICE_NAMES.length; i++) {
    if (name.includes(PREFERRED_VOICE_NAMES[i].toLowerCase())) {
      score += Math.max(0, 18 - i);
    }
  }

  if (voice.default) score += 2;
  if (voice.localService) score += 1;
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
    // Slightly measured, natural, confident.
    utterance.rate = this.options.rate ?? 0.92;
    utterance.pitch = this.options.pitch ?? 0.96;
    utterance.volume = this.options.volume ?? 1;
    utterance.lang = voice?.lang || 'en-US';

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
