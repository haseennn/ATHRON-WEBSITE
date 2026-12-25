import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Smartphone, Bot, Blocks } from 'lucide-react';
import { AthronSymbol } from '../brand/AthronSymbol';

const BRANCHES = [
  {
    id: 'web',
    title: 'ATHRON WEB',
    subtitle: 'Digital interaction through mobile applications',
    to: '/web',
    icon: Smartphone,
    accent: 'text-ice border-ice/30',
  },
  {
    id: 'evo',
    title: 'ATHRON EVO',
    subtitle: 'Physical interaction through robotics',
    to: '/evo',
    icon: Bot,
    accent: 'text-gold-light border-gold/35',
  },
  {
    id: 'other',
    title: 'OTHER INTEGRATIONS',
    subtitle: 'Applications and connected devices',
    to: '/contact?type=Collaboration%20enquiry',
    icon: Blocks,
    accent: 'text-[#f48690] border-red/30',
  },
];

export function EcosystemDiagram() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="relative mx-auto max-w-5xl">
      {/* Central intelligence */}
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-gold/40 bg-nearblack/80 shadow-[0_0_70px_rgba(214,168,75,0.14)]">
          <div className="absolute -inset-3 rounded-full border border-dashed border-gold/20 animate-orb-spin" style={{ animationDuration: '40s' }} />
          <AthronSymbol size={92} animated />
        </div>
        <p className="micro mt-6 text-gold">CENTRAL INTELLIGENCE</p>
        <h3 className="display-md mt-2">ATHRON Intelligence System</h3>
      </div>

      {/* Vertical stem + horizontal connector */}
      <div className="relative h-16 w-full">
        <div className="absolute left-1/2 top-0 h-16 w-px -translate-x-1/2 bg-gradient-to-b from-gold/70 to-gold/20" />
        <div className="absolute left-[16.66%] right-[16.66%] top-16 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
        <span className="absolute left-1/2 top-6 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold-light shadow-[0_0_12px_#F0CF83]" />
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {BRANCHES.map((branch, index) => {
          const Icon = branch.icon;
          return (
            <div key={branch.id} className="relative flex flex-col items-center">
              <div className="absolute -top-16 left-1/2 h-16 w-px -translate-x-1/2 bg-gradient-to-b from-gold/45 to-gold/10" />
              <Link
                to={branch.to}
                onMouseEnter={() => setActive(branch.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(branch.id)}
                onBlur={() => setActive(null)}
                className={`panel group flex h-full w-full flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/50 ${
                  active === branch.id ? 'border-gold/60 shadow-[0_16px_50px_rgba(214,168,75,0.1)]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-full border bg-void/60 ${branch.accent}`}>
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="micro">0{index + 1}</span>
                </div>
                <h4 className="mt-6 font-display text-lg tracking-wide text-chalk">{branch.title}</h4>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-silver">{branch.subtitle}</p>
                <span className="mt-6 inline-flex items-center gap-2 font-mono text-[0.65rem] tracking-[0.18em] text-gold uppercase">
                  Explore <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
