import { ArrowRight, Mail } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { JoiningForm } from '../../components/forms/JoiningForm';
import { SITE } from '../../data/site';
import { scrollToElement } from '../../lib/scrollTo';
import { PREFERRED_TEAMS } from '../../data/join';

export default function Join() {
  return (
    <div>
      <PageHero
        eyebrow="Join ATHRON"
        title={<>Build the <span className="gold-text">next form of intelligence.</span></>}
        lead="Interested in technology, artificial intelligence, robotics, design or innovation? Become part of the ATHRON journey."
      >
        <button type="button" onClick={() => scrollToElement('application')} className="btn btn--primary">Start your application <ArrowRight size={15} aria-hidden="true" /></button>
        <a href={`mailto:${SITE.email}`} className="btn btn--ghost"><Mail size={15} aria-hidden="true" /> Email ATHRON</a>
      </PageHero>

      <section id="application" className="section-pad" aria-labelledby="join-form-title">
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="eyebrow">Application</p>
            <h2 id="join-form-title" className="display-md mt-5">Bring your curiosity.</h2>
            <p className="body-copy mt-5">
              Whether you write code, design interfaces, build hardware, research new ideas or tell ATHRON's story, we would like to hear what you can contribute.
            </p>
            <div className="mt-9 border-t border-gold/15 pt-7">
              <p className="micro text-gold">AREAS YOU CAN CONTRIBUTE TO</p>
              <ul className="mt-4 space-y-2.5">
                {PREFERRED_TEAMS.map((team) => (
                  <li key={team} className="flex items-center gap-3 text-sm text-silver">
                    <span className="h-1 w-1 rounded-full bg-gold" aria-hidden="true" />
                    {team}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-9 rounded-sm border border-white/10 bg-void/50 p-5 text-xs leading-relaxed text-muted">
              <p className="font-mono text-[10px] tracking-[0.16em] text-silver uppercase mb-2">PRIVACY NOTE</p>
              Submitted details are used only to review joining requests. Submissions are handled by a third-party static-site form service, which may process the information you enter. Please avoid sharing sensitive personal data. A prefilled email fallback is available on the form.
            </div>
          </div>

          <div className="lg:col-span-8">
            <JoiningForm />
          </div>
        </div>
      </section>
    </div>
  );
}
