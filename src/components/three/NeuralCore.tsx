import { useEffect, useRef, useState } from 'react';
import { AthronSymbol } from '../brand/AthronSymbol';
import type { CoreInstance } from '../../three/core';

interface NeuralCoreProps {
  className?: string;
  label?: string;
  compact?: boolean;
}

/** Cheap probe before loading Three.js: software WebGL shaders can block the main thread for seconds. */
function shouldUseStaticCore(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const name = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    const software = /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(name);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return software;
  } catch {
    return true;
  }
}

export function NeuralCore({
  className = '',
  label = 'ATHRON Neural Core — drag to rotate, click for a pulse',
  compact = false,
}: NeuralCoreProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<CoreInstance | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Reduced motion or very small screens use the crisp SVG core instead of WebGL.
    if (reduced || (compact && window.innerWidth < 640) || shouldUseStaticCore()) {
      setFallback(true);
      return;
    }

    let observer: IntersectionObserver | null = null;
    let idleId: number | null = null;

    const boot = async () => {
      try {
        const { createCore } = await import('../../three/core');
        if (cancelled || !hostRef.current) return;
        const instance = createCore(hostRef.current, { label });
        instanceRef.current = instance;
        if (instance.available) {
          setReady(true);
        } else {
          setFallback(true);
        }
      } catch {
        if (!cancelled) setFallback(true);
      }
    };

    const w = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const schedule = () => {
      if (typeof w.requestIdleCallback === 'function') {
        idleId = w.requestIdleCallback(boot);
      } else {
        idleId = window.setTimeout(boot, 60);
      }
    };

    observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          observer?.disconnect();
          schedule();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(host);

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (idleId !== null) {
        if (typeof w.cancelIdleCallback === 'function') {
          w.cancelIdleCallback(idleId);
        } else {
          window.clearTimeout(idleId);
        }
      }
      instanceRef.current?.dispose();
      instanceRef.current = null;
    };
  }, [compact, label]);

  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      data-core-host
      data-core-state={ready ? 'webgl' : fallback ? 'static' : 'loading'}
    >
      {/* Static holographic fallback — always visible until WebGL takes over */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          ready ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={ready}
      >
        <div className="relative flex items-center justify-center w-[78%] aspect-square max-w-[520px]">
          <div className="absolute inset-0 rounded-full holo-ring animate-orb-spin" style={{ animationDuration: '36s' }} />
          <div className="absolute inset-[9%] rounded-full border border-dashed border-ice/20 animate-orb-spin-reverse" style={{ animationDuration: '48s' }} />
          <div className="absolute inset-[19%] rounded-full border border-gold/30" />
          <div className="absolute inset-[24%] rounded-full bg-gold/10 blur-2xl animate-breathe" />
          <AthronSymbol size="72%" animated className="relative z-10 drop-shadow-[0_0_24px_rgba(214,168,75,0.35)]" />
        </div>
      </div>
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  );
}
