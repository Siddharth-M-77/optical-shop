import { Eye, ShieldCheck, Clock, Award, Sparkles, CheckCircle2, Zap, Wrench, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

const iconMap = {
  eye: Eye,
  shield: ShieldCheck,
  clock: Clock,
  award: Award,
  sparkles: Sparkles,
  zap: Zap,
  wrench: Wrench,
  'badge-check': BadgeCheck,
};

// Static class names so Tailwind keeps them (dynamic `lg:grid-cols-${n}` gets purged)
const LG_COLS = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' };

export default function USPSection({ section }) {
  const items = section?.content?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="relative z-10 border-b border-neutral-200/70 bg-white" aria-label="Why choose us">
      <div className="container mx-auto">
        <div className={cn('grid grid-cols-1 divide-neutral-200/70 sm:grid-cols-2 lg:divide-x', LG_COLS[Math.min(items.length, 4)])}>
          {items.map((item, index) => {
            const Icon = iconMap[item.icon?.toLowerCase()] || CheckCircle2;
            return (
              <div key={index} className="group flex items-start gap-4 px-2 py-7 lg:px-8 lg:first:pl-0 lg:last:pr-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-50 text-gold-600 ring-1 ring-gold-200 transition-all duration-500 group-hover:bg-ink group-hover:text-gold-300 group-hover:ring-ink">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="font-sans text-sm font-bold text-ink">{item.title}</h3>
                  {item.text && <p className="mt-1 text-[13px] leading-relaxed text-neutral-500">{item.text}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
