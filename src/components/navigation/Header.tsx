import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AthronSymbol } from '../brand/AthronSymbol';
import { HEADER_NAV_ITEMS } from '../../data/navigation';
import { SITE } from '../../data/site';
import { scrollToElement } from '../../lib/scrollTo';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Close mobile menu on route change.
  useEffect(() => { setOpen(false); }, [location.pathname, location.search, location.state]);

  // Scroll state + auto-hide/show (never hide near top, while menu open, or while header has focus).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - lastY;
      const headerFocused = document.activeElement instanceof HTMLElement && document.activeElement.closest('header, #mobile-nav');

      setScrolled(y > 16);

      if (open || headerFocused || y < 72) {
        setHidden(false);
      } else if (delta > 8 && y > 140) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }

      lastY = y;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  // Homepage section active state (Vision).
  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(null);
      return;
    }

    const ids = HEADER_NAV_ITEMS.filter((n) => n.sectionId).map((n) => n.sectionId as string);
    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });
        let bestId: string | null = null;
        let bestRatio = 0.2;
        ratios.forEach((ratio, id) => {
          if (ratio >= bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });
        setActiveSection(bestId);
      },
      { rootMargin: '-18% 0px -45% 0px', threshold: [0, 0.2, 0.4, 0.6] },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  // Lock body scroll while mobile menu is open.
  useEffect(() => {
    if (!open) {
      document.body.style.overflow = '';
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Escape to close + basic focus trap + focus restore.
  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggleRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []).filter(
        (el) => !el.hasAttribute('disabled') && el.tabIndex !== -1,
      );

    // Move focus into the menu (prefer first nav item, not the backdrop close control).
    window.requestAnimationFrame(() => {
      const items = focusables();
      const firstNavItem = items.find((el) => el.closest('nav[aria-label=\"Mobile navigation\"]'));
      (firstNavItem ?? items[0] ?? toggleRef.current)?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const goToSection = (sectionId: string) => {
    setOpen(false);
    if (location.pathname === '/') {
      scrollToElement(sectionId);
      // Clear any stale active section then let observer catch up.
      window.history.replaceState({ ...(window.history.state || {}), usr: { scrollTo: sectionId } }, '');
    } else {
      navigate('/', { state: { scrollTo: sectionId } });
    }
  };

  const isSectionActive = (sectionId?: string) => Boolean(sectionId && location.pathname === '/' && activeSection === sectionId);

  const desktopLinkClass = (active: boolean) =>
    `group relative px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-200 ${
      active ? 'text-gold-light' : 'text-silver/90 hover:text-chalk'
    }`;

  const activeLine = (active: boolean) => (
    <span
      aria-hidden="true"
      className={`absolute inset-x-3 -bottom-[1px] h-px bg-gold transition-all duration-300 ${
        active ? 'scale-x-100 opacity-100 shadow-[0_0_10px_rgba(214,168,75,0.7)]' : 'scale-x-0 opacity-0'
      }`}
    />
  );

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
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none ${
          hidden ? '-translate-y-full' : 'translate-y-0'
        } ${
          scrolled || open
            ? 'border-b border-gold/12 bg-void/88 shadow-[0_10px_40px_rgba(0,0,0,0.28)] backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-6">
          <Link
            to="/"
            className="group inline-flex items-center gap-3 text-chalk"
            aria-label="ATHRON — Home"
            onClick={() => { setOpen(false); setHidden(false); }}
          >
            <AthronSymbol size={34} className="shrink-0 transition-transform duration-500 group-hover:rotate-[10deg]" />
            <span className="font-display text-[1.05rem] font-semibold tracking-[0.2em] text-chalk">
              ATHRON
            </span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
            {HEADER_NAV_ITEMS.map((item) => {
              if (item.sectionId) {
                const active = isSectionActive(item.sectionId);
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => goToSection(item.sectionId!)}
                    aria-current={active ? 'true' : undefined}
                    className={desktopLinkClass(active)}
                  >
                    <span className="relative">
                      {item.label}
                      {activeLine(active)}
                    </span>
                  </button>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) => desktopLinkClass(isActive)}
                >
                  {({ isActive }) => (
                    <span className="relative">
                      {item.label}
                      {activeLine(isActive)}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <button
            ref={toggleRef}
            type="button"
            onClick={() => { setHidden(false); setOpen((v) => !v); }}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-gold/20 bg-white/[0.02] text-chalk transition-colors hover:border-gold/45 hover:text-gold lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-nav"
        ref={panelRef}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 motion-reduce:transition-none ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <button
          type="button"
          aria-label="Close navigation menu"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-void/72 backdrop-blur-sm"
        />
        <nav
          aria-label="Mobile navigation"
          className={`absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col border-l border-gold/10 bg-void/96 px-6 pb-10 pt-[96px] shadow-[-24px_0_80px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out motion-reduce:transition-none ${
            open ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <p className="font-mono text-[10px] tracking-[0.24em] text-muted uppercase">Navigation</p>
          <div className="mt-8 flex flex-col">
            {HEADER_NAV_ITEMS.map((item) => {
              const active = item.sectionId ? isSectionActive(item.sectionId) : location.pathname === item.path;
              const inner = (
                <>
                  <span className="font-mono text-[10px] tracking-[0.16em] text-muted">{item.code}</span>
                  <span className="font-display text-[1.65rem] tracking-[0.02em]">{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`ml-auto h-px w-8 transition-all duration-300 ${active ? 'bg-gold opacity-100' : 'bg-gold/30 opacity-0 group-hover:opacity-100'}`}
                  />
                </>
              );
              const cls = `group flex min-h-[56px] items-center gap-5 border-b border-white/[0.07] py-4 text-left transition-colors ${
                active ? 'text-gold-light' : 'text-chalk hover:text-gold'
              }`;

              if (item.sectionId) {
                return (
                  <button
                    key={item.label}
                    type="button"
                    tabIndex={open ? 0 : -1}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => goToSection(item.sectionId!)}
                    className={cls}
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className={cls}
                >
                  {inner}
                </NavLink>
              );
            })}
          </div>

          <div className="mt-auto space-y-5 pt-10">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              tabIndex={open ? 0 : -1}
              className="inline-flex min-h-[44px] items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-gold uppercase transition-colors hover:text-gold-light"
            >
              <span className="h-px w-6 bg-gold/50" />
              Start a conversation
            </Link>
            <div className="font-mono text-[10px] tracking-[0.14em] text-muted">
              <a href={`mailto:${SITE.email}`} tabIndex={open ? 0 : -1} className="transition-colors hover:text-chalk">
                {SITE.email}
              </a>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
