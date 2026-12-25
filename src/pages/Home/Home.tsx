import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AmbientField } from '../../components/visual/AmbientField';
import { NeuralCore } from '../../components/three/NeuralCore';
import { EcosystemDiagram } from '../../components/visual/EcosystemDiagram';
import { PhoneMockup } from '../../components/visual/PhoneMockup';
import { EvoFigure } from '../../components/visual/EvoFigure';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { CAPABILITIES, CAPABILITY_DOMAINS } from '../../data/capabilities';
import { TEAM } from '../../data/team';
import { useScrollScene } from '../../hooks/useScrollScene';
import { scrollToElement } from '../../lib/scrollTo';

export default function Home() {
  const scope = useRef<HTMLDivElement>(null);
  const [domain, setDomain] = useState<string>('All');
  useScrollScene(scope);

  const visibleCapabilities = domain === 'All'
    ? CAPABILITIES
    : CAPABILITIES.filter((c) => c.domain === domain);

  return (
    <div ref={scope}>
      {/* 1. Cinematic hero */}
      <section className="relative min-h-[calc(100svh-72px)] overflow-hidden border-b border-gold/10" aria-labelledby="home-title">
        <AmbientField />
        <div className="shell relative grid items-center gap-10 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6" data-parallax="18">
            <p className="eyebrow">ATHRON INTELLIGENCE SYSTEM</p>
            <h1 id="home-title" className="display-xl mt-7 text-balance">
              ONE INTELLIGENCE.<br />
              <span className="gold-text">MULTIPLE FORMS.</span>
            </h1>
            <p className="lead mt-8">
              An intelligence system designed to connect people, applications and the physical world.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/about" className="btn btn--primary">
                Explore ATHRON <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <button type="button" onClick={() => scrollToElement('ecosystem')} className="btn btn--ghost">
                Discover the ecosystem
              </button>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
              <span>AIS / 001</span>
              <span className="text-gold/60">·</span>
              <span>Digital &amp; Physical</span>
              <span className="text-gold/60">·</span>
              <span>One Core</span>
            </div>
          </div>

          <div className="relative lg:col-span-6" data-parallax="-22">
            <div className="relative mx-auto aspect-square w-full max-w-[600px]">
              <NeuralCore className="h-full w-full" />
              <div className="pointer-events-none absolute inset-x-0 bottom-2 flex justify-center">
                <span className="font-mono text-[9px] tracking-[0.24em] text-muted uppercase">
                  Neural Core · Interactive
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      </section>

      {/* 2. Introduction */}
      <section className="section-pad relative" aria-labelledby="intro-title">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow">The idea</p>
              <h2 id="intro-title" className="display-md mt-5">Not one interface.<br />One intelligence.</h2>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <Reveal delay={0.08}>
              <p className="font-display text-xl leading-relaxed text-chalk sm:text-2xl">
                ATHRON is a central artificial intelligence system that can be integrated into different applications, robots and connected devices.
              </p>
              <p className="body-copy mt-7">
                It is not a single chatbot, a mobile app or a robot. It is the intelligence behind them — designed to listen, understand, remember, plan and act across whichever form a person is using. A conversation begun on a phone can carry into a physical space; a robot can draw on the same shared understanding.
              </p>
              <div className="mt-10 grid gap-6 border-t border-gold/15 pt-8 sm:grid-cols-3">
                {[
                  ['01', 'ONE CORE', 'A unified intelligence at the centre.'],
                  ['02', 'MANY FORMS', 'Mobile, robotic and connected experiences.'],
                  ['03', 'SHARED CONTEXT', 'Understanding that travels with the person.'],
                ].map(([n, title, text]) => (
                  <div key={n}>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-gold">{n} / {title}</p>
                    <p className="mt-3 text-sm leading-relaxed text-silver">{text}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Ecosystem */}
      <section id="ecosystem" className="section-pad relative border-y border-gold/10 bg-nearblack/40" aria-labelledby="ecosystem-title">
        <div className="shell">
          <SectionHeading
            eyebrow="The ecosystem"
            id="ecosystem-title"
            title="One centre. Multiple ways to meet it."
            lead="ATHRON Intelligence is the centre of the ecosystem. It expresses itself through ATHRON Web in mobile applications, through ATHRON EVO in the physical world, and through other connected products."
            align="center"
            className="mb-16"
          />
          <Reveal>
            <EcosystemDiagram />
          </Reveal>
        </div>
      </section>

      {/* 4. Capabilities */}
      <section className="section-pad relative" aria-labelledby="capabilities-title">
        <div className="shell">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              eyebrow="Capabilities"
              id="capabilities-title"
              title="What ATHRON is designed to embody."
              lead="Ten areas of intelligence that shape how ATHRON listens, reasons, acts and connects."
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter capabilities by domain">
              {['All', ...CAPABILITY_DOMAINS].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDomain(item)}
                  aria-pressed={domain === item}
                  className={`rounded-sm border px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                    domain === item
                      ? 'border-gold bg-gold/15 text-gold-light'
                      : 'border-white/10 text-muted hover:border-gold/35 hover:text-chalk'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {visibleCapabilities.map((cap, i) => (
              <Reveal key={cap.id} delay={Math.min(i * 0.04, 0.24)}>
                <article className="panel group flex h-full flex-col p-5 transition-colors duration-300 hover:border-gold/45">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-gold">{cap.index}</span>
                    <span className="font-mono text-[9px] tracking-[0.12em] text-muted uppercase">{cap.domain}</span>
                  </div>
                  <h3 className="mt-6 font-display text-[1.05rem] leading-snug text-chalk">{cap.title}</h3>
                  <p className="mt-3 flex-1 text-[13px] leading-relaxed text-silver">{cap.description}</p>
                  <span className="mt-5 h-px w-8 bg-gold/40 transition-all duration-300 group-hover:w-full group-hover:bg-gold" />
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 font-mono text-[10px] tracking-[0.12em] text-muted">
            Capabilities describe the intended identity and direction of ATHRON.
          </p>
        </div>
      </section>

      {/* 5. Philosophy */}
      <section className="section-pad relative overflow-hidden border-y border-gold/10" aria-labelledby="philosophy-title">
        <AmbientField />
        <div className="shell relative max-w-4xl text-center">
          <Reveal>
            <p className="eyebrow justify-center">Philosophy</p>
            <h2 id="philosophy-title" className="display-lg mt-7 text-balance">
              “Intelligence should be <span className="gold-text">accessible to everyone.</span>”
            </h2>
            <p className="lead mx-auto mt-9">
              ATHRON believes artificial intelligence should not be locked behind a single screen or a single kind of hardware. It should meet people where they are — in the applications they already open, in the spaces they move through, and in the language they naturally use.
            </p>
            <p className="body-copy mx-auto mt-6">
              The same intelligence can be quiet and personal in a pocket, or present and conversational in a room. What matters is not the shape of the interface, but the feeling that technology understands context, respects attention and becomes genuinely useful in everyday life.
            </p>
            <div className="hairline mx-auto mt-12 max-w-xs" />
          </Reveal>
        </div>
      </section>

      {/* 6. Product introductions */}
      <section className="section-pad relative" aria-labelledby="products-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Two public forms"
            id="products-title"
            title="Digital presence. Physical presence."
            lead="ATHRON Web and ATHRON EVO are two ways of meeting the same centre of intelligence."
            className="mb-14"
          />

          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal className="min-w-0">
              <article className="panel relative flex h-full min-w-0 flex-col overflow-hidden p-6 sm:p-10">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-electric/10 blur-3xl" />
                <p className="micro text-ice">03 / DIGITAL PRESENCE</p>
                <h3 className="display-md mt-4">ATHRON Web</h3>
                <p className="body-copy mt-4">
                  A mobile application experience where people converse with ATHRON, speak by voice, view context and follow agentic tasks as they unfold.
                </p>
                <div className="relative my-10 flex justify-center">
                  <PhoneMockup screen="conversation" className="scale-[0.9] origin-top" />
                </div>
                <Link to="/web" className="btn btn--ghost mt-auto w-fit">
                  Explore ATHRON Web <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </article>
            </Reveal>

            <Reveal delay={0.08} className="min-w-0">
              <article className="panel relative flex h-full min-w-0 flex-col overflow-hidden p-6 sm:p-10">
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
                <p className="micro text-gold">04 / PHYSICAL PRESENCE</p>
                <h3 className="display-md mt-4">ATHRON EVO</h3>
                <p className="body-copy mt-4">
                  A physical intelligent assistant that listens, speaks, perceives its surroundings and carries ATHRON into real-world environments with its own specialised intelligence.
                </p>
                <div className="relative my-6 flex justify-center">
                  <EvoFigure focus="intelligence" interactive={false} className="w-full max-w-[300px]" />
                </div>
                <Link to="/evo" className="btn btn--ghost mt-auto w-fit">
                  Meet ATHRON EVO <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 7. Team introduction */}
      <section className="section-pad border-t border-gold/10 bg-nearblack/40" aria-labelledby="team-title">
        <div className="shell">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading eyebrow="The team" id="team-title" title="The people shaping ATHRON." />
            <Link to="/team" className="btn btn--quiet w-fit">Meet the full team <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member, i) => (
              <Reveal key={member.id} delay={i * 0.05}>
                <Link to="/team" className="panel group flex h-full flex-col p-6 transition-all duration-300 hover:border-gold/45 hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/35 bg-void font-display text-lg tracking-wider text-gold-light">
                      {member.initials}
                    </span>
                    <span className="micro">{member.signature}</span>
                  </div>
                  <h3 className="mt-7 font-display text-lg text-chalk">{member.name}</h3>
                  <p className="mt-2 flex-1 text-sm text-silver">{member.role}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Final CTA */}
      <section className="section-pad relative overflow-hidden" aria-labelledby="cta-title">
        <AmbientField />
        <div className="shell relative mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Next step</p>
          <h2 id="cta-title" className="display-xl mt-6 text-balance">Be part of <span className="gold-text">the intelligence.</span></h2>
          <p className="lead mx-auto mt-7">
            Whether you build, design, research or imagine — there is a place in the ATHRON journey for people who want to shape what intelligence becomes.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/join" className="btn btn--primary">Join ATHRON <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link to="/intelligence" className="btn btn--ghost">Explore ATHRON</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
