import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Conversation, DialogueLine, Speaker } from './dialogueData';

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'ended';

export interface VoiceSettings {
  enabled: boolean;
  rate: number;
  subtitles: boolean;
}

interface UseDialoguePlayerOptions {
  onLineStart?: (index: number, line: DialogueLine) => void;
  onLineEnd?: (index: number, line: DialogueLine) => void;
  onConversationEnd?: () => void;
}

function pickVoice(voices: SpeechSynthesisVoice[], speaker: Speaker): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const pool = en.length ? en : voices;

  const byName = (patterns: RegExp[]) => pool.find((v) => patterns.some((p) => p.test(v.name)));

  // Heuristic preferences. Browsers vary widely, so this is best-effort.
  const athronPreferred = byName([
    /google uk english male/i,
    /microsoft (guy|ryan|david|mark|george|christopher|eric)/i,
    /daniel/i,
    /male/i,
    /google us english/i,
  ]);
  const antiPreferred = byName([
    /google uk english female/i, // sometimes the only distinct one; we'll differentiate by pitch/rate
    /microsoft (sonia|hazel|libby|aria|jenny|zira|susan)/i,
    /samantha/i,
    /female/i,
    /google us english/i,
  ]);

  if (speaker === 'athron') {
    return athronPreferred || pool[0] || null;
  }

  // For anti, try to pick a different voice than athron.
  const anti = antiPreferred || pool.find((v) => v !== athronPreferred) || pool[0] || null;
  if (athronPreferred && anti === athronPreferred) {
    const alt = pool.find((v) => v !== athronPreferred);
    return alt || anti;
  }
  return anti;
}

