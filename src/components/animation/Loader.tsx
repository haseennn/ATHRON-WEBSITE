import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AthronSymbol } from '../brand/AthronSymbol';

export function Loader() {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) return;
    try {
      if (sessionStorage.getItem('athron-intro-seen')) return;
      sessionStorage.setItem('athron-intro-seen', '1');
    } catch {
      /* storage unavailable — still show brief intro */
    }
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 1250);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-void"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <motion.div
              className="absolute -inset-10 rounded-full border border-dashed border-gold/30"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            />
            <AthronSymbol size={112} animated />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
            className="mt-8 text-center"
          >
            <p className="font-display text-xl tracking-[0.32em] text-chalk">ATHRON</p>
            <p className="mt-2 font-mono text-[9px] tracking-[0.3em] text-gold">INTELLIGENCE SYSTEM</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
