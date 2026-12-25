import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AthronSymbol } from '../brand/AthronSymbol';
import { NAV_ITEMS } from '../../data/navigation';
import { SITE } from '../../data/site';
import { scrollToElement } from '../../lib/scrollTo';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('main');
          main?.focus({ preventScroll: true });
          scrollToElement('main');
        }}
        className="sr-only-focusable fixed left-4 top-4 z-[100] bg-gold px-4 py-2 font-mono text-xs text-void"
      >
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled || open ? 'border-b border-gold/15 bg-void/92 backdrop-blur-md' : 'border-b border-transparent bg-gradient-to-b from-void/85 to-transparent'
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3" aria-label="ATHRON Intelligence System — Home">
            <AthronSymbol size={38} className="transition-transform duration-500 group-hover:rotate-12" />
            <span className="flex flex-col leading-none">
              <span className="font-display text-lg font-semibold tracking-[0.16em] text-chalk">ATHRON</span>
              <span className="mt-1 font-mono text-[8px] tracking-[0.22em] text-gold">INTELLIGENCE SYSTEM</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `relative px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors ${
                    isActive ? 'text-gold-light' : 'text-silver hover:text-chalk'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && <span className="absolute inset-x-3.5 -bottom-[1px] h-px bg-gold shadow-[0_0_10px_#D6A84B]" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/join" className="btn btn--primary hidden !min-h-[38px] !px-4 !py-2 !text-xs sm:inline-flex">
              Join ATHRON
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded border border-gold/25 bg-nearblack/70 text-chalk xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet drawer */}
      <div
        id="mobile-nav"
        aria-hidden={!open}
        className={`fixed inset-0 z-40 xl:hidden transition-all duration-300 ${open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <div className="absolute inset-0 bg-void/97 backdrop-blur-xl" />
        <div className="relative flex h-full flex-col justify-between overflow-y-auto px-6 pb-10 pt-[100px]">
          <nav aria-label="Mobile navigation" className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className={({ isActive }) =>
                  `flex items-baseline gap-4 border-b border-white/[0.07] py-4 font-display text-2xl transition-colors ${
                    isActive ? 'text-gold-light' : 'text-chalk hover:text-gold'
                  }`
                }
              >
                <span className="font-mono text-[10px] text-muted">{item.code}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="mt-10 space-y-4">
            <Link to="/join" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="btn btn--primary w-full">
              Join ATHRON
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-[10px] tracking-[0.14em] text-muted">
              <a href={`mailto:${SITE.email}`} tabIndex={open ? 0 : -1} className="hover:text-gold-light">{SITE.email}</a>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1} className="hover:text-gold-light">
                {SITE.instagramHandle}
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
