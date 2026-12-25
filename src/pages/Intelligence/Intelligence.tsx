import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Brain, MessageSquare, Compass, Blocks } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { CAPABILITIES } from '../../data/capabilities';

const PILLARS = [
  {
    icon: MessageSquare,
    title: 'Natural interaction',
    text: 'Voice and text conversations that feel direct and human across every interface.',
  },
  {
    icon: Brain,
    title: 'Memory and context',
    text: 'Carrying what matters from one exchange to the next, so assistance feels continuous.',
  },
  {
    icon: Compass,
    title: 'Agentic capability',
    text: 'Planning, deciding and carrying out tasks with visible progress and clarity.',
  },
  {
    icon: Blocks,
    title: 'Connected experiences',
    text: 'Working alongside applications and devices, digital and physical alike.',
  },
];

export default function Intelligence() {
  return (
    <div>
      <PageHero
        eyebrow="ATHRON Intelligence"
        title={<>One mind behind <span className="gold-text">every form.</span></>}
        lead="ATHRON Intelligence is the conceptual centre of the ATHRON ecosystem — designed to understand, remember, plan and connect across different products and environments."
      >
        <Link to="/web" className="btn btn--primary">See digital form <ArrowRight size={15} aria-hidden="true" /></Link>
        <Link to="/evo" className="btn btn--ghost">See physical form</Link>
      </PageHero>

      {/* Conceptual public illustration */}
      <section className="section-pad relative overflow-hidden border-b border-gold/10" aria-labelledby="concept-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Conceptual view"
            id="concept-title"
            title="A single centre, reaching outward."
            lead="A public-facing illustration of how one intelligence can appear in different experiences — without exposing internal system design."
            align="center"
            className="mb-14"
          />
          <Reveal>
            <div className="relative mx-auto flex max-w-4xl flex-col items-center">
              <div className="relative flex h-48 w-48 items-center justify-center">
                <div className="absolute -inset-8 rounded-full border border-dashed border-gold/20 animate-orb-spin" style={{ animationDuration: '46s' }} />
                <div className="absolute inset-0 rounded-full border border-gold/35 bg-gold/[0.06] shadow-[0_0_80px_rgba(214,168,75,0.14)]" />
                <AthronSymbol size={128} animated />
              </div>
              <p className="micro mt-6 text-gold">ATHRON INTELLIGENCE SYSTEM</p>
              <div className="relative mt-10 w-full">
                <div className="hidden h-10 w-px bg-gradient-to-b from-gold/60 to-transparent mx-auto sm:block" />
                <div className="grid gap-5 sm:grid-cols-3">
                  {[
                    ['DIGITAL INTERACTION', 'ATHRON Web', 'Mobile applications and conversational software.', '/web'],
                    ['PHYSICAL INTERACTION', 'ATHRON EVO', 'A robotic presence in real environments.', '/evo'],
                    ['CONNECTED PRODUCTS', 'Other integrations', 'Applications and devices shaped around ATHRON.', '/contact?type=Collaboration%20enquiry'],
                  ].map(([kicker, title, desc, to]) => (
                    <Link key={title} to={to} className="panel group flex flex-col p-6 transition-all hover:-translate-y-1 hover:border-gold/45">
                      <span className="micro text-gold">{kicker}</span>
                      <h3 className="mt-4 font-display text-xl text-chalk">{title}</h3>
                      <p className="mt-3 flex-1 text-sm text-silver">{desc}</p>
                      <ArrowUpRight size={16} className="mt-5 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold-light" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="pillars-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Designed for"
            id="pillars-title"
            title="How intelligence meets people."
            lead="ATHRON is defined by the experience it makes possible, not by internal machinery."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((p, i) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.title} delay={i * 0.05}>
                  <div className="panel h-full p-6">
                    <Icon size={22} strokeWidth={1.4} className="text-gold-light" aria-hidden="true" />
                    <h3 className="mt-6 font-display text-lg text-chalk">{p.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-silver">{p.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-gold/10 bg-nearblack/40" aria-labelledby="cap-list-title">
        <div className="shell">
          <SectionHeading
            eyebrow="Areas of intelligence"
            id="cap-list-title"
            title="A broad intended capability."
            lead="The ten capabilities that describe what ATHRON is designed to embody across digital and physical forms."
          />
          <div className="mt-12 grid gap-x-10 gap-y-0 md:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <div key={c.id} className="flex gap-5 border-b border-white/[0.08] py-5">
                <span className="font-mono text-[11px] tracking-[0.16em] text-gold">{c.index}</span>
                <div>
                  <h3 className="font-display text-base text-chalk">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-silver">{c.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
