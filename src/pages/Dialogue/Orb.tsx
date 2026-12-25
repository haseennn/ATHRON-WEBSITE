import { memo } from 'react';

interface OrbProps {
  speaker: 'athron' | 'anti';
  active: boolean;
  speaking: boolean;
  /** 0-1 visual intensity */
  intensity?: number;
  label: string;
}

export const Orb = memo(function Orb({ speaker, active, speaking, intensity = 0.6, label }: OrbProps) {
  const isAthron = speaker === 'athron';
  const colorA = isAthron ? '#39d98a' : '#ff6a3d';
  const colorB = isAthron ? '#4db8ff' : '#ff3b4e';
  const colorC = isAthron ? '#7fffd4' : '#ffb36b';
  const glow = isAthron ? 'rgba(77,184,255,0.35)' : 'rgba(255,90,60,0.35)';
  const glowStrong = isAthron ? 'rgba(57,217,138,0.55)' : 'rgba(255,70,70,0.55)';

  const scale = speaking ? 1 + intensity * 0.06 : active ? 1.01 : 0.97;
  const opacity = active ? 1 : 0.55;

  return (
    <div
      className={`dialogue-orb ${isAthron ? 'dialogue-orb--athron' : 'dialogue-orb--anti'} ${active ? 'is-active' : ''} ${speaking ? 'is-speaking' : ''}`}
      aria-label={label}
      role="img"
      style={{
        ['--orb-a' as string]: colorA,
        ['--orb-b' as string]: colorB,
        ['--orb-c' as string]: colorC,
        ['--orb-glow' as string]: glow,
        ['--orb-glow-strong' as string]: glowStrong,
        ['--orb-scale' as string]: String(scale),
        ['--orb-opacity' as string]: String(opacity),
        ['--orb-intensity' as string]: String(0.35 + intensity * 0.65),
      }}
    >
      <div className="dialogue-orb__ambient" />
      <div className="dialogue-orb__ring dialogue-orb__ring--outer" />
      <div className="dialogue-orb__ring dialogue-orb__ring--mid" />
      <div className="dialogue-orb__ring dialogue-orb__ring--inner" />

      <svg className="dialogue-orb__svg" viewBox="0 0 260 260" aria-hidden="true">
        <defs>
          <radialGradient id={`core-${speaker}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={colorC} stopOpacity="0.95" />
            <stop offset="35%" stopColor={colorA} stopOpacity="0.75" />
            <stop offset="70%" stopColor={colorB} stopOpacity="0.35" />
            <stop offset="100%" stopColor={colorB} stopOpacity="0.05" />
          </radialGradient>
          <radialGradient id={`halo-${speaker}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={colorA} stopOpacity="0.55" />
            <stop offset="60%" stopColor={colorB} stopOpacity="0.18" />
            <stop offset="100%" stopColor={colorB} stopOpacity="0" />
          </radialGradient>
          <filter id={`blur-${speaker}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </defs>

        {/* halo */}
        <circle cx="130" cy="130" r="108" fill={`url(#halo-${speaker})`} className="dialogue-orb__halo" />

        {/* orbit arcs */}
        <g className="dialogue-orb__orbits">
          <ellipse cx="130" cy="130" rx="92" ry="38" fill="none" stroke={colorB} strokeOpacity="0.35" strokeWidth="0.8" />
          <ellipse cx="130" cy="130" rx="92" ry="38" fill="none" stroke={colorA} strokeOpacity="0.18" strokeWidth="0.5" transform="rotate(60 130 130)" />
          <ellipse cx="130" cy="130" rx="92" ry="38" fill="none" stroke={colorC} strokeOpacity="0.16" strokeWidth="0.5" transform="rotate(120 130 130)" />
        </g>

        {/* neural links */}
        <g className="dialogue-orb__web" stroke={isAthron ? '#8be7c0' : '#ff9a86'} strokeWidth="0.7" strokeLinecap="round">
          <line x1="130" y1="72" x2="165" y2="100" />
          <line x1="165" y1="100" x2="176" y2="142" />
          <line x1="176" y1="142" x2="150" y2="175" />
          <line x1="150" y1="175" x2="110" y2="178" />
          <line x1="110" y1="178" x2="84" y2="145" />
          <line x1="84" y1="145" x2="92" y2="102" />
          <line x1="92" y1="102" x2="130" y2="72" />
          <line x1="130" y1="72" x2="130" y2="118" />
          <line x1="165" y1="100" x2="130" y2="118" />
          <line x1="176" y1="142" x2="130" y2="118" />
          <line x1="150" y1="175" x2="130" y2="118" />
          <line x1="110" y1="178" x2="130" y2="118" />
          <line x1="84" y1="145" x2="130" y2="118" />
          <line x1="92" y1="102" x2="130" y2="118" />
          <line x1="92" y1="102" x2="150" y2="175" />
          <line x1="165" y1="100" x2="110" y2="178" />
        </g>

        {/* core */}
        <g className="dialogue-orb__core-group">
          <circle cx="130" cy="130" r="58" fill={`url(#core-${speaker})`} className="dialogue-orb__core" />
          <circle cx="130" cy="130" r="42" fill="none" stroke={colorC} strokeOpacity="0.25" strokeWidth="0.8" />
          <circle cx="130" cy="130" r="28" fill="none" stroke={colorC} strokeOpacity="0.18" strokeWidth="0.6" />
          <circle cx="122" cy="120" r="18" fill={colorC} fillOpacity="0.12" filter={`url(#blur-${speaker})`} />
        </g>

        {/* nodes */}
        <g className="dialogue-orb__nodes" fill={colorC}>
          {[
            [130, 72], [165, 100], [176, 142], [150, 175], [110, 178], [84, 145], [92, 102], [130, 118],
            [148, 86], [108, 90], [188, 122], [72, 126], [160, 160], [102, 160],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i === 7 ? 3.2 : 2.2} className="dialogue-orb__node" style={{ animationDelay: `${i * 0.18}s` }} />
          ))}
        </g>

        {/* scan line */}
        <g className="dialogue-orb__scan">
          <line x1="70" y1="130" x2="190" y2="130" stroke={colorC} strokeOpacity="0.18" strokeWidth="0.7" />
        </g>
      </svg>

      <div className="dialogue-orb__label">
        <span className="dialogue-orb__name">{isAthron ? 'ATHRON' : 'ANTI-ATHRON'}</span>
        <span className="dialogue-orb__state">
          {speaking ? 'Speaking' : active ? 'Listening' : 'Idle'}
        </span>
      </div>
    </div>
  );
});
