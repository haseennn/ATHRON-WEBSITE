import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Mail, Instagram } from 'lucide-react';
import { PageHero } from '../../components/layout/PageHero';
import { ContactForm } from '../../components/forms/ContactForm';
import { AthronSymbol } from '../../components/brand/AthronSymbol';
import { SITE } from '../../data/site';

export default function Contact() {
  const [params] = useSearchParams();
  const initialType = params.get('type') || undefined;

  return (
    <div>
      <PageHero
        eyebrow="Contact ATHRON"
        title={<>Start a <span className="gold-text">conversation.</span></>}
        lead="For questions, collaborations, media enquiries or anything else about ATHRON Intelligence System, reach out directly."
      >
        <a href={`mailto:${SITE.email}`} className="btn btn--primary"><Mail size={15} aria-hidden="true" /> {SITE.email}</a>
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
          <Instagram size={15} aria-hidden="true" /> {SITE.instagramHandle}
        </a>
      </PageHero>

      <section className="section-pad" aria-labelledby="contact-grid-title">
        <div className="shell grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="contact-grid-title" className="display-md">Direct channels</h2>
            <p className="body-copy mt-5">
              ATHRON is an independent technology initiative. We welcome thoughtful collaboration enquiries, general questions and conversations about the future of intelligent systems.
            </p>

            <div className="mt-9 space-y-4">
              <a
                href={`mailto:${SITE.email}`}
                className="panel flex items-center gap-4 p-5 transition-colors hover:border-gold/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-gold-light">
                  <Mail size={18} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="micro block text-gold">OFFICIAL EMAIL</span>
                  <span className="mt-1 block break-all font-display text-base text-chalk">{SITE.email}</span>
                </span>
                <ArrowUpRight size={16} className="ml-auto text-muted" aria-hidden="true" />
              </a>

              <a
                href={SITE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="panel flex items-center gap-4 p-5 transition-colors hover:border-gold/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ice/40 bg-electric/10 text-ice">
                  <Instagram size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="micro block text-gold">INSTAGRAM</span>
                  <span className="mt-1 block font-display text-base text-chalk">{SITE.instagramHandle}</span>
                </span>
                <ArrowUpRight size={16} className="ml-auto text-muted" aria-hidden="true" />
              </a>
            </div>

            <div className="panel mt-8 p-7">
              <div className="flex items-center gap-4">
                <AthronSymbol size={48} animated />
                <div>
                  <p className="micro text-gold">INTERESTED IN JOINING?</p>
                  <p className="mt-1 font-display text-lg text-chalk">Become part of ATHRON</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-silver">
                Apply to contribute in AI, robotics, research, design, development or communication.
              </p>
              <Link to="/join" className="btn btn--ghost mt-6 w-fit">Go to Join ATHRON <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm initialType={initialType} />
          </div>
        </div>
      </section>
    </div>
  );
}
