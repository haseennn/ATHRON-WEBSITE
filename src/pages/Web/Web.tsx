import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Info } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { PhoneMockup } from '../../components/visual/PhoneMockup';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { PHONE_SCREENS, type PhoneScreenId } from '../../data/products';
import { scrollToElement } from '../../lib/scrollTo';

export default function Web() {
  const [screen, setScreen] = useState<PhoneScreenId>('conversation');
  const active = PHONE_SCREENS.find((s) => s.id === screen)!;

  return (
    <div>
      <PageHero
        eyebrow="ATHRON Web · Digital presence"
        title={<>Intelligence <span className="gold-text">in your pocket.</span></>}
        lead="ATHRON Web represents ATHRON's digital presence — a mobile application experience through which people speak, ask, plan and follow context with ATHRON."
      >
        <button type="button" onClick={() => scrollToElement('experience')} className="btn btn--primary">Explore the interface <ArrowRight size={15} aria-hidden="true" /></button>
        <Link to="/evo" className="btn btn--ghost">Meet ATHRON EVO</Link>
      </PageHero>

      {/* Relationship strip */}
      <div className="border-b border-gold/10 bg-nearblack/60">
        <div className="shell flex flex-wrap items-center justify-center gap-3 py-5 font-mono text-[10px] tracking-[0.18em] text-silver uppercase sm:gap-5">
          <span className="text-gold-light">ATHRON INTELLIGENCE</span>
          <span className="text-muted">→</span>
          <span className="text-ice">ATHRON WEB</span>
          <span className="text-muted">→</span>
          <span>MOBILE INTERACTION</span>
        </div>
      </div>

      {/* Interactive phone experience */}
      <section id="experience" className="section-pad relative" aria-labelledby="experience-title">
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="eyebrow">Interactive presentation</p>
            <h2 id="experience-title" className="display-lg mt-5 text-balance">
              A real product feeling, <span className="gold-text">one calm screen.</span>
            </h2>
            <p className="lead mt-6">
              Explore the states of an ATHRON mobile experience. Choose a screen to see how conversation, voice, agentic work, memory and the intelligence core can appear inside an application.
            </p>

            <div className="mt-9 grid gap-2 sm:grid-cols-2 lg:grid-cols-1" role="tablist" aria-label="Mobile interface states">
              {PHONE_SCREENS.map((item, i) => {
                const selected = item.id === screen;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setScreen(item.id)}
                    className={`flex items-center justify-between rounded-sm border px-4 py-3.5 text-left transition-all ${
                      selected
                        ? 'border-gold/60 bg-gold/[0.11] text-chalk'
                        : 'border-white/10 bg-void/40 text-silver hover:border-gold/30 hover:text-chalk'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <span className={`font-mono text-[10px] tracking-[0.16em] ${selected ? 'text-gold' : 'text-muted'}`}>0{i + 1}</span>
                      <span className="font-display text-sm">{item.label}</span>
                    </span>
                    <span className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">{item.tag}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 border-l border-gold/40 pl-5">
              <p className="micro text-gold">{active.tag} · SELECTED STATE</p>
              <h3 className="mt-2 font-display text-xl text-chalk">{active.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-silver">{active.caption}</p>
            </div>

            <div className="mt-7 flex items-start gap-3 border border-white/10 bg-void/50 p-4 text-xs leading-relaxed text-muted">
              <Info size={16} className="mt-0.5 shrink-0 text-ice" aria-hidden="true" />
              <p>
                Interface demonstration with illustrative content. The controls shown here are a self-contained frontend presentation and are not connected to a live ATHRON intelligence service.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-7">
            <div className="relative w-full rounded-sm border border-gold/10 bg-gradient-to-b from-graphite/40 to-void/80 px-4 py-10 sm:px-10 sm:py-14 grid-lines">
              <div className="pointer-events-none absolute inset-x-0 top-1/3 h-64 bg-gold/[0.06] blur-3xl" />
              <PhoneMockup screen={screen} onScreenChange={setScreen} className="relative z-10" />
              <p className="relative z-10 mt-8 text-center font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                ATHRON Web · Illustrative interface
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Application relationship */}
      <section className="section-pad border-y border-gold/10 bg-nearblack/40" aria-labelledby="integration-title">
        <div className="shell grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow="Inside applications"
              id="integration-title"
              title="Designed to live where people already are."
              lead="ATHRON Web is the mobile expression of ATHRON intelligence. The same centre can power a dedicated experience or appear inside a larger application — for example, an educational app used every day."
            />
            <p className="body-copy mt-6">
              A conversation started in the app can be shaped by remembered context, supported by agentic tasks and presented through a clear, uncluttered interface. The phone becomes one natural way to reach ATHRON, not the limit of what ATHRON is.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/intelligence" className="btn btn--ghost">About ATHRON Intelligence <ArrowUpRight size={15} aria-hidden="true" /></Link>
              <Link to="/evo" className="btn btn--primary">See the physical form <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <Reveal>
              <div className="panel p-8 sm:p-10">
                <p className="micro text-gold">CONCEPTUAL RELATIONSHIP</p>
                <div className="mt-8 flex flex-col items-center gap-6">
                  <div className="flex flex-col items-center gap-3">
                    <AthronSymbol size={64} animated />
                    <span className="font-mono text-[10px] tracking-[0.2em] text-gold-light uppercase">ATHRON INTELLIGENCE</span>
                  </div>
                  <div className="h-10 w-px bg-gradient-to-b from-gold/60 to-gold/20" />
                  <div className="w-full max-w-sm rounded-xl border border-ice/25 bg-void/70 p-5">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <span className="font-display text-sm tracking-wide text-chalk">Host Application</span>
                      <span className="micro text-ice">MOBILE</span>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-electric/40 bg-electric/10 text-ice">
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm text-chalk">ATHRON experience</p>
                        <p className="text-xs text-muted">Conversation · Voice · Tasks · Memory</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="web-next-title">
        <div className="shell mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">From pocket to presence</p>
          <h2 id="web-next-title" className="display-lg mt-6">The same intelligence, <span className="gold-text">in the physical world.</span></h2>
          <p className="lead mx-auto mt-6">
            ATHRON EVO carries ATHRON beyond the screen — into spaces where voice, perception and presence matter.
          </p>
          <Link to="/evo" className="btn btn--primary mt-9">Meet ATHRON EVO <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
