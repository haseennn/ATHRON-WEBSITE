import type { ReactNode } from 'react';
import { AmbientField } from '../visual/AmbientField';

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  lead: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
}

export function PageHero({ eyebrow, title, lead, children, aside, className = '' }: PageHeroProps) {
  return (
    <section className={`relative overflow-hidden border-b border-gold/10 ${className}`}>
      <AmbientField />
      <div className="shell relative py-20 md:py-28">
        <div className={aside ? 'grid items-center gap-12 lg:grid-cols-12' : ''}>
          <div className={aside ? 'lg:col-span-7' : 'max-w-4xl'}>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="display-xl mt-6 text-balance">{title}</h1>
            <p className="lead mt-7">{lead}</p>
            {children && <div className="mt-9 flex flex-wrap gap-3">{children}</div>}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
