import { useEffect, useRef, useState } from 'react';

export type EvoFocus = 'voice' | 'perception' | 'presence' | 'intelligence';
export type EvoState = 'idle' | 'listening' | 'responding';

interface EvoFigureProps {
  focus?: EvoFocus;
  state?: EvoState;
  className?: string;
  interactive?: boolean;
}

/** Original conceptual illustration of ATHRON EVO — external form only. */
export function EvoFigure({ focus = 'intelligence', state = 'idle', className = '', interactive = true }: EvoFigureProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!interactive) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = wrapRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      setTilt({ x: ny * 3.5, y: nx * 7 });
    };
    const onLeave = () => setTilt({ x: 0, y: 0 });
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [interactive]);

  const glow = (key: EvoFocus) => (focus === key ? 0.95 : 0.45);
  const listening = state === 'listening' || focus === 'perception';
  const responding = state === 'responding' || focus === 'voice';
  const active = state !== 'idle';

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <svg
        viewBox="0 0 520 720"
        className="mx-auto h-auto max-h-[76vh] w-full"
        role="img"
        aria-label="Conceptual illustration of ATHRON EVO, a friendly humanoid robot with a golden intelligence core"
      >
        <defs>
          <radialGradient id="evoHalo" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#D6A84B" stopOpacity={active ? '0.26' : '0.2'} />
            <stop offset="100%" stopColor="#D6A84B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="evoHeart" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF9EC" />
            <stop offset="28%" stopColor="#F0CF83" />
            <stop offset="60%" stopColor="#D6A84B" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#D6A84B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="evoPlate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#212736" />
            <stop offset="100%" stopColor="#0D1018" />
          </linearGradient>
          <filter id="evoSoftGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="260" cy="340" rx="236" ry="292" fill="url(#evoHalo)" />
        <ellipse cx="260" cy="682" rx="142" ry="15" fill="rgba(131,199,255,0.09)" />
        <path d="M92 682 H428" stroke="rgba(214,168,75,0.24)" strokeWidth="1" />

        {/* Holographic spatial rings behind EVO */}
        <g fill="none" stroke="#D6A84B" strokeOpacity={active ? '0.2' : '0.16'} strokeWidth="1">
          <ellipse cx="260" cy="340" rx="210" ry="210" strokeDasharray="8 14" />
          <ellipse cx="260" cy="340" rx="188" ry="188" strokeOpacity="0.08" />
        </g>

        {/* Legs and feet */}
        <g opacity={focus === 'presence' ? 1 : 0.82} stroke="rgba(131,199,255,0.42)" strokeWidth="1.2">
          <path d="M222 432 L244 432 L238 540 L216 540 Z" fill="url(#evoPlate)" />
          <path d="M276 432 L298 432 L304 540 L282 540 Z" fill="url(#evoPlate)" />
          <circle cx="227" cy="546" r="9" fill="#0D1018" stroke="rgba(214,168,75,0.5)" />
          <circle cx="293" cy="546" r="9" fill="#0D1018" stroke="rgba(214,168,75,0.5)" />
          <path d="M216 552 L238 552 L230 650 L204 650 Z" fill="url(#evoPlate)" />
          <path d="M282 552 L304 552 L316 650 L290 650 Z" fill="url(#evoPlate)" />
          <path d="M202 650 L232 650 L236 674 L184 674 Q182 658 202 650 Z" fill="#0D1018" />
          <path d="M288 650 L318 650 Q338 658 336 674 L284 674 Z" fill="#0D1018" />
          <path d="M206 662 L230 662 M290 662 L314 662" stroke="rgba(214,168,75,0.55)" strokeWidth="1.5" />
        </g>

        <path d="M210 398 L310 398 L304 444 Q260 458 216 444 Z" fill="#0D1018" stroke="rgba(131,199,255,0.42)" strokeWidth="1.2" />
        <path d="M228 412 H292" stroke="rgba(214,168,75,0.5)" strokeWidth="1.2" />

        {/* Arms and hands */}
        <g opacity={focus === 'presence' ? 1 : 0.82} stroke="rgba(131,199,255,0.42)" strokeWidth="1.2">
          <circle cx="182" cy="272" r="17" fill="#0D1018" stroke="rgba(214,168,75,0.55)" />
          <circle cx="338" cy="272" r="17" fill="#0D1018" stroke="rgba(214,168,75,0.55)" />
          <path d="M172 284 L190 280 L164 374 L146 370 Z" fill="url(#evoPlate)" />
          <path d="M330 280 L348 284 L374 370 L356 374 Z" fill="url(#evoPlate)" />
          <circle cx="155" cy="380" r="10" fill="#0D1018" stroke="rgba(214,168,75,0.5)" />
          <circle cx="365" cy="380" r="10" fill="#0D1018" stroke="rgba(214,168,75,0.5)" />
          <path d="M146 388 L164 388 L152 472 L134 468 Z" fill="url(#evoPlate)" />
          <path d="M356 388 L374 388 L386 468 L368 472 Z" fill="url(#evoPlate)" />
          <path d="M134 470 L154 474 L152 508 Q142 514 132 504 Z" fill="#0D1018" stroke="rgba(240,207,131,0.55)" />
          <path d="M366 470 L386 474 L388 504 Q378 514 368 508 Z" fill="#0D1018" stroke="rgba(240,207,131,0.55)" />
          <path d="M138 490 L148 492 M372 492 L382 490" stroke="rgba(214,168,75,0.6)" strokeWidth="1.5" />
        </g>

        {/* Chest */}
        <path d="M192 252 L328 252 L314 348 L300 402 L220 402 L206 348 Z" fill="url(#evoPlate)" stroke="rgba(131,199,255,0.5)" strokeWidth="1.4" />
        <path d="M208 266 L248 266 L238 292 L214 292 Z M272 266 L312 266 L306 292 L282 292 Z" fill="#08090D" stroke="rgba(131,199,255,0.35)" />
        <path d="M224 378 H296" stroke="rgba(131,199,255,0.35)" strokeWidth="1.2" />

        {/* ATHRON intelligence core emblem on chest */}
        <g opacity={glow('intelligence')}>
          <circle cx="260" cy="326" r="46" fill="url(#evoHeart)" opacity={state === 'responding' ? 0.56 : 0.42} />
          <g className="animate-orb-spin" style={{ transformOrigin: '260px 326px' }}>
            <circle cx="260" cy="326" r="40" fill="none" stroke="rgba(214,168,75,0.75)" strokeWidth="1.6" strokeDasharray="24 8 6 8" />
          </g>
          <g className="animate-orb-spin-reverse" style={{ transformOrigin: '260px 326px' }}>
            <circle cx="260" cy="326" r="28" fill="none" stroke="rgba(240,207,131,0.8)" strokeWidth="1.4" strokeDasharray="17 5" />
          </g>
          <circle cx="260" cy="326" r="16" fill="url(#evoHeart)" />
          <circle cx="260" cy="326" r="4.5" fill="#FFF9EC" />
          <g stroke="rgba(214,168,75,0.5)" strokeWidth="1" strokeLinecap="round">
            <path d="M204 326 H214 M306 326 H316 M260 270 V280 M260 372 V382" />
          </g>
          <path d="M251 334 L260 314 L269 334 M254 329 H266" fill="none" stroke="#F0CF83" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Neck */}
        <path d="M244 222 H276 L280 254 H240 Z" fill="#0D1018" stroke="rgba(131,199,255,0.45)" strokeWidth="1.2" />
        <path d="M248 236 H272" stroke="rgba(214,168,75,0.55)" strokeWidth="1.2" />

        {/* Head — subtly follows pointer */}
        <g
          style={{
            transform: `rotate(${tilt.y}deg, 260px 220px) translateY(${tilt.x * 0.3}px)`,
            transition: 'transform 0.45s cubic-bezier(0.22,1,0.36,1)',
          }}
        >
          <path d="M260 100 V82" stroke="rgba(214,168,75,0.7)" strokeWidth="1.6" />
          <circle cx="260" cy="78" r="4" fill="#F0CF83" />
          <path d="M214 126 Q260 96 306 126 L316 182 Q308 216 260 224 Q212 216 204 182 Z" fill="url(#evoPlate)" stroke="rgba(131,199,255,0.5)" strokeWidth="1.4" />
          <path
            d="M218 150 Q260 136 302 150 L298 184 Q260 194 222 184 Z"
            fill="#08090D"
            stroke={listening ? 'rgba(131,199,255,0.9)' : 'rgba(214,168,75,0.8)'}
            strokeWidth="1.4"
            opacity={glow('perception')}
          />
          <path d="M230 164 Q260 158 290 164" fill="none" stroke={listening ? '#BFE3FF' : '#F0CF83'} strokeWidth={listening ? 3.4 : 3} strokeLinecap="round" opacity={listening ? 1 : glow('perception')} />
          <circle cx="206" cy="168" r="7" fill="#0D1018" stroke="rgba(214,168,75,0.6)" strokeWidth="1.2" />
          <circle cx="314" cy="168" r="7" fill="#0D1018" stroke="rgba(214,168,75,0.6)" strokeWidth="1.2" />
          <g opacity={responding ? 1 : glow('voice')}>
            <path d="M242 200 H278 M246 207 H274" stroke="#F0CF83" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <path d="M226 120 Q260 106 294 120" fill="none" stroke="rgba(240,207,131,0.35)" strokeWidth="1" />
          <circle cx="260" cy="126" r="2" fill={responding ? '#F0CF83' : '#F04452'} opacity="0.9" filter={responding ? 'url(#evoSoftGlow)' : undefined} />
        </g>

        {/* Perception arcs */}
        {(focus === 'perception' || state === 'listening') && (
          <g fill="none" stroke="#83C7FF" strokeWidth="1.2" strokeOpacity="0.7" className="animate-pulse-line">
            <path d="M180 128 Q160 162 180 196" />
            <path d="M164 120 Q138 162 164 204" strokeOpacity="0.35" />
            <path d="M340 128 Q360 162 340 196" stroke="#F0CF83" />
            <path d="M356 120 Q382 162 356 204" stroke="#F0CF83" strokeOpacity="0.35" />
          </g>
        )}
        {(focus === 'voice' || state === 'responding') && (
          <g stroke="#F0CF83" strokeWidth="1.6" strokeLinecap="round" opacity="0.8">
            <path d="M344 188 V208 M354 182 V214 M364 188 V208" />
            <path d="M156 188 V208 M146 182 V214 M136 188 V208" strokeOpacity="0.35" />
          </g>
        )}
      </svg>
    </div>
  );
}
