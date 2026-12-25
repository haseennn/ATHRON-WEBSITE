import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { AthronSymbol } from '../brand/AthronSymbol';
import { NAV_ITEMS } from '../../data/navigation';
import { SITE } from '../../data/site';

export function Footer() {
  return (
    <footer className="relative border-t border-gold/15 bg-nearblack/60">
      <div className="shell py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3.5" aria-label="ATHRON Intelligence System — Home">
              <AthronSymbol size={48} />
              <span className="flex flex-col leading-none">
                <span className="font-display text-2xl font-semibold tracking-[0.16em] text-chalk">ATHRON</span>
                <span className="mt-1.5 font-mono text-[9px] tracking-[0.24em] text-gold">INTELLIGENCE SYSTEM</span>
              </span>
            </Link>
            <p className="mt-7 max-w-sm text-sm leading-relaxed text-silver">
              {SITE.tagline} An intelligence system designed to connect people, applications and the physical world.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`mailto:${SITE.email}`} className="btn btn--ghost !min-h-[42px] !px-4 !text-xs">
                <Mail size={14} aria-hidden="true" /> {SITE.email}
              </a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--ghost !min-h-[42px] !px-4 !text-xs">
                {SITE.instagramHandle} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="micro text-gold">NAVIGATION</p>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="text-sm text-silver transition-colors hover:text-gold-light">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 flex flex-col justify-between gap-8">
            <div>
              <p className="micro text-gold">BE PART OF IT</p>
              <p className="mt-4 text-sm leading-relaxed text-silver">
                Interested in AI, robotics, design or innovation?
              </p>
              <Link to="/join" className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-gold-light uppercase hover:text-gold">
                Join ATHRON <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}
              className="inline-flex w-fit items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted uppercase transition-colors hover:text-gold-light"
            >
              <ArrowUp size={13} aria-hidden="true" /> Back to top
            </button>
          </div>
        </div>

        <div className="hairline mt-14" />
        <div className="mt-6 flex flex-col gap-2 font-mono text-[10px] tracking-[0.1em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} ATHRON Intelligence System. All rights reserved.</span>
          <span>{SITE.legalNote}</span>
        </div>
      </div>
    </footer>
  );
}
