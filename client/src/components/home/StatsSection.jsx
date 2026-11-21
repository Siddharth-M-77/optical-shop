import { cn } from '@/lib/utils';

// Static class names so Tailwind keeps them (dynamic `md:grid-cols-${n}` gets purged)
const MD_COLS = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };

export default function StatsSection({ section }) {
  const items = section?.content?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto">
        <div
          className={cn(
            'grid grid-cols-2 gap-y-10 rounded-3xl border border-neutral-200/70 bg-white px-6 py-12 shadow-soft sm:px-10',
            MD_COLS[Math.min(items.length, 4)],
            'md:divide-x md:divide-neutral-200/70'
          )}
        >
          {items.map((stat, idx) => (
            <div key={idx} className="px-4 text-center">
              <div className="font-heading text-4xl font-light tracking-tight text-ink sm:text-6xl">
                {Number(stat.value)?.toLocaleString('en-IN')}
                <span className="text-gold-500">{stat.suffix ?? '+'}</span>
              </div>
              <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
