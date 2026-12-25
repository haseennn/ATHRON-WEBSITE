import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bot } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { EvoFigure, type EvoFocus } from '../../components/visual/EvoFigure';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { EVO_ENVIRONMENTS, EVO_HIGHLIGHTS } from '../../data/products';
import { scrollToElement } from '../../lib/scrollTo';

export default function Evo() {
  const [focus, setFocus] = useState<EvoFocus>('intelligence');
  const active = EVO_HIGHLIGHTS.find((h) => h.id === focus)!;

  return (
    <div>
      <PageHero
        eyebrow="ATHRON EVO · Physical presence"
        title={<>Intelligence <span className="gold-text">with a presence.</span></>}
        lead="EVO is the physical embodiment of ATHRON — a robot designed to speak with people, listen, perceive its surroundings and interact with the world alongside the intelligence that guides it."
      >
        <button type="button" onClick={() => scrollToElement('evo-experience')} className="btn btn--primary">Explore EVO <ArrowRight size={15} aria-hidden="true" /></button>
        <Link to="/web" className="btn btn--ghost">See ATHRON Web</Link>
      </PageHero>

      {/* Front-facing hero composition + interactive focus */}
      <section id="evo-experience" className="section-pad relative overflow-hidden border-b border-gold/10" aria-labelledby="evo-experience-title">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.05] blur-[120px]" />
        <div className="shell relative grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Product identity</p>
            <h2 id="evo-experience-title" className="display-lg mt-5 text-balance">
              Approachable by design. <span className="gold-text">Intelligent by nature.</span>
            </h2>
            <p className="lead mt-6">
              EVO is conceived as a calm, human-scaled presence — never a screen on wheels. It listens, speaks and responds to people and places through its own specialised intelligence, informed by central ATHRON.
            </p>

            <div className="mt-9 space-y-2" role="tablist" aria-label="EVO interaction highlights">
              {EVO_HIGHLIGHTS.map((item) => {
                const selected = item.id === focus;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFocus(item.id as EvoFocus)}
                    className={`flex w-full items-center gap-4 rounded-sm border px-4 py-3.5 text-left transition-all ${
                      selected ? 'border-gold/55 bg-gold/[0.1]' : 'border-white/10 bg-void/40 hover:border-gold/30'
                    }`}
                  >
                    <span className={`font-mono text-[10px] tracking-[0.16em] ${selected ? 'text-gold' : 'text-muted'}`}>{item.index}</span>
                    <span className={`font-display text-sm ${selected ? 'text-chalk' : 'text-silver'}`}>{item.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 border-l border-gold/45 pl-5">
              <p className="micro text-gold">{active.signal}</p>
              <p className="mt-2 text-sm leading-relaxed text-silver">{active.description}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="panel relative overflow-hidden px-4 py-8 sm:px-8">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(214,168,75,0.09),transparent_62%)]" />
              <span className="micro absolute left-6 top-6 text-muted">CONCEPTUAL PRESENTATION</span>
              <EvoFigure focus={focus} className="relative z-10" />
              <div className="relative z-10 mt-2 text-center font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                ATHRON EVO · External concept illustration
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Relationship with central ATHRON */}
      <section className="section-pad" aria-labelledby="relation-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Central intelligence &amp; EVO"
            id="relation-title"
            title="Connected to ATHRON. Intelligent in its own right."
            lead="EVO is not a phone or a screen attached to a body. It receives intelligence and information from central ATHRON, while carrying its own specialised intelligence for perceiving and acting in physical space."
          />
          <div className="mt-14 grid items-stretch gap-5 lg:grid-cols-3">
            <Reveal>
              <div className="panel flex h-full flex-col items-center p-8 text-center">
                <AthronSymbol size={88} animated />
                <p className="micro mt-6 text-gold">THE CENTRE</p>
                <h3 className="mt-3 font-display text-xl text-chalk">ATHRON Intelligence</h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  Shared understanding, memory, conversation and planning across every connected form.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="panel flex h-full flex-col justify-center p-8 text-center">
                <div className="mx-auto flex items-center gap-3">
                  <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold" />
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 text-gold-light font-mono">↔</span>
                  <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold" />
                </div>
                <h3 className="mt-6 font-display text-xl text-chalk">A living connection</h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  EVO receives information from ATHRON and brings its own perception and physical intelligence to each interaction.
                </p>
                <p className="mt-6 font-mono text-[10px] tracking-[0.16em] text-ice uppercase">ONE INTELLIGENCE · MULTIPLE FORMS</p>
              </div>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="panel flex h-full flex-col items-center p-8 text-center">
                <span className="flex h-[88px] w-[88px] items-center justify-center rounded-full border border-gold/45 bg-void/70">
                  <Bot size={38} strokeWidth={1.3} className="text-gold-light" aria-hidden="true" />
                </span>
                <p className="micro mt-6 text-gold">THE PHYSICAL FORM</p>
                <h3 className="mt-3 font-display text-xl text-chalk">ATHRON EVO</h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  Voice, listening, environmental perception and natural interaction in real-world spaces.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Environments */}
      <section className="section-pad border-t border-gold/10 bg-nearblack/40" aria-labelledby="environments-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Where EVO belongs"
            id="environments-title"
            title="A presence for real environments."
            lead="EVO is imagined for places where a conversational, physically present assistant can make intelligence feel immediate."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {EVO_ENVIRONMENTS.map((env, i) => (
              <Reveal key={env.name} delay={i * 0.06}>
                <div className="panel h-full p-7">
                  <span className="micro text-gold">0{i + 1} / ENVIRONMENT</span>
                  <h3 className="mt-5 font-display text-xl text-chalk">{env.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-silver">{env.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
            EVO is a conceptual product presentation. The illustration shows only external identity — no internal engineering, fabrication or system design is published.
          </p>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="evo-cta-title">
        <div className="shell mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Both forms, one centre</p>
          <h2 id="evo-cta-title" className="display-lg mt-6">Digital reach. <span className="gold-text">Physical presence.</span></h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link to="/web" className="btn btn--primary">Explore ATHRON Web <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <Link to="/join" className="btn btn--ghost">Join ATHRON</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
