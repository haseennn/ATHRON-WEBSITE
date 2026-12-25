import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { Reveal } from '../../components/animation/Reveal';
import { TEAM, type TeamMember } from '../../data/team';

const ACCENT: Record<TeamMember['accent'], { ring: string; glow: string; text: string }> = {
  gold: { ring: 'border-gold/45', glow: 'bg-gold/10', text: 'text-gold-light' },
  blue: { ring: 'border-ice/40', glow: 'bg-electric/10', text: 'text-ice' },
  red: { ring: 'border-[#f48690]/35', glow: 'bg-red/10', text: 'text-[#f48690]' },
};

export default function Team() {
  return (
    <div>
      <PageHero
        eyebrow="Team / ATHRON"
        title={<>The people behind <span className="gold-text">the intelligence.</span></>}
        lead="ATHRON is shaped by a multidisciplinary team working across artificial intelligence, robotics, research, design, development and communication."
      >
        <Link to="/join" className="btn btn--primary">Join the team <ArrowRight size={15} aria-hidden="true" /></Link>
      </PageHero>

      <section className="section-pad" aria-labelledby="team-grid-title">
        <div className="shell">
          <h2 id="team-grid-title" className="sr-only">ATHRON team members</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {TEAM.map((member, i) => {
              const tone = ACCENT[member.accent];
              return (
                <Reveal key={member.id} delay={i * 0.06}>
                  <article className="panel group relative flex flex-col overflow-hidden p-7 transition-all duration-300 hover:-translate-y-1 hover:border-gold/45 sm:p-9">
                    <div className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl ${tone.glow}`} />
                    <div className="relative flex items-start justify-between">
                      <span className="micro">{member.signature}</span>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-muted">AIS / TEAM</span>
                    </div>

                    {/* Abstract initials portrait — replaceable with an official photograph later */}
                    <div className="relative my-9 flex justify-center">
                      <div className="relative flex h-44 w-44 items-center justify-center">
                        <div className={`absolute inset-0 rounded-full border border-dashed ${tone.ring} animate-orb-spin`} style={{ animationDuration: `${34 + i * 6}s` }} />
                        <div className={`absolute inset-3 rounded-full border ${tone.ring} ${tone.glow}`} />
                        <div className="absolute inset-7 rounded-full border border-white/[0.06]" />
                        <span className={`relative font-display text-5xl font-medium tracking-[0.08em] ${tone.text}`}>
                          {member.initials}
                        </span>
                      </div>
                    </div>

                    <div className="relative mt-auto text-center sm:text-left">
                      <h3 className="font-display text-2xl text-chalk">{member.name}</h3>
                      <p className={`mt-2 font-mono text-[11px] tracking-[0.12em] uppercase ${tone.text}`}>{member.role}</p>
                      <p className="mt-4 text-sm leading-relaxed text-silver">{member.focus}</p>
                    </div>
                    <div className="hairline mt-8 opacity-60" />
                  </article>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-10 text-center text-xs text-muted">
            Abstract identity marks are used until official team photographs are available.
          </p>
        </div>
      </section>

      <section className="section-pad border-t border-gold/10 bg-nearblack/40" aria-labelledby="team-join-title">
        <div className="shell mx-auto max-w-3xl text-center">
          <p className="eyebrow justify-center">Collaborate</p>
          <h2 id="team-join-title" className="display-lg mt-6">There is room for <span className="gold-text">new perspectives.</span></h2>
          <p className="lead mx-auto mt-6">
            ATHRON grows through people who care about intelligent systems, thoughtful design and the future of human–technology interaction.
          </p>
          <Link to="/join" className="btn btn--primary mt-9">Build with ATHRON <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
