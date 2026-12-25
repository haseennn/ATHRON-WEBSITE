import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, RotateCcw, SkipForward, Volume2, VolumeX, Captions } from 'lucide-react';
import { AmbientField } from '../../components/visual/AmbientField';
import { NeuralCore, type NeuralCoreHandle } from '../../components/three/NeuralCore';
import { EcosystemDiagram } from '../../components/visual/EcosystemDiagram';
import { PhoneMockup } from '../../components/visual/PhoneMockup';
import { EvoFigure } from '../../components/visual/EvoFigure';
import { Reveal } from '../../components/animation/Reveal';
import { useScrollScene } from '../../hooks/useScrollScene';
import { scrollToElement } from '../../lib/scrollTo';
import { useAthronIntro } from '../../hooks/useAthronIntro';

export default function Home() {
  const scope = useRef<HTMLDivElement>(null);
  const coreRef = useRef<NeuralCoreHandle>(null);
  useScrollScene(scope);

  const intro = useAthronIntro();
  const {
    phase,
    activeSegment,
    revealedText,
    isMuted,
    subtitlesEnabled,
    statusLabel,
    supported,
    activateFromUser,
    replay,
    skip,
    toggleMute,
    toggleSubtitles,
  } = intro;

  // Drive the WebGL/static core visual state.
  useEffect(() => {
    const mode =
      phase === 'speaking'
        ? 'speaking'
        : phase === 'awakening'
          ? 'awakening'
          : phase === 'blocked'
            ? 'awaiting'
            : 'idle';
    coreRef.current?.setVoiceMode(mode);
  }, [phase]);

  // Subtle "speaking energy" modulation from revealed text progression.
  useEffect(() => {
    if (phase !== 'speaking' || !activeSegment) {
      coreRef.current?.setVoiceEnergy(0);
      return;
    }
    const ratio = activeSegment.text.length > 0 ? revealedText.length / activeSegment.text.length : 0;
    // Base energy plus a gentle variation based on character cadence.
    const energy = 0.35 + Math.min(0.65, ratio * 0.6 + (revealedText.length % 12) * 0.01);
    coreRef.current?.setVoiceEnergy(energy);
  }, [phase, activeSegment, revealedText]);

  const showSubtitles = subtitlesEnabled && (phase === 'speaking' || phase === 'awakening') && !!activeSegment;
  const showSkip = phase === 'speaking' || phase === 'awakening';
  const showReplay = phase === 'completed' || phase === 'blocked' || phase === 'unsupported' || phase === 'idle';
  const showActivate = phase === 'blocked';
  const showStatus = phase !== 'idle' || statusLabel === 'ATHRON ONLINE';

  return (
    <div ref={scope}>
      {/* 1. Hero */}
      <section
        className="relative min-h-[calc(100svh-72px)] overflow-hidden border-b border-gold/10"
        aria-labelledby="home-title"
      >
        <AmbientField />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_68%_48%,rgba(22,123,255,0.12),transparent_72%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_45%_at_68%_52%,rgba(214,168,75,0.14),transparent_70%)]" />

        <div className="shell relative grid min-h-[calc(100svh-72px)] items-center gap-8 py-14 lg:grid-cols-12 lg:py-10">
          <div className="relative z-10 lg:col-span-5" data-parallax="14">
            <p className="eyebrow">
              <span className="text-chalk/90">ATHRON</span>
              <span className="mx-3 text-gold/40">/</span>
              <span>INTELLIGENCE SYSTEM</span>
            </p>
            <h1 id="home-title" className="display-xl mt-8 text-balance">
              One intelligence.
              <br />
              <span className="gold-text">Infinite possibilities.</span>
            </h1>
            <p className="mt-8 max-w-sm font-display text-lg tracking-[0.01em] text-silver/90 sm:text-xl">
              An evolving intelligence ecosystem.
            </p>
            <div className="mt-12">
              <button
                type="button"
                onClick={() => scrollToElement('ecosystem')}
                className="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.24em] text-muted uppercase transition-colors hover:text-gold"
                aria-label="Scroll to the ecosystem section"
              >
                <span className="h-px w-8 bg-gold/50 transition-all duration-300 group-hover:w-12 group-hover:bg-gold" />
                Discover
              </button>
            </div>
          </div>

          <div className="relative lg:col-span-7" data-parallax="-18">
            <div className="relative mx-auto aspect-square w-full max-w-[min(72vw,520px)] sm:max-w-[560px] lg:max-w-[720px]">
              <div className="pointer-events-none absolute inset-[12%] rounded-full bg-electric/10 blur-3xl" />
              <div className="pointer-events-none absolute inset-[20%] rounded-full bg-gold/10 blur-2xl" />
              <NeuralCore
                ref={coreRef}
                className="h-full w-full"
                label="ATHRON neural intelligence core - interactive"
                voiceMode={
                  phase === 'speaking'
                    ? 'speaking'
                    : phase === 'awakening'
                      ? 'awakening'
                      : phase === 'blocked'
                        ? 'awaiting'
                        : 'idle'
                }
              />
              {showActivate && (
                <button
                  type="button"
                  onClick={activateFromUser}
                  className="absolute inset-[10%] z-20 rounded-full"
                  aria-label="Activate ATHRON voice introduction"
                >
                  <span className="sr-only">Activate ATHRON voice introduction</span>
                </button>
              )}
            </div>

            {/* Intro overlay: status, subtitles, controls */}
            <div className="relative z-10 mx-auto mt-2 flex w-full max-w-[560px] flex-col items-center px-2 text-center sm:mt-0">
              <div className="min-h-[1.25rem]">
                {showStatus && (
                  <p
                    className={`font-mono text-[10px] tracking-[0.24em] uppercase transition-colors duration-500 ${
                      phase === 'speaking'
                        ? 'text-gold-light/90'
                        : phase === 'awakening'
                          ? 'text-ice/80'
                          : phase === 'blocked'
                            ? 'text-gold/80'
                            : phase === 'completed'
                              ? 'text-gold/85'
                              : 'text-muted'
                    }`}
                    aria-live="polite"
                  >
                    <span className="mr-2 inline-block h-1 w-1 rounded-full bg-current align-middle opacity-80" />
                    {statusLabel}
                  </p>
                )}
              </div>

              <div className="mt-4 min-h-[4.5rem] w-full sm:min-h-[4rem]">
                {showSubtitles ? (
                  <p
                    key={activeSegment?.id}
                    className="athron-subtitle font-display text-[15px] leading-relaxed tracking-[0.01em] text-chalk/90 sm:text-lg"
                    aria-live="polite"
                  >
                    {revealedText}
                    <span className="athron-subtitle-caret" aria-hidden="true" />
                  </p>
                ) : phase === 'blocked' ? (
                  <div className="flex flex-col items-center gap-2">
                    <p className="font-mono text-[10px] tracking-[0.22em] text-gold/85 uppercase">
                      Tap to activate voice
                    </p>
                    <p className="font-display text-[15px] leading-relaxed tracking-[0.01em] text-silver/90 sm:text-lg">
                      ATHRON is ready.{' '}
                      <button
                        type="button"
                        onClick={activateFromUser}
                        className="text-gold-light underline decoration-gold/30 underline-offset-4 transition-colors hover:text-gold"
                      >
                        Tap to activate voice.
                      </button>
                    </p>
                  </div>
                ) : phase === 'unsupported' ? (
                  <p className="font-mono text-[11px] tracking-[0.08em] text-muted">
                    Voice introduction is not supported on this browser.
                  </p>
                ) : phase === 'completed' ? (
                  <p className="font-mono text-[11px] tracking-[0.12em] text-muted/90 uppercase">
                    Introduction complete
                  </p>
                ) : (
                  <p className="font-mono text-[11px] tracking-[0.12em] text-transparent select-none" aria-hidden="true">
                    &nbsp;
                  </p>
                )}
              </div>

              <div className="mt-3 flex min-h-[2.25rem] flex-wrap items-center justify-center gap-2 sm:gap-3">
                {showSkip && (
                  <button
                    type="button"
                    onClick={skip}
                    className="athron-voice-btn"
                    aria-label="Skip introduction"
                    title="Skip introduction"
                  >
                    <SkipForward size={14} aria-hidden="true" />
                    <span>Skip</span>
                  </button>
                )}

                {showReplay && supported && (
                  <button
                    type="button"
                    onClick={replay}
                    className="athron-voice-btn"
                    aria-label="Replay introduction"
                    title="Replay introduction"
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                )}

                {supported && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="athron-voice-btn"
                    aria-label={isMuted ? 'Unmute ATHRON voice' : 'Mute ATHRON voice'}
                    aria-pressed={isMuted}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
                    <span>{isMuted ? 'Muted' : 'Sound'}</span>
                  </button>
                )}

                {supported && (
                  <button
                    type="button"
                    onClick={toggleSubtitles}
                    className="athron-voice-btn"
                    aria-label={subtitlesEnabled ? 'Hide subtitles' : 'Show subtitles'}
                    aria-pressed={subtitlesEnabled}
                    title={subtitlesEnabled ? 'Hide subtitles' : 'Show subtitles'}
                  >
                    <Captions size={14} aria-hidden="true" />
                    <span>{subtitlesEnabled ? 'Captions' : 'Captions off'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      </section>

      {/* 2. The ecosystem */}
      <section
        id="ecosystem"
        className="section-pad relative overflow-hidden"
        aria-labelledby="ecosystem-title"
      >
        <div className="pointer-events-none absolute left-1/2 top-0 h-px w-[min(72rem,90vw)] -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
        <div className="shell">
          <Reveal>
            <div className="max-w-2xl">
              <p className="eyebrow">The ecosystem</p>
              <h2 id="ecosystem-title" className="display-lg mt-6 text-balance">
                Beyond the <span className="gold-text">screen.</span>
              </h2>
            </div>
          </Reveal>

          <div className="mt-16 grid gap-6 lg:grid-cols-2 lg:gap-8">
            <Reveal className="min-w-0">
              <Link
                to="/web"
                className="panel group relative flex h-full min-w-0 flex-col overflow-hidden p-7 sm:p-10"
                aria-label="Explore ATHRON Web"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-electric/12 blur-3xl transition-transform duration-700 group-hover:scale-110" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ice/35 to-transparent" />
                <div className="relative flex items-start justify-between gap-6">
                  <div>
                    <p className="micro text-ice">DIGITAL</p>
                    <h3 className="mt-4 font-display text-4xl tracking-[0.03em] text-chalk sm:text-5xl">
                      ATHRON <span className="text-ice">Web</span>
                    </h3>
                    <p className="mt-5 max-w-xs font-display text-lg text-silver sm:text-xl">
                      Intelligence in your pocket.
                    </p>
                  </div>
                  <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-muted transition-all duration-300 group-hover:border-ice/40 group-hover:text-ice">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>

                <div className="relative mt-10 flex flex-1 items-end justify-center pb-2">
                  <div className="origin-bottom scale-[0.88] sm:scale-100">
                    <PhoneMockup screen="conversation" />
                  </div>
                </div>
              </Link>
            </Reveal>

            <Reveal delay={0.08} className="min-w-0">
              <Link
                to="/evo"
                className="panel group relative flex h-full min-w-0 flex-col overflow-hidden p-7 sm:p-10"
                aria-label="Meet ATHRON EVO"
              >
                <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-gold/12 blur-3xl transition-transform duration-700 group-hover:scale-110" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
                <div className="relative flex items-start justify-between gap-6">
                  <div>
                    <p className="micro text-gold">PHYSICAL</p>
                    <h3 className="mt-4 font-display text-4xl tracking-[0.03em] text-chalk sm:text-5xl">
                      ATHRON <span className="gold-text">EVO</span>
                    </h3>
                    <p className="mt-5 max-w-xs font-display text-lg text-silver sm:text-xl">
                      Intelligence in the real world.
                    </p>
                  </div>
                  <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 text-muted transition-all duration-300 group-hover:border-gold/40 group-hover:text-gold">
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </div>

                <div className="relative mt-10 flex flex-1 items-end justify-center">
                  <EvoFigure focus="intelligence" interactive={false} className="w-full max-w-[340px]" />
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Connected intelligence */}
      <section
        className="section-pad relative overflow-hidden border-y border-gold/10 bg-nearblack/35"
        aria-labelledby="connected-title"
      >
        <AmbientField />
        <div className="shell relative">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow justify-center">Connected intelligence</p>
              <h2 id="connected-title" className="display-lg mt-6 text-balance">
                One connected <span className="gold-text">ecosystem.</span>
              </h2>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mx-auto mt-14 max-w-5xl">
              <EcosystemDiagram />
            </div>
          </Reveal>

          <Reveal delay={0.14}>
            <div className="mx-auto mt-10 flex max-w-3xl items-center justify-center gap-6 font-mono text-[10px] tracking-[0.2em] text-muted uppercase sm:gap-10">
              <span className="text-ice">ATHRON Web</span>
              <span className="h-px flex-1 bg-gradient-to-r from-ice/40 via-gold/50 to-gold/40" />
              <span className="text-gold">One Core</span>
              <span className="h-px flex-1 bg-gradient-to-r from-gold/40 via-gold/50 to-ice/40" />
              <span className="text-gold-light">ATHRON EVO</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Philosophy */}
      <section
        id="vision"
        className="relative flex min-h-[72svh] items-center overflow-hidden"
        aria-labelledby="philosophy-title"
      >
        <div className="absolute inset-0 bg-void" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_55%_at_50%_50%,rgba(214,168,75,0.13),transparent_72%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_30%_30%_at_50%_50%,rgba(22,123,255,0.08),transparent_70%)]" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(70vw,38rem)] w-[min(70vw,38rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(52vw,28rem)] w-[min(52vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(34vw,18rem)] w-[min(34vw,18rem)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-electric/10" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

        <div className="shell relative py-24 text-center">
          <Reveal>
            <p className="eyebrow justify-center">Philosophy</p>
            <h2
              id="philosophy-title"
              className="mx-auto mt-8 max-w-4xl font-display text-5xl leading-[0.95] tracking-[0.02em] text-chalk sm:text-7xl lg:text-8xl"
            >
              Built to <span className="gold-text">evolve.</span>
            </h2>
          </Reveal>
        </div>
      </section>

      {/* 5. Closing */}
      <section className="section-pad relative overflow-hidden" aria-labelledby="closing-title">
        <AmbientField />
        <div className="shell relative mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="eyebrow justify-center">ATHRON</p>
            <h2 id="closing-title" className="display-lg mt-7 text-balance">
              The future is <span className="gold-text">taking shape.</span>
            </h2>
            <div className="mt-10">
              <Link to="/intelligence" className="btn btn--primary">
                Explore ATHRON <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
