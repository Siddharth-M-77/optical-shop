import Link from 'next/link';
import { Sparkles, ArrowRight } from 'lucide-react';

export default function AnnouncementBar({ settings }) {
  const bar = settings?.announcementBar;
  if (!bar?.isActive || !bar?.text) return null;

  const inner = (
    <span className="inline-flex items-center gap-2">
      <Sparkles className="h-3.5 w-3.5 text-gold-300" />
      <span>{bar.text}</span>
      {bar.link && (
        <span className="inline-flex items-center gap-1 font-semibold text-gold-200 transition-transform group-hover:translate-x-0.5">
          Book now <ArrowRight className="h-3 w-3" />
        </span>
      )}
    </span>
  );

  return (
    <aside
      aria-label="Announcement"
      className="relative bg-ink px-4 py-2.5 text-center text-[11px] font-medium tracking-wide text-white/85 sm:text-xs"
    >
      <div className="container mx-auto">
        {bar.link ? (
          <Link href={bar.link} className="group">
            {inner}
          </Link>
        ) : (
          inner
        )}
      </div>
    </aside>
  );
}
