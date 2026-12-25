/** Shared, rAF-throttled scroll watcher for one-shot reveal animations. */
const checks = new Set<() => void>();
let frame = 0;

function flush() {
  frame = 0;
  for (const check of [...checks]) check();
}

function schedule() {
  if (!frame) frame = window.requestAnimationFrame(flush);
}

function onScrollOrResize() {
  schedule();
}

export function watchReveal(check: () => void): () => void {
  if (checks.size === 0) {
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
  }
  checks.add(check);
  schedule();

  return () => {
    checks.delete(check);
    if (checks.size === 0) {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
