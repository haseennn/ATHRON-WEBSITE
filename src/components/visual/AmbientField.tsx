const DOTS = [
  [8, 18, 1.5, 0.35], [16, 74, 1, 0.25], [23, 32, 2, 0.3], [31, 86, 1.2, 0.22],
  [39, 12, 1.4, 0.3], [46, 64, 1, 0.28], [54, 24, 1.8, 0.25], [62, 82, 1.2, 0.3],
  [71, 42, 1, 0.24], [78, 15, 1.6, 0.26], [85, 68, 1.2, 0.32], [93, 34, 1.5, 0.24],
  [12, 52, 1, 0.2], [27, 61, 1.4, 0.22], [58, 48, 1, 0.22], [88, 88, 1.4, 0.2],
];

export function AmbientField({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      <div className="absolute -left-40 bottom-[-18%] h-[520px] w-[520px] rounded-full bg-electric/[0.09] blur-[110px]" />
      <div className="absolute -right-36 top-[-12%] h-[460px] w-[460px] rounded-full bg-crimson/[0.16] blur-[110px]" />
      <div className="absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/[0.05] blur-[130px]" />
      {DOTS.map(([x, y, s, o], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-gold-light"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${s}px`,
            height: `${s}px`,
            opacity: o,
          }}
        />
      ))}
    </div>
  );
}
