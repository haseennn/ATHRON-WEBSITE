import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { watchReveal } from '../../lib/revealWatcher';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = '', delay = 0, y = 22 }: RevealProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (reduced || shown) return;
    return watchReveal(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // One-shot reveal: once an element has reached the viewport from below,
      // keep it visible even if a fast/coalesced scroll jumps straight past it.
      if (r.top < window.innerHeight + 120) setShown(true);
    });
  }, [reduced, shown]);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
