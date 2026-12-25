import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { CoreInstance, CoreVoiceMode } from '../../three/core';

export interface NeuralCoreHandle {
  setVoiceMode: (mode: CoreVoiceMode) => void;
  setVoiceEnergy: (level: number) => void;
  pulse: () => void;
}

interface NeuralCoreProps {
  className?: string;
  label?: string;
  compact?: boolean;
  voiceMode?: CoreVoiceMode;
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

export const NeuralCore = forwardRef<NeuralCoreHandle, NeuralCoreProps>(function NeuralCore({
  className = '',
  label = 'ATHRON holographic intelligence core - drag to rotate, click for a pulse',
  compact = false,
  voiceMode = 'idle',
}: NeuralCoreProps, ref) {
  const hostRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<CoreInstance | null>(null);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useImperativeHandle(ref, () => ({
    setVoiceMode(mode: CoreVoiceMode) {
      instanceRef.current?.setVoiceMode?.(mode);
    },
    setVoiceEnergy(level: number) {
      instanceRef.current?.setVoiceEnergy?.(level);
    },
    pulse() {
      instanceRef.current?.pulse?.();
    },
  }), []);

  useEffect(() => {
    instanceRef.current?.setVoiceMode?.(voiceMode);
  }, [voiceMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Reduced motion or very small screens use a static holographic orb instead of WebGL.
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
          instance.setVoiceMode?.(voiceMode);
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compact, label]);

  const staticStateClass =
    voiceMode === 'speaking'
      ? 'is-speaking'
      : voiceMode === 'awakening'
        ? 'is-awakening'
        : voiceMode === 'awaiting'
          ? 'is-awaiting'
          : '';

  return (
    <div
      className={`relative isolate ${className}`}
      data-core-host
      data-core-state={ready ? 'webgl' : fallback ? 'static' : 'loading'}
      data-voice-state={voiceMode}
      style={{
        maskImage: 'radial-gradient(circle at 50% 50%, black 62%, rgba(0,0,0,0.85) 74%, transparent 96%)',
        WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 62%, rgba(0,0,0,0.85) 74%, transparent 96%)',
      }}
    >
      {/* Static holographic orb placeholder (no logo). Visible until WebGL takes over. */}
      <div
        className={`athron-static-orb absolute inset-0 flex items-center justify-center transition-opacity duration-700 ${
          ready ? 'pointer-events-none opacity-0' : 'opacity-100'
        } ${staticStateClass}`}
        aria-hidden={ready}
      >
        <div className="relative flex aspect-square w-[78%] max-w-[520px] items-center justify-center">
          <div className="athron-static-glow absolute inset-[6%] rounded-full bg-electric/10 blur-3xl" />
          <div className="athron-static-glow-gold absolute inset-[18%] rounded-full bg-gold/10 blur-2xl animate-breathe" />
          <div className="absolute inset-0 rounded-full holo-ring animate-orb-spin" style={{ animationDuration: '38s' }} />
          <div className="absolute inset-[10%] rounded-full border border-dashed border-ice/20 animate-orb-spin-reverse" style={{ animationDuration: '52s' }} />
          <div className="absolute inset-[22%] rounded-full border border-gold/25 animate-orb-spin" style={{ animationDuration: '28s' }} />
          <div className="absolute inset-[34%] rounded-full border border-ice/10 animate-orb-spin-reverse" style={{ animationDuration: '20s' }} />
          <div className="athron-static-core absolute h-[18%] w-[18%] rounded-full bg-gold-light/70 blur-xl animate-breathe" />
          <div className="athron-static-core-dot absolute h-[5%] w-[5%] rounded-full bg-[#fff8e6] shadow-[0_0_28px_rgba(240,207,131,0.95),0_0_70px_rgba(214,168,75,0.55)]" />
          <div className="absolute left-1/2 top-[18%] h-1 w-1 -translate-x-1/2 rounded-full bg-ice/80" />
          <div className="absolute bottom-[22%] right-[24%] h-1 w-1 rounded-full bg-red/70" />
          <div className="absolute left-[24%] top-[62%] h-1 w-1 rounded-full bg-gold-light/80" />
        </div>
      </div>
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  );
});