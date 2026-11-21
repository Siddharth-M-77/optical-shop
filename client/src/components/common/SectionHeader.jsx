import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Editorial section header: eyebrow, serif title, optional subheading and link. */
export default function SectionHeader({ eyebrow, title, subtitle, link, linkText, align = 'left', dark = false, className }) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-12 flex flex-col gap-6 sm:mb-14',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && <p className={cn('eyebrow mb-4', dark && 'text-gold-300 before:bg-gold-300')}>{eyebrow}</p>}
        <h2 className={cn('section-title text-balance', dark && 'text-white')}>{title}</h2>
        {subtitle && <p className={cn('section-sub', dark && 'text-white/60')}>{subtitle}</p>}
      </div>
      {link && !centered && (
        <Link
          href={link}
          className={cn(
            'group inline-flex shrink-0 items-center gap-2 text-sm font-semibold',
            dark ? 'text-white' : 'text-ink'
          )}
        >
          <span className="link-underline">{linkText}</span>
          <span
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-full border transition-all',
              dark ? 'border-white/25 group-hover:bg-white group-hover:text-ink' : 'border-neutral-300 group-hover:bg-ink group-hover:text-white'
            )}
          >
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}
    </div>
  );
}
