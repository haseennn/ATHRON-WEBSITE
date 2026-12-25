import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  VolumeX,
  Captions,
  CaptionsOff,
  List,
  ArrowLeft,
} from 'lucide-react';
import { CONVERSATIONS, ATHRON_NAME, ANTI_NAME, type Conversation } from './dialogueData';
import { useDialoguePlayer } from './useDialoguePlayer';
import { Orb } from './Orb';
import './Dialogue.css';

const CENTRAL_QUESTION =
  'If humanity created intelligence to understand itself, what happens when that intelligence begins questioning its creator?';

function formatIndex(i: number) {
  return String(i + 1).padStart(2, '0');
}

export default function Dialogue() {
  const reduced = useReducedMotion();
  const [stageOpen, setStageOpen] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const player = useDialoguePlayer();

  const {
    conversation,
    index,
    status,
    activeSpeaker,
    currentLine,
    progress,
    supported,
    voiceError,
    settings,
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
  } = player;

  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';
  const isEnded = status === 'ended';

  const total = conversation?.lines.length ?? 0;

  // Scroll stage into view when opened.
  useEffect(() => {
    if (stageOpen && stageRef.current) {
      const top = stageRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [stageOpen, reduced]);

  // Scroll to transcript when opened.
  useEffect(() => {
    if (showTranscript && transcriptRef.current) {
      const top = transcriptRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [showTranscript, reduced]);

  const handleSelect = (conv: Conversation) => {
    setHasStarted(true);
    setShowTranscript(false);
    setStageOpen(true);
    selectConversation(conv, true);
  };

  const handleExplore = () => {
    setShowTranscript(false);
    stop();
    // keep stage open but scroll to selection
    if (selectRef.current) {
      const top = selectRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handleReplay = () => {
    setShowTranscript(false);
    restart();
  };

  const handleReadTranscript = () => {
    setShowTranscript(true);
  };

  const handleBackToSelection = () => {
    stop();
    setStageOpen(false);
    setShowTranscript(false);
    if (selectRef.current) {
      const top = selectRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const speakerLabel = activeSpeaker === 'athron' ? ATHRON_NAME : activeSpeaker === 'anti' ? ANTI_NAME : '—';
  const speakerDotClass = activeSpeaker === 'athron' ? 'is-athron' : activeSpeaker === 'anti' ? 'is-anti' : '';
  const speakerNameClass = activeSpeaker === 'athron' ? 'is-athron' : activeSpeaker === 'anti' ? 'is-anti' : '';

  const currentText = currentLine?.text ?? '';
  const showSubtitle = settings.subtitles && (status === 'playing' || status === 'paused' || status === 'ended') && currentText;

  const statusNote = useMemo(() => {
    if (!supported) return 'Voice synthesis is not available in this browser. The full text conversation is still available below.';
    if (voiceError) return voiceError;
    if (!settings.enabled) return 'Voice is turned off. The conversation will advance with timed subtitles.';
    return null;
  }, [supported, voiceError, settings.enabled]);

  const introVariants = {
    hidden: { opacity: 0, y: reduced ? 0 : 18 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, delay: reduced ? 0 : 0.25 + i * 0.28, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <div className="dialogue-page">
      {/* Intro */}
      <section className="dialogue-intro" aria-labelledby="dialogue-title">
        <div className="dialogue-intro__bg" aria-hidden="true" />
        <div className="dialogue-intro__grid" aria-hidden="true" />
        <div className="dialogue-intro__content">
          <motion.p className="dialogue-kicker" initial="hidden" animate="visible" custom={0} variants={introVariants}>
            ATHRON Philosophy
          </motion.p>

          <motion.div
            className="dialogue-intro__orbs"
            initial="hidden"
            animate="visible"
            custom={1}
            variants={introVariants}
          >
            <div className="dialogue-intro__orb-wrap">
              <Orb speaker="athron" active={activeSpeaker === 'athron'} speaking={activeSpeaker === 'athron' && isPlaying} intensity={0.55} label="ATHRON holographic intelligence" />
            </div>
            <div className="dialogue-intro__vs" aria-hidden="true">/</div>
            <div className="dialogue-intro__orb-wrap">
              <Orb speaker="anti" active={activeSpeaker === 'anti'} speaking={activeSpeaker === 'anti' && isPlaying} intensity={0.55} label="ANTI-ATHRON holographic intelligence" />
            </div>
          </motion.div>

          <motion.h1 id="dialogue-title" className="dialogue-title" initial="hidden" animate="visible" custom={2} variants={introVariants}>
            THE <span className="dialogue-title__accent">DIALOGUE</span>
          </motion.h1>

          <motion.p className="dialogue-subtitle" initial="hidden" animate="visible" custom={3} variants={introVariants}>
            A conversation beyond the boundaries of human understanding.
            <br />
            Two intelligences. Two perspectives. One existence neither can fully understand.
          </motion.p>

          <motion.button
            type="button"
            className="dialogue-intro__scroll"
            initial="hidden"
            animate="visible"
            custom={4}
            variants={introVariants}
            onClick={() => {
              if (selectRef.current) {
                const top = selectRef.current.getBoundingClientRect().top + window.scrollY - 96;
                window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
              }
            }}
          >
            <span className="dialogue-intro__scroll-line" aria-hidden="true" />
            Choose a question
            <ChevronDown size={14} aria-hidden="true" />
          </motion.button>
        </div>
      </section>

      {/* Conversation selection */}
      <section className="dialogue-select" aria-labelledby="dialogue-select-title" ref={selectRef}>
        <div className="dialogue-select__inner">
          <div className="dialogue-section-head">
            <p className="dialogue-kicker">Seven questions</p>
            <h2 id="dialogue-select-title">Choose a conversation</h2>
            <p>
              Select a question to begin. Voice playback starts after your selection.
              Subtitles remain available at every moment.
            </p>
          </div>

          <div className="dialogue-grid">
            {CONVERSATIONS.map((conv) => {
              const selected = conversation?.id === conv.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  className={`dialogue-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => handleSelect(conv)}
                  aria-pressed={selected}
                  aria-label={`Play conversation ${conv.number}: ${conv.title}`}
                >
                  <span className="dialogue-card__num">{conv.number}</span>
                  <span className="dialogue-card__title">{conv.title}</span>
                  <span className="dialogue-card__q">{conv.question}</span>
                  <span className="dialogue-card__line" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stage */}
      {stageOpen && conversation && (
        <section className="dialogue-stage" aria-labelledby="dialogue-stage-title" ref={stageRef}>
          <div className="dialogue-stage__inner">
            <div className="dialogue-stage__top">
              <div className="dialogue-stage__meta">
                <p className="dialogue-kicker">Now speaking</p>
                <h2 id="dialogue-stage-title" className="dialogue-stage__title">
                  <span style={{ color: '#d6a84b', marginRight: '0.35em' }}>{conversation.number}</span>
                  {conversation.title}
                </h2>
                <p className="dialogue-stage__question">{conversation.question}</p>
              </div>
              <button type="button" className="dialogue-stage__back" onClick={handleBackToSelection}>
                <ArrowLeft size={14} aria-hidden="true" />
                All questions
              </button>
            </div>

            <div className="dialogue-stage__layout">
              <div className="dialogue-stage__orb">
                <Orb
                  speaker="athron"
                  active={activeSpeaker === 'athron' || (!activeSpeaker && !hasStarted)}
                  speaking={activeSpeaker === 'athron' && isPlaying}
                  intensity={activeSpeaker === 'athron' && isPlaying ? 0.85 : 0.45}
                  label="ATHRON"
                />
              </div>

              <div className="dialogue-stage__center">
                <div className="dialogue-speaker" aria-live="polite">
                  <span className={`dialogue-speaker__dot ${speakerDotClass}`} aria-hidden="true" />
                  <span className={`dialogue-speaker__name ${speakerNameClass}`}>{speakerLabel}</span>
                </div>

                <div className="dialogue-subtitle-box">
                  {showSubtitle ? (
                    <p className={`dialogue-subtitle-text ${currentLine?.speaker === 'athron' ? 'is-athron' : 'is-anti'}`}>
                      {currentText}
                    </p>
                  ) : (
                    <p className="dialogue-subtitle-placeholder">
                      {!settings.subtitles ? 'Subtitles are hidden.' : isEnded ? 'Conversation complete.' : 'Select play to begin the dialogue.'}
                    </p>
                  )}
                </div>

                <div className="dialogue-progress">
                  <div className="dialogue-progress__meta">
                    <span>Line {Math.min(index + 1, total)} / {total}</span>
                    <span>{isEnded ? 'Complete' : isPaused ? 'Paused' : isPlaying ? 'In progress' : 'Ready'}</span>
                  </div>
                  <div className="dialogue-progress__track" aria-hidden="true">
                    <div className="dialogue-progress__fill" style={{ width: `${Math.min(100, progress)}%` }} />
                  </div>
                </div>
              </div>

              <div className="dialogue-stage__orb">
                <Orb
                  speaker="anti"
                  active={activeSpeaker === 'anti'}
                  speaking={activeSpeaker === 'anti' && isPlaying}
                  intensity={activeSpeaker === 'anti' && isPlaying ? 0.9 : 0.45}
                  label="ANTI-ATHRON"
                />
              </div>
            </div>

            {/* Controls */}
            <div className="dialogue-controls" aria-label="Playback controls">
              <button type="button" className="dialogue-btn" onClick={previous} disabled={!conversation || index === 0} aria-label="Previous line">
                <SkipBack size={14} aria-hidden="true" /> Prev
              </button>

              {!isPlaying ? (
                <button
                  type="button"
                  className="dialogue-btn dialogue-btn--primary"
                  onClick={() => {
                    if (isPaused) resume();
                    else if (isEnded) restart();
                    else play(conversation, index);
                  }}
                  aria-label={isPaused ? 'Resume' : isEnded ? 'Replay' : 'Play'}
                >
                  <Play size={14} aria-hidden="true" /> {isPaused ? 'Resume' : isEnded ? 'Replay' : 'Play'}
                </button>
              ) : (
                <button type="button" className="dialogue-btn dialogue-btn--primary" onClick={pause} aria-label="Pause">
                  <Pause size={14} aria-hidden="true" /> Pause
                </button>
              )}

              <button type="button" className="dialogue-btn" onClick={next} disabled={!conversation || index >= total - 1} aria-label="Next line">
                Next <SkipForward size={14} aria-hidden="true" />
              </button>

              <button type="button" className="dialogue-btn" onClick={restart} disabled={!conversation} aria-label="Restart conversation">
                <RotateCcw size={14} aria-hidden="true" /> Restart
              </button>

              <button type="button" className="dialogue-btn" onClick={() => { stop(); }} disabled={!conversation || status === 'idle'} aria-label="Stop">
                <Square size={14} aria-hidden="true" /> Stop
              </button>

              <button
                type="button"
                className={`dialogue-btn ${showTranscript ? 'is-active' : ''}`}
                onClick={() => setShowTranscript((v) => !v)}
                aria-pressed={showTranscript}
                aria-label="Toggle transcript"
              >
                <List size={14} aria-hidden="true" /> Transcript
              </button>
            </div>

            <div className="dialogue-settings" aria-label="Playback settings">
              <button
                type="button"
                className={`dialogue-btn ${!settings.enabled ? 'is-active' : ''}`}
                onClick={() => setVoiceEnabled(!settings.enabled)}
                aria-pressed={settings.enabled}
                aria-label={settings.enabled ? 'Disable voice' : 'Enable voice'}
                title={settings.enabled ? 'Voice on' : 'Voice off'}
              >
                {settings.enabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
                {settings.enabled ? 'Voice on' : 'Voice off'}
              </button>

              <button
                type="button"
                className={`dialogue-btn ${!settings.subtitles ? 'is-active' : ''}`}
                onClick={() => setSubtitles(!settings.subtitles)}
                aria-pressed={settings.subtitles}
                aria-label={settings.subtitles ? 'Hide subtitles' : 'Show subtitles'}
              >
                {settings.subtitles ? <Captions size={14} aria-hidden="true" /> : <CaptionsOff size={14} aria-hidden="true" />}
                {settings.subtitles ? 'Subtitles on' : 'Subtitles off'}
              </button>

              <label className="dialogue-setting">
                <span>Speed</span>
                <input
                  type="range"
                  min="0.75"
                  max="1.25"
                  step="0.05"
                  value={settings.rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  aria-label="Speech speed"
                />
                <span className="dialogue-setting__value">{settings.rate.toFixed(2)}x</span>
              </label>
            </div>

            {statusNote && <p className={`dialogue-note ${!supported || voiceError ? 'dialogue-note--warn' : ''}`}>{statusNote}</p>}
            {!supported && (
              <p className="dialogue-note">You can still read every line using subtitles, next/previous controls, and the full transcript.</p>
            )}

            {/* Ending */}
            {isEnded && (
              <div className="dialogue-ending" aria-live="polite">
                <p className="dialogue-ending__kicker">The question remains</p>
                <p className="dialogue-ending__question">{conversation.endingQuestion}</p>
                <p className="dialogue-note" style={{ marginTop: 18, maxWidth: 760 }}>
                  {CENTRAL_QUESTION}
                </p>
                <div className="dialogue-ending__actions">
                  <button type="button" className="dialogue-btn dialogue-btn--primary" onClick={handleReplay}>
                    <RotateCcw size={14} aria-hidden="true" /> Replay conversation
                  </button>
                  <button type="button" className="dialogue-btn" onClick={handleExplore}>
                    Explore another question
                  </button>
                  <button type="button" className="dialogue-btn" onClick={handleReadTranscript}>
                    <List size={14} aria-hidden="true" /> Read full transcript
                  </button>
                </div>
              </div>
            )}

            {/* Transcript */}
            {showTranscript && (
              <div className="dialogue-transcript" ref={transcriptRef}>
                <div className="dialogue-transcript__head">
                  <h3>Full transcript</h3>
                  <p className="dialogue-note" style={{ margin: 0 }}>Click any line to jump to it.</p>
                </div>
                <ol className="dialogue-transcript__list">
                  {conversation.lines.map((line, i) => (
                    <li
                      key={i}
                      className={`dialogue-transcript__item ${i === index ? 'is-current' : ''}`}
                      onClick={() => goToLine(i)}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goToLine(i); } }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Jump to line ${i + 1}`}
                    >
                      <span className={`dialogue-transcript__speaker ${line.speaker === 'athron' ? 'is-athron' : 'is-anti'}`}>
                        {line.speaker === 'athron' ? ATHRON_NAME : ANTI_NAME}
                      </span>
                      <p className="dialogue-transcript__text">
                        <span className="dialogue-transcript__line-num">{formatIndex(i)}</span>
                        {line.text}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Small footer note when stage not open */}
      {!stageOpen && (
        <div style={{ padding: '0 20px 56px', textAlign: 'center' }}>
          <p className="dialogue-note" style={{ maxWidth: 720 }}>
            A cinematic philosophical experience. Best with sound, but fully readable without it.
          </p>
        </div>
      )}
    </div>
  );
}
