import { useCallback, useEffect, useRef, useState } from 'react';
import { ATHRON_INTRO_SEGMENTS, type IntroSegment } from '../data/athronIntro';
import {
  ATHRON_VOICE_DEFAULTS,
  createSpeechSession,
  isSpeechSupported,
  warmupVoices,
  type AthronSpeechSession,
  type VoiceBlockReason,
} from '../lib/athronVoice';

export type IntroPhase = 'idle' | 'awakening' | 'speaking' | 'completed' | 'blocked' | 'unsupported';

export interface AthronIntroState {
  phase: IntroPhase;
  activeSegmentIndex: number;
  revealedCharCount: number;
  isMuted: boolean;
  subtitlesEnabled: boolean;
  hasSpoken: boolean;
  statusLabel: string;
}

const SESSION_KEY = 'athron:intro:played:v2';
const INTRO_DELAY_MS = 5000;
const AWAKEN_LEAD_MS = 900;

function getSessionFlag(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionFlag() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // ignore
  }
}

export function useAthronIntro() {
  const [phase, setPhase] = useState<IntroPhase>('idle');
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(-1);
  const [revealedCharCount, setRevealedCharCount] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [hasSpoken, setHasSpoken] = useState(false);

  const phaseRef = useRef<IntroPhase>('idle');
  const sessionRef = useRef<AthronSpeechSession | null>(null);
  const timerRef = useRef<number | null>(null);
  const awakenTimerRef = useRef<number | null>(null);
  const boundaryFallbackRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const mutedRef = useRef(false);
  const mountedRef = useRef(true);
  const userActivatedRef = useRef(false);

  const setPhaseSafe = useCallback((next: IntroPhase) => {
    phaseRef.current = next;
    if (mountedRef.current) setPhase(next);
  }, []);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (awakenTimerRef.current !== null) {
      window.clearTimeout(awakenTimerRef.current);
      awakenTimerRef.current = null;
    }
    if (boundaryFallbackRef.current !== null) {
      window.clearTimeout(boundaryFallbackRef.current);
      boundaryFallbackRef.current = null;
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
  }, []);

  const resetSubtitleState = useCallback(() => {
    setActiveSegmentIndex(-1);
    setRevealedCharCount(0);
  }, []);

  const finishAsCompleted = useCallback(() => {
    cancelSpeech();
    clearTimers();
    completedRef.current = true;
    setSessionFlag();
    setHasSpoken(true);
    resetSubtitleState();
    setPhaseSafe('completed');
  }, [cancelSpeech, clearTimers, resetSubtitleState, setPhaseSafe]);

  const stopToIdle = useCallback(() => {
    cancelSpeech();
    clearTimers();
    resetSubtitleState();
    // If we've already completed once, keep completed state; otherwise go idle.
    setPhaseSafe(completedRef.current ? 'completed' : 'idle');
  }, [cancelSpeech, clearTimers, resetSubtitleState, setPhaseSafe]);

  const beginSpeech = useCallback(async (_opts?: { userInitiated?: boolean }) => {
    if (!mountedRef.current) return;
    if (!isSpeechSupported()) {
      setPhaseSafe('unsupported');
      return;
    }
    if (mutedRef.current) {
      // Muted: do not play audio. Show completed/ready state without speaking.
      // User can unmute and replay.
      setPhaseSafe(completedRef.current ? 'completed' : 'idle');
      return;
    }

    cancelSpeech();
    clearTimers();
    resetSubtitleState();

    // Mark as started for this session to avoid duplicate auto-runs.
    startedRef.current = true;
    setSessionFlag();

    // Awakening lead-in.
    setPhaseSafe('awakening');

    const startSpeaking = () => {
      if (!mountedRef.current || phaseRef.current === 'blocked') return;
      if (mutedRef.current) {
        setPhaseSafe(completedRef.current ? 'completed' : 'idle');
        return;
      }

      let boundarySeenForSegment = false;
      const session = createSpeechSession(
        ATHRON_INTRO_SEGMENTS,
        {
          onSegmentStart: (index, segment) => {
            if (!mountedRef.current) return;
            boundarySeenForSegment = false;
            setPhaseSafe('speaking');
            setActiveSegmentIndex(index);
            activeSegmentIndexRef.current = index;
            // Start hidden-ish then reveal; fallback to full if boundaries never arrive.
            setRevealedCharCount(0);
            if (boundaryFallbackRef.current !== null) {
              window.clearTimeout(boundaryFallbackRef.current);
            }
            boundaryFallbackRef.current = window.setTimeout(() => {
              boundaryFallbackRef.current = null;
              if (!mountedRef.current) return;
              if (!boundarySeenForSegment && activeSegmentIndexRef.current === index) {
                setRevealedCharCount(segment.text.length);
              }
            }, 250);
          },
          onBoundary: (index, segment, charIndex, charLength) => {
            if (!mountedRef.current) return;
            boundarySeenForSegment = true;
            if (boundaryFallbackRef.current !== null) {
              window.clearTimeout(boundaryFallbackRef.current);
              boundaryFallbackRef.current = null;
            }
            setActiveSegmentIndex(index);
            activeSegmentIndexRef.current = index;
            const next = Math.min(segment.text.length, charIndex + Math.max(1, charLength || 1));
            if (next > 0) {
              setRevealedCharCount((prev) => (activeSegmentIndexRef.current === index ? Math.max(prev, next) : next));
            }
          },
          onSegmentEnd: (_index, segment) => {
            if (!mountedRef.current) return;
            if (boundaryFallbackRef.current !== null) {
              window.clearTimeout(boundaryFallbackRef.current);
              boundaryFallbackRef.current = null;
            }
            setRevealedCharCount(segment.text.length);
          },
          onComplete: () => {
            if (!mountedRef.current) return;
            finishAsCompleted();
          },
          onError: (reason: VoiceBlockReason) => {
            if (!mountedRef.current) return;
            cancelSpeech();
            if (reason === 'unsupported') {
              setPhaseSafe('unsupported');
              return;
            }
            if (reason === 'autoplay-blocked') {
              setPhaseSafe('blocked');
              resetSubtitleState();
              return;
            }
            // Generic error: fall back to a calm state with replay available.
            resetSubtitleState();
            setPhaseSafe(completedRef.current ? 'completed' : 'idle');
          },
        },
        {
          muted: mutedRef.current,
          rate: ATHRON_VOICE_DEFAULTS.rate,
          pitch: ATHRON_VOICE_DEFAULTS.pitch,
          volume: ATHRON_VOICE_DEFAULTS.volume,
        },
      );

      sessionRef.current = session;
      void session.start();
    };

    // Small awaken lead-in before speaking.
    awakenTimerRef.current = window.setTimeout(startSpeaking, AWAKEN_LEAD_MS);
  }, [cancelSpeech, clearTimers, finishAsCompleted, resetSubtitleState, setPhaseSafe]);

  const activeSegmentIndexRef = useRef(-1);
  useEffect(() => {
    activeSegmentIndexRef.current = activeSegmentIndex;
  }, [activeSegmentIndex]);

  // Auto-start once after delay.
  useEffect(() => {
    mountedRef.current = true;

    if (!isSpeechSupported()) {
      setPhaseSafe('unsupported');
      return () => {
        mountedRef.current = false;
      };
    }

    // Warm up voices early (does not play audio).
    void warmupVoices();

    if (getSessionFlag() || startedRef.current) {
      // Already played this session: show completed/idle state without auto-speaking.
      completedRef.current = getSessionFlag();
      setHasSpoken(getSessionFlag());
      setPhaseSafe(getSessionFlag() ? 'completed' : 'idle');
      return () => {
        mountedRef.current = false;
      };
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (!mountedRef.current) return;
      if (startedRef.current || getSessionFlag()) return;
      void beginSpeech({ userInitiated: false });
    }, INTRO_DELAY_MS);

    return () => {
      mountedRef.current = false;
      clearTimers();
      cancelSpeech();
    };
  }, [beginSpeech, cancelSpeech, clearTimers, setPhaseSafe]);

  // Cleanup speech on unmount is handled above.

  const activateFromUser = useCallback(() => {
    userActivatedRef.current = true;
    if (mutedRef.current) {
      // If muted, unmute is a separate action; activating should not force sound.
      // But user explicitly tapped to activate voice - treat as intent to hear.
      mutedRef.current = false;
      setIsMuted(false);
    }
    void beginSpeech({ userInitiated: true });
  }, [beginSpeech]);

  const replay = useCallback(() => {
    userActivatedRef.current = true;
    if (mutedRef.current) {
      // Replay implies intent to hear; unmute for clarity.
      mutedRef.current = false;
      setIsMuted(false);
    }
    completedRef.current = false;
    void beginSpeech({ userInitiated: true });
  }, [beginSpeech]);

  const skip = useCallback(() => {
    cancelSpeech();
    clearTimers();
    completedRef.current = true;
    setSessionFlag();
    setHasSpoken(true);
    resetSubtitleState();
    setPhaseSafe('completed');
  }, [cancelSpeech, clearTimers, resetSubtitleState, setPhaseSafe]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      mutedRef.current = next;
      if (next) {
        // Reliable muting: cancel any current speech.
        cancelSpeech();
        clearTimers();
        resetSubtitleState();
        // Keep a sensible phase.
        if (phaseRef.current === 'speaking' || phaseRef.current === 'awakening') {
          setPhaseSafe(completedRef.current ? 'completed' : 'idle');
        }
      }
      return next;
    });
  }, [cancelSpeech, clearTimers, resetSubtitleState, setPhaseSafe]);

  const toggleSubtitles = useCallback(() => {
    setSubtitlesEnabled((prev) => !prev);
  }, []);

  const activeSegment: IntroSegment | null =
    activeSegmentIndex >= 0 && activeSegmentIndex < ATHRON_INTRO_SEGMENTS.length
      ? ATHRON_INTRO_SEGMENTS[activeSegmentIndex]
      : null;

  const revealedText = activeSegment ? activeSegment.text.slice(0, Math.max(0, revealedCharCount)) : '';

  const statusLabel =
    phase === 'speaking'
      ? 'ATHRON SPEAKING'
      : phase === 'awakening'
        ? 'ATHRON AWAKENING'
        : phase === 'blocked'
          ? 'VOICE READY'
          : phase === 'completed'
            ? 'ATHRON ONLINE'
            : phase === 'unsupported'
              ? 'VOICE UNAVAILABLE'
              : 'ATHRON CORE';

  return {
    phase,
    activeSegmentIndex,
    activeSegment,
    revealedText,
    isMuted,
    subtitlesEnabled,
    hasSpoken,
    statusLabel,
    supported: isSpeechSupported(),
    activateFromUser,
    replay,
    skip,
    toggleMute,
    toggleSubtitles,
    stopToIdle,
  };
}