export function useDialoguePlayer(options: UseDialoguePlayerOptions = {}) {
  const { onLineStart, onLineEnd, onConversationEnd } = options;
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [activeSpeaker, setActiveSpeaker] = useState<Speaker | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [supported, setSupported] = useState(true);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [settings, setSettings] = useState<VoiceSettings>({ enabled: true, rate: 1, subtitles: true });

  const conversationRef = useRef<Conversation | null>(null);
  const indexRef = useRef(0);
  const statusRef = useRef<PlaybackStatus>('idle');
  const settingsRef = useRef(settings);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const timerRef = useRef<number | null>(null);
  const tokenRef = useRef(0); // invalidate stale utterance callbacks
  const cancelledRef = useRef(false);
  const pauseIntentRef = useRef(false);
  const pendingResumeRef = useRef(false);

  useEffect(() => { conversationRef.current = conversation; }, [conversation]);
  useEffect(() => { indexRef.current = index; }, [index]);
  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { voicesRef.current = voices; }, [voices]);

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  useEffect(() => {
    if (!hasSpeech) {
      setSupported(false);
      return;
    }
    const load = () => {
      const v = window.speechSynthesis.getVoices();
      if (v.length) setVoices(v);
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    // Some browsers need a nudge.
    const t = window.setTimeout(load, 250);
    return () => {
      window.clearTimeout(t);
      window.speechSynthesis.removeEventListener('voiceschanged', load);
    };
  }, [hasSpeech]);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    if (!hasSpeech) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }, [hasSpeech]);

  const hardStop = useCallback((nextStatus: PlaybackStatus = 'idle') => {
    tokenRef.current += 1;
    cancelledRef.current = true;
    pauseIntentRef.current = false;
    pendingResumeRef.current = false;
    clearTimer();
    cancelSpeech();
    setActiveSpeaker(null);
    setStatus(nextStatus);
  }, [cancelSpeech, clearTimer]);

  const speakLine = useCallback((lineIndex: number) => {
    const conv = conversationRef.current;
    if (!conv) return;
    const line = conv.lines[lineIndex];
    if (!line) {
      setStatus('ended');
      setActiveSpeaker(null);
      onConversationEnd?.();
      return;
    }

    clearTimer();
    cancelSpeech();
    cancelledRef.current = false;
    pauseIntentRef.current = false;

    setIndex(lineIndex);
    indexRef.current = lineIndex;
    setActiveSpeaker(line.speaker);
    setStatus('playing');
    statusRef.current = 'playing';
    onLineStart?.(lineIndex, line);

    const myToken = ++tokenRef.current;

    // Voice disabled: advance on a timer based on text length.
    if (!settingsRef.current.enabled || !hasSpeech) {
      const words = line.text.trim().split(/\s+/).filter(Boolean).length;
      const ms = Math.max(1800, Math.round((words / 2.6) * 1000 / settingsRef.current.rate));
      timerRef.current = window.setTimeout(() => {
        if (myToken !== tokenRef.current) return;
        onLineEnd?.(lineIndex, line);
        const next = lineIndex + 1;
        if (next >= conv.lines.length) {
          setStatus('ended');
          setActiveSpeaker(null);
          onConversationEnd?.();
        } else {
          timerRef.current = window.setTimeout(() => {
            if (myToken !== tokenRef.current) return;
            if (statusRef.current === 'playing') speakLine(next);
          }, line.pauseAfter ?? 450);
        }
      }, ms);
      return;
    }

    const utter = new SpeechSynthesisUtterance(line.text);
    const voice = pickVoice(voicesRef.current, line.speaker);
    if (voice) utter.voice = voice;
    // Differentiate speakers.
    if (line.speaker === 'athron') {
      utter.rate = 0.96 * settingsRef.current.rate;
      utter.pitch = 1.0;
      utter.volume = 1;
    } else {
      utter.rate = 0.92 * settingsRef.current.rate;
      utter.pitch = voice && /female|samantha|zira|sonia|hazel|libby|aria|jenny/i.test(voice.name) ? 0.82 : 0.78;
      utter.volume = 1;
    }

    const advance = () => {
      if (myToken !== tokenRef.current) return;
      if (cancelledRef.current) return;
      onLineEnd?.(lineIndex, line);
      const next = lineIndex + 1;
      if (next >= conv.lines.length) {
        setStatus('ended');
        setActiveSpeaker(null);
        onConversationEnd?.();
      } else {
        const gap = line.pauseAfter ?? 520;
        timerRef.current = window.setTimeout(() => {
          if (myToken !== tokenRef.current) return;
          if (statusRef.current === 'playing') speakLine(next);
        }, gap);
      }
    };

    utter.onend = advance;
    utter.onerror = (e) => {
      // 'canceled' / 'interrupted' happen during our own control flow.
      if (myToken !== tokenRef.current || cancelledRef.current || pauseIntentRef.current) return;
      if ((e as SpeechSynthesisErrorEvent).error === 'canceled' || (e as SpeechSynthesisErrorEvent).error === 'interrupted') return;
      // On real error, fall back to timed advance so the conversation doesn't die.
      setVoiceError('Voice playback was interrupted. Subtitles remain available.');
      const words = line.text.trim().split(/\s+/).filter(Boolean).length;
      const ms = Math.max(1500, Math.round((words / 2.6) * 1000 / settingsRef.current.rate));
      timerRef.current = window.setTimeout(advance, ms);
    };

    try {
      window.speechSynthesis.speak(utter);
      // Chrome sometimes stalls; a gentle resume nudge helps.
      if (window.speechSynthesis.paused) {
        try { window.speechSynthesis.resume(); } catch { /* ignore */ }
      }
    } catch {
      setSupported(false);
      setVoiceError('Voice playback is not available in this browser.');
      // Fall back to timed mode for this line.
      const words = line.text.trim().split(/\s+/).filter(Boolean).length;
      const ms = Math.max(1800, Math.round((words / 2.6) * 1000 / settingsRef.current.rate));
      timerRef.current = window.setTimeout(advance, ms);
    }
  }, [cancelSpeech, clearTimer, hasSpeech, onConversationEnd, onLineEnd, onLineStart]);

  const play = useCallback((conv?: Conversation, startIndex = 0) => {
    const target = conv ?? conversationRef.current;
    if (!target) return;
    if (conv) {
      setConversation(conv);
      conversationRef.current = conv;
    }
    setVoiceError(null);
    speakLine(Math.max(0, Math.min(startIndex, target.lines.length - 1)));
  }, [speakLine]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'playing') return;
    pauseIntentRef.current = true;
    clearTimer();
    if (hasSpeech && settingsRef.current.enabled) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // fallback: cancel and remember position
        cancelSpeech();
        pendingResumeRef.current = true;
      }
    }
    setStatus('paused');
    statusRef.current = 'paused';
  }, [cancelSpeech, clearTimer, hasSpeech]);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    pauseIntentRef.current = false;
    if (hasSpeech && settingsRef.current.enabled && !pendingResumeRef.current) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          setStatus('playing');
          statusRef.current = 'playing';
          return;
        }
      } catch {
        // fall through to restart line
      }
    }
    pendingResumeRef.current = false;
    // If speech queue was lost, restart current line.
    speakLine(indexRef.current);
  }, [hasSpeech, speakLine]);

  const stop = useCallback(() => {
    hardStop('idle');
    setIndex(0);
    indexRef.current = 0;
  }, [hardStop]);

  const restart = useCallback(() => {
    const conv = conversationRef.current;
    if (!conv) return;
    hardStop('idle');
    setIndex(0);
    indexRef.current = 0;
    play(conv, 0);
  }, [hardStop, play]);

  const next = useCallback(() => {
    const conv = conversationRef.current;
    if (!conv) return;
    const ni = Math.min(conv.lines.length - 1, indexRef.current + 1);
    hardStop('idle');
    speakLine(ni);
  }, [hardStop, speakLine]);

  const previous = useCallback(() => {
    const conv = conversationRef.current;
    if (!conv) return;
    const pi = Math.max(0, indexRef.current - 1);
    hardStop('idle');
    speakLine(pi);
  }, [hardStop, speakLine]);

  const selectConversation = useCallback((conv: Conversation, autoplay = true) => {
    hardStop('idle');
    setConversation(conv);
    conversationRef.current = conv;
    setIndex(0);
    indexRef.current = 0;
    setVoiceError(null);
    if (autoplay) {
      // Call synchronously to preserve the user-gesture context required by some browsers.
      // hardStop() already cancelled any previous speech.
      play(conv, 0);
    }
  }, [hardStop, play]);

  const goToLine = useCallback((lineIndex: number) => {
    const conv = conversationRef.current;
    if (!conv) return;
    const target = Math.max(0, Math.min(lineIndex, conv.lines.length - 1));
    hardStop('idle');
    speakLine(target);
  }, [hardStop, speakLine]);

  const setVoiceEnabled = useCallback((enabled: boolean) => {
    setSettings((s) => ({ ...s, enabled }));
    settingsRef.current = { ...settingsRef.current, enabled };
    // If toggled while playing, restart current line in the new mode.
    if (statusRef.current === 'playing') {
      const i = indexRef.current;
      hardStop('idle');
      window.setTimeout(() => speakLine(i), 60);
    } else if (statusRef.current === 'paused') {
      // keep position, just update mode; resume will respect it
    }
  }, [hardStop, speakLine]);

  const setRate = useCallback((rate: number) => {
    const r = Math.min(1.4, Math.max(0.7, rate));
    setSettings((s) => ({ ...s, rate: r }));
    settingsRef.current = { ...settingsRef.current, rate: r };
  }, []);

  const setSubtitles = useCallback((subtitles: boolean) => {
    setSettings((s) => ({ ...s, subtitles }));
    settingsRef.current = { ...settingsRef.current, subtitles };
  }, []);

  // Cleanup on unmount / page hide.
  useEffect(() => {
    const handleVisibility = () => {
      // If page is hidden, do not force-stop (user might switch tabs briefly), but
      // when navigating away we stop in cleanup. Keep this minimal.
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      tokenRef.current += 1;
      cancelledRef.current = true;
      clearTimer();
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    };
  }, [clearTimer]);

  // Cancel speech when route changes away / component unmount is handled above.

  const currentLine = useMemo(() => {
    if (!conversation) return null;
    return conversation.lines[index] ?? null;
  }, [conversation, index]);

  const progress = useMemo(() => {
    if (!conversation || conversation.lines.length === 0) return 0;
    return ((index + (status === 'ended' ? 1 : 0)) / conversation.lines.length) * 100;
  }, [conversation, index, status]);

  return {
    conversation,
    index,
    status,
    activeSpeaker,
    currentLine,
    progress,
    supported,
    voiceError,
    settings,
    voices,
    play,
    pause,
    resume,
    stop,
    restart,
    next,
    previous,
    selectConversation,
    goToLine,
    setVoiceEnabled,
    setRate,
    setSubtitles,
  };
}
