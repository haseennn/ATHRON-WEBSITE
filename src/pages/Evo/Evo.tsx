import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bot, Compass, Eye, Handshake, MessageSquare, Radio, Smartphone } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { EvoFigure, type EvoFocus } from '../../components/visual/EvoFigure';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { EVO_CAPABILITIES, EVO_SCENARIO, EVO_STATES, type EvoState } from '../../data/products';
import { scrollToElement } from '../../lib/scrollTo';

const CAPABILITY_ICONS = {
  interaction: MessageSquare,
  awareness: Eye,
  campus: Compass,
  presence: Handshake,
  connected: Radio,
} as const;

const SCENE_FOCUS: Record<string, EvoFocus> = {
  approach: 'perception',
  welcome: 'voice',
  question: 'perception',
  answer: 'voice',
};

const SCENE_STATE: Record<string, EvoState> = {
  approach: 'idle',
  welcome: 'responding',
  question: 'listening',
  answer: 'responding',
};

export default function Evo() {
  const [state, setState] = useState<EvoState>('idle');
  const [scenarioStep, setScenarioStep] = useState(0);

  const activeState = EVO_STATES.find((s) => s.id === state) ?? EVO_STATES[0];
  const step = EVO_SCENARIO[scenarioStep];
  const scenarioFocus = SCENE_FOCUS[step.id] ?? 'intelligence';
  const scenarioState = SCENE_STATE[step.id] ?? 'idle';

  return (
    <div>
      <PageHero
        eyebrow="ATHRON EVO — Physical intelligence"
        title={<>Intelligence, <span className="gold-text">in the real world.</span></>}
        lead="ATHRON EVO is the physical expression of the ATHRON ecosystem — a friendly intelligent presence designed to communicate, perceive, and assist in real spaces."
        aside={
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="pointer-events-none absolute inset-x-[10%] top-[8%] h-[70%] rounded-full bg-gold/[0.10] blur-3xl" />
            <div className="pointer-events-none absolute bottom-[8%] left-[18%] h-24 w-40 rounded-full bg-ice/[0.08] blur-2xl" />
            <Reveal y={18}>
              <div className="panel relative overflow-hidden px-4 py-6 sm:px-8 sm:py-8">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(214,168,75,0.10),transparent_62%)]" />
                <div className="pointer-events-none absolute inset-x-10 bottom-10 h-px bg-gradient-to-r from-transparent via-gold/25 to-transparent" />
                <span className="micro absolute left-5 top-5 text-muted">CONCEPT VISUAL</span>
                <span className="micro absolute right-5 top-5 text-gold">{activeState.status}</span>
                <EvoFigure focus="intelligence" state={state} className="relative z-10 mx-auto max-w-[420px]" />
                <p className="relative z-10 mt-2 text-center font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                  ATHRON EVO • Concept illustration
                </p>
              </div>
            </Reveal>
          </div>
        }
      >
        <button type="button" onClick={() => scrollToElement('evo-presence')} className="btn btn--primary">Explore EVO <ArrowRight size={15} aria-hidden="true" /></button>
        <Link to="/web" className="btn btn--ghost">See ATHRON Web</Link>
      </PageHero>

      {/* Identity / states */}
      <section id="evo-presence" className="section-pad border-b border-gold/10 bg-nearblack/30" aria-labelledby="evo-presence-title">
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Product identity</p>
            <h2 id="evo-presence-title" className="display-lg mt-5 text-balance">
              ATHRON EVO
              <span className="mt-2 block gold-text">Intelligence in the real world.</span>
            </h2>
            <p className="lead mt-6">
              Approachable, curious, and built to feel present. EVO is imagined as a calm physical companion — not a screen on wheels, and not an intimidating machine.
            </p>

            <div className="mt-9">
              <p className="micro text-gold">INTERACTION STATE (CONCEPT)</p>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="EVO interaction state">
                {EVO_STATES.map((item) => {
                  const selected = item.id === state;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setState(item.id)}
                      className={`rounded-full border px-4 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition-all ${
                        selected ? 'border-gold/60 bg-gold/[0.12] text-gold-light' : 'border-white/10 bg-void/40 text-silver hover:border-gold/30 hover:text-chalk'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 border-l border-gold/40 pl-5">
                <p className="font-display text-xl text-chalk">{activeState.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-silver">{activeState.detail}</p>
              </div>
            </div>

            <p className="mt-8 text-xs leading-relaxed text-muted">
              Visual states are interface demonstrations. They do not represent fully autonomous physical behaviour.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { title: 'Approachable', text: 'Designed to feel welcoming in human spaces.' },
                { title: 'Aware', text: 'Built around perception, context, and presence.' },
                { title: 'Connected', text: 'A physical form linked to ATHRON intelligence.' },
              ].map((item, i) => (
                <Reveal key={item.title} delay={i * 0.05}>
                  <div className="panel h-full p-6">
                    <span className="micro text-gold">0{i + 1}</span>
                    <h3 className="mt-4 font-display text-xl text-chalk">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-silver">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.12}>
              <div className="panel mt-4 p-6 sm:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="micro text-gold">PRODUCT VISION</p>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-silver">
                      EVO gives ATHRON a physical presence — so intelligence can meet people where they are, in classrooms, corridors, and connected spaces.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 rounded-sm border border-white/10 bg-void/40 px-4 py-3">
                    <span className="h-2 w-2 rounded-full bg-gold-light animate-breathe" />
                    <span className="font-mono text-[10px] tracking-[0.16em] text-silver uppercase">{activeState.status}</span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="section-pad" aria-labelledby="evo-capabilities-title">
        <div className="shell">
          <SectionHeading
            eyebrow="What EVO is designed to do"
            id="evo-capabilities-title"
            title={<>Useful presence, <span className="gold-text">built with care.</span></>}
            lead="A small set of capabilities that define EVO's role as a real-world ATHRON companion."
          />
          <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {EVO_CAPABILITIES.map((cap, i) => {
              const Icon = CAPABILITY_ICONS[cap.id as keyof typeof CAPABILITY_ICONS] ?? Bot;
              return (
                <Reveal key={cap.id} delay={i * 0.04}>
                  <div className="panel h-full p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/25 bg-gold/[0.06] text-gold-light">
                        <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">{cap.status}</span>
                    </div>
                    <h3 className="mt-5 font-display text-lg leading-snug text-chalk">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-silver">{cap.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 max-w-2xl text-xs leading-relaxed text-muted">
            Capability labels indicate concept and planned direction. No autonomous navigation, speech recognition, or physical deployment is claimed as operational on this website.
          </p>
        </div>
      </section>

      {/* Campus scenario */}
      <section className="section-pad border-y border-gold/10 bg-nearblack/35" aria-labelledby="evo-scenario-title">
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Campus scenario</p>
            <h2 id="evo-scenario-title" className="display-lg mt-5 text-balance">
              A helpful presence, <span className="gold-text">right where it's needed.</span>
            </h2>
            <p className="lead mt-6">
              A simple example of how EVO could support students and visitors in a campus environment. This scenario uses fictional information.
            </p>

            <div className="mt-9 space-y-2" role="radiogroup" aria-label="Campus scenario steps">
              {EVO_SCENARIO.map((item, index) => {
                const selected = index === scenarioStep;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setScenarioStep(index)}
                    className={`flex w-full items-center gap-4 rounded-sm border px-4 py-3.5 text-left transition-all ${
                      selected ? 'border-gold/55 bg-gold/[0.10] text-chalk' : 'border-white/10 bg-void/40 text-silver hover:border-gold/30 hover:text-chalk'
                    }`}
                  >
                    <span className={`font-mono text-[10px] tracking-[0.16em] ${selected ? 'text-gold' : 'text-muted'}`}>0{index + 1}</span>
                    <span className="font-display text-sm">{item.caption}</span>
                    <span className="ml-auto font-mono text-[9px] tracking-[0.12em] text-muted uppercase">{item.speaker}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="panel overflow-hidden p-6 sm:p-8">
              <div className="grid gap-6 md:grid-cols-[0.95fr_1.05fr] md:items-end">
                <div className="relative">
                  <div className="pointer-events-none absolute inset-x-8 top-10 h-40 rounded-full bg-gold/[0.08] blur-3xl" />
                  <span className="micro text-muted">SCENARIO VISUAL (CONCEPT)</span>
                  <EvoFigure focus={scenarioFocus} state={scenarioState} interactive={false} className="relative z-10 mx-auto mt-4 max-w-[320px]" />
                </div>
                <div className="flex flex-col justify-end">
                  <div className="rounded-sm border border-white/10 bg-void/55 p-5">
                    <p className="micro text-gold">CAMPUS DEMO • FICTIONAL</p>
                    <div className="mt-5 space-y-4">
                      <div className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${step.speaker === 'student' ? 'ml-auto rounded-br-sm border border-electric/30 bg-electric/12 text-chalk' : 'rounded-bl-sm border border-gold/25 bg-graphite/80 text-chalk'}`}>
                        <p className={`mb-1 font-mono text-[9px] tracking-[0.14em] uppercase ${step.speaker === 'student' ? 'text-ice' : 'text-gold'}`}>
                          {step.speaker === 'student' ? 'Student' : 'ATHRON EVO'}
                        </p>
                        {step.text}
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-graphite/40 p-4">
                        <p className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">Context</p>
                        <p className="mt-2 text-sm leading-relaxed text-silver">
                          {step.id === 'approach' && 'EVO is positioned at a campus help point, ready to welcome visitors.'}
                          {step.id === 'welcome' && 'A friendly greeting opens the interaction in a natural way.'}
                          {step.id === 'question' && 'The student asks for a location. The request is shown as a simple example.'}
                          {step.id === 'answer' && 'EVO responds with clear directions. Location details are fictional for this demonstration.'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Concept scenario only. It illustrates intended use, not a deployed campus navigation system.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ecosystem connection */}
      <section className="section-pad" aria-labelledby="evo-ecosystem-title">
        <div className="shell grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="One connected system"
              id="evo-ecosystem-title"
              title={<>The physical side of <span className="gold-text">ATHRON.</span></>}
              lead="ATHRON Web and ATHRON EVO are different expressions of the same intelligence ecosystem — one in your pocket, one in the room."
            />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/web" className="btn btn--ghost"><Smartphone size={15} aria-hidden="true" /> Explore ATHRON Web</Link>
              <Link to="/intelligence" className="btn btn--primary">ATHRON Intelligence <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <div className="panel overflow-hidden p-6 sm:p-10">
                <p className="micro text-gold">DIGITAL → INTELLIGENCE → PHYSICAL</p>
                <div className="mt-8 grid items-center gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
                  <div className="flex flex-col items-center rounded-sm border border-ice/20 bg-void/50 p-5 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ice/30 bg-ice/[0.07] text-ice">
                      <Smartphone size={20} aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-display text-base text-chalk">ATHRON Web</p>
                    <p className="mt-1 text-xs text-muted">Digital companion</p>
                  </div>
                  <div className="flex items-center justify-center gap-2 md:flex-col">
                    <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-b" />
                    <span className="font-mono text-[10px] text-gold/70">↔</span>
                    <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-t" />
                  </div>
                  <div className="flex flex-col items-center rounded-sm border border-gold/30 bg-gold/[0.05] p-6 text-center shadow-[0_0_40px_rgba(214,168,75,0.06)]">
                    <AthronSymbol size={56} animated />
                    <p className="mt-4 font-display text-base text-chalk">ATHRON Intelligence</p>
                    <p className="mt-1 text-xs text-muted">Shared core</p>
                  </div>
                  <div className="flex items-center justify-center gap-2 md:flex-col">
                    <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-b" />
                    <span className="font-mono text-[10px] text-gold/70">↔</span>
                    <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/60 md:h-10 md:w-px md:bg-gradient-to-t" />
                  </div>
                  <div className="flex flex-col items-center rounded-sm border border-gold/20 bg-void/50 p-5 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/30 bg-gold/[0.07] text-gold-light">
                      <Bot size={20} aria-hidden="true" />
                    </span>
                    <p className="mt-4 font-display text-base text-chalk">ATHRON EVO</p>
                    <p className="mt-1 text-xs text-muted">Physical presence</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Development status */}
      <section className="section-pad border-y border-gold/10 bg-nearblack/35" aria-labelledby="evo-status-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Development transparency"
            id="evo-status-title"
            title={<>Ambitious vision, <span className="gold-text">honest progress.</span></>}
            lead="ATHRON EVO is being developed in stages. This page separates concept presentation from working reality."
            align="center"
          />
          <div className="mx-auto mt-14 grid max-w-5xl gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Current prototype', status: 'In progress', text: 'EVO exists as an early-stage product concept and prototype direction, represented here through concept visuals.', tone: 'gold' },
              { label: 'Working demonstrations', status: 'On this page', text: 'Interactive visual states and a fictional campus scenario demonstrate intended interaction flows.', tone: 'ice' },
              { label: 'In development', status: 'Planned', text: 'Interaction design, perception, and connected-system behaviour are active areas of product development.', tone: 'muted' },
              { label: 'Long-term vision', status: 'Vision', text: 'A reliable physical assistant that brings ATHRON intelligence into real environments with natural presence.', tone: 'muted' },
            ].map((item, i) => (
              <Reveal key={item.label} delay={i * 0.04}>
                <div className="panel h-full p-6">
                  <p className={`font-mono text-[9px] tracking-[0.16em] uppercase ${item.tone === 'gold' ? 'text-gold-light' : item.tone === 'ice' ? 'text-ice' : 'text-muted'}`}>{item.status}</p>
                  <h3 className="mt-4 font-display text-lg text-chalk">{item.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-silver">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="evo-cta-title">
        <div className="shell mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Both forms, one centre</p>
          <h2 id="evo-cta-title" className="display-lg mt-6">Digital reach. <span className="gold-text">Physical presence.</span></h2>
          <p className="lead mx-auto mt-6">
            Explore the digital companion, or see the intelligence that connects the whole system.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/web" className="btn btn--primary">Explore ATHRON Web <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link to="/intelligence" className="btn btn--ghost">ATHRON Intelligence</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
