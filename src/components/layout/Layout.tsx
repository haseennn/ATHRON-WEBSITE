import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Header } from '../navigation/Header';
import { Footer } from './Footer';
import { SITE } from '../../data/site';
import { NAV_ITEMS } from '../../data/navigation';
import { scrollToElement } from '../../lib/scrollTo';

export function Layout() {
  const location = useLocation();
  const reduced = useReducedMotion();

  useEffect(() => {
    const item = NAV_ITEMS.find((n) => n.path === location.pathname);
    const title = item && item.path !== '/'
      ? `${item.label} — ATHRON Intelligence System`
      : 'ATHRON Intelligence System — One Intelligence. Multiple Forms.';
    document.title = title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', item ? `${item.description} ${SITE.description}` : SITE.description);
    }
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', `${SITE.url.replace(/\/$/, '')}/${location.pathname === '/' ? '' : `#${location.pathname}`}`);
    }
    const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (scrollTo) {
      // Wait a frame for route content to mount.
      requestAnimationFrame(() => scrollToElement(scrollTo));
    } else if (!location.hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.pathname, location.hash, location.state]);

  return (
    <div className="flex min-h-screen flex-col bg-void pt-[72px]">
      <Header />
      <main id="main" tabIndex={-1} className="relative flex-1 focus:outline-none">
        <motion.div
          key={location.pathname}
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
