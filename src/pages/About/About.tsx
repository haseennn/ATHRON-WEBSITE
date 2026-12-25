import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { Reveal } from '../../components/animation/Reveal';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { SITE } from '../../data/site';

export default function About() {
  return (
    <div>
      <PageHero
        eyebrow="About ATHRON"
        title={<>An intelligence <span className="gold-text">without a single form.</span></>}
        lead="ATHRON Intelligence System is an independent technology initiative built around one idea: intelligence should be able to move freely between software, people and the physical world."
      >
        <Link to="/intelligence" className="btn btn--primary">Discover the intelligence <ArrowRight size={15} aria-hidden="true" /></Link>
      </PageHero>

      <section className="section-pad" aria-labelledby="what-is-title">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <p className="eyebrow">01 / Identity</p>
              <h2 id="what-is-title" className="display-md mt-5">What ATHRON is</h2>
            </Reveal>
          </div>
          <div className="lg:col-span-8 space-y-6">
            <Reveal>
              <p className="font-display text-xl leading-relaxed text-chalk sm:text-2xl">
                ATHRON is one central artificial intelligence system, designed to integrate with different digital applications, software platforms, robots and connected devices.
              </p>
              <p className="body-copy mt-6">
                It is not defined by a single product. A person might speak with ATHRON through a mobile application in the morning and meet its physical presence later in a shared space. The interface changes; the intelligence remains connected.
              </p>
              <p className="body-copy mt-5">
                This is what <span className="text-gold-light">One Intelligence. Multiple Forms.</span> means in practice: one conceptual centre, expressed through ATHRON Web, ATHRON EVO and other integrations according to the purpose of each product.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-gold/10 bg-nearblack/40" aria-labelledby="why-title">
        <div className="shell grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 flex justify-center">
            <Reveal>
              <div className="relative flex h-72 w-72 items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-gold/25 animate-orb-spin" style={{ animationDuration: '40s' }} />
                <div className="absolute inset-6 rounded-full border border-dashed border-ice/20 animate-orb-spin-reverse" style={{ animationDuration: '50s' }} />
                <div className="absolute inset-12 rounded-full bg-gold/10 blur-2xl animate-breathe" />
                <AthronSymbol size={168} animated />
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">02 / Purpose</p>
              <h2 id="why-title" className="display-lg mt-5">Why ATHRON exists</h2>
              <p className="body-copy mt-6">
                Intelligence is most useful when it is close to everyday life — when it can listen without friction, remember context and help with real tasks across the tools and spaces people already inhabit.
              </p>
              <p className="body-copy mt-5">
                ATHRON exists to explore that connection: between artificial intelligence and software, between people and machines, and between digital conversations and the physical environment. Its first major context is educational environments, but its identity reaches much further.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-pad" aria-labelledby="philosophy-title">
        <div className="shell max-w-4xl text-center">
          <Reveal>
            <p className="eyebrow justify-center">03 / Philosophy</p>
            <h2 id="philosophy-title" className="display-lg mt-6 text-balance">
              Intelligence should be <span className="gold-text">accessible to everyone.</span>
            </h2>
            <p className="lead mx-auto mt-8">
              We believe advanced intelligence should feel natural rather than distant. It should not demand that people learn a new language for every device, or start from zero each time they change interfaces.
            </p>
            <p className="body-copy mx-auto mt-6">
              An accessible intelligence speaks and listens, respects human attention, carries context thoughtfully, and takes different forms so that more people can benefit from it — through a phone, an application, a robot or a connected device.
            </p>
            <div className="hairline mx-auto mt-12 max-w-xs" />
          </Reveal>
        </div>
      </section>

      <section className="section-pad border-t border-gold/10 bg-nearblack/40" aria-labelledby="vision-title">
        <div className="shell">
          <SectionHeading
            eyebrow="04 / Broader vision"
            id="vision-title"
            title="A connected intelligence for many environments."
            lead="ATHRON is imagined as a system that can adapt to the purpose of the product it powers."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              ['Digital', 'Through ATHRON Web, people interact with ATHRON inside mobile applications — talking, asking, planning and reviewing context.'],
              ['Physical', 'Through ATHRON EVO, intelligence gains a presence that can speak, perceive and engage with its surroundings.'],
              ['Connected', 'Other applications and devices can carry ATHRON intelligence into new forms of interaction.'],
            ].map(([title, text], i) => (
              <Reveal key={title} delay={i * 0.06}>
                <div className="panel h-full p-7">
                  <span className="micro text-gold">0{i + 1} / {title.toUpperCase()}</span>
                  <h3 className="mt-5 font-display text-xl text-chalk">{title} presence</h3>
                  <p className="mt-3 text-sm leading-relaxed text-silver">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 max-w-2xl text-xs leading-relaxed text-muted">
            {SITE.legalNote} ATHRON is presented as a vision and public identity; demonstrations on this website are illustrative frontend experiences.
          </p>
        </div>
      </section>
    </div>
  );
}
