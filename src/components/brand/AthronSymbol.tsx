import { useId } from 'react';

interface AthronSymbolProps {
  className?: string;
  size?: number | string;
  animated?: boolean;
  label?: string;
}

export function AthronSymbol({
  className = '',
  size = 64,
  animated = false,
  label = 'ATHRON Neural Core symbol',
}: AthronSymbolProps) {
  const uid = useId().replace(/:/g, '');
  const coreGrad = `core-${uid}`;
  const goldGrad = `gold-${uid}`;
  const glow = `glow-${uid}`;

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={coreGrad} cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#F0CF83" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#D6A84B" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#08090D" stopOpacity="0.92" />
        </radialGradient>
        <linearGradient id={goldGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F0CF83" />
          <stop offset="55%" stopColor="#D6A84B" />
          <stop offset="100%" stopColor="#9B7130" />
        </linearGradient>
        <filter id={glow} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g className={animated ? 'origin-center animate-orb-spin' : ''} style={{ transformOrigin: '50px 50px' }}>
        <g fill="none" stroke={`url(#${goldGrad})`} strokeWidth="1.7" strokeLinecap="round">
          <path d="M 53.9 6.8 A 45 45 0 0 1 91.8 45.5" />
          <path d="M 93.2 54.3 A 45 45 0 0 1 54.5 93.2" />
          <path d="M 46.1 93.2 A 45 45 0 0 1 8.2 54.5" />
          <path d="M 6.8 45.7 A 45 45 0 0 1 45.5 6.8" />
        </g>
        <circle cx="50" cy="50" r="39.5" fill="none" stroke="#F0CF83" strokeOpacity="0.28" strokeWidth="0.6" strokeDasharray="1.6 4.2" />
      </g>

      <g className={animated ? 'origin-center animate-orb-spin-reverse' : ''} style={{ transformOrigin: '50px 50px' }}>
        <g fill="none" strokeWidth="0.75" strokeOpacity="0.52">
          <path d="M 50 11 L 77.6 22.4 L 89 50 L 77.6 77.6 L 50 89 L 22.4 77.6 L 11 50 L 22.4 22.4 Z" stroke="#83C7FF" strokeOpacity="0.38" />
          <path d="M 50 11 L 50 28 M 77.6 22.4 L 65.6 34.4 M 89 50 L 72 50 M 77.6 77.6 L 65.6 65.6 M 50 89 L 50 72 M 22.4 77.6 L 34.4 65.6 M 11 50 L 28 50 M 22.4 22.4 L 34.4 34.4" stroke="#D6A84B" strokeOpacity="0.6" />
          <path d="M 22.4 22.4 L 77.6 77.6 M 77.6 22.4 L 22.4 77.6" stroke="#83C7FF" strokeOpacity="0.16" />
        </g>
        <g fill="#F0CF83">
          <circle cx="50" cy="11" r="1.9" /><circle cx="77.6" cy="22.4" r="1.5" />
          <circle cx="89" cy="50" r="1.9" /><circle cx="77.6" cy="77.6" r="1.5" />
          <circle cx="50" cy="89" r="1.9" /><circle cx="22.4" cy="77.6" r="1.5" />
          <circle cx="11" cy="50" r="1.9" /><circle cx="22.4" cy="22.4" r="1.5" />
        </g>
      </g>

      <path d="M 26.6 30.2 A 27 27 0 0 0 25.5 66" fill="none" stroke="#167BFF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.85" />
      <path d="M 74.2 30.6 A 27 27 0 0 1 73.8 68.4" fill="none" stroke="#F04452" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.8" />

      <circle cx="50" cy="50" r="22.5" fill={`url(#${coreGrad})`} stroke="#D6A84B" strokeWidth="1.15" strokeOpacity="0.9" />
      <circle cx="50" cy="50" r="18.5" fill="none" stroke="#F0CF83" strokeWidth="0.6" strokeOpacity="0.4" strokeDasharray="10 3 2 3" />

      <g filter={`url(#${glow})`}>
        <path d="M 40.5 62.5 L 50 36.5 L 59.5 62.5" fill="none" stroke={`url(#${goldGrad})`} strokeWidth="2.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 44.2 55.2 H 55.8" fill="none" stroke="#F0CF83" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M 50 32.2 L 52.2 34.7 L 50 37.2 L 47.8 34.7 Z" fill="#F0CF83" />
      </g>
    </svg>
  );
}
