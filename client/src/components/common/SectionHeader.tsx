import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  link?: string;
  linkText?: string;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
};

/** Editorial section header: eyebrow, serif title, optional subheading and link. */
export default function SectionHeader({ eyebrow, title, subtitle, link, linkText, align = 'left', dark = false, className }: Props) {
  const centered = align === 'center';
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-6 sm:mb-12',
        centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between',
        className
      )}
    >
      <div className={cn('max-w-2xl', centered && 'mx-auto')}>
        {eyebrow && <p className={cn('eyebrow mb-4', dark && 'text-gold-300 before:bg-gold-300')}>{eyebrow}</p>}
        <h2 className={cn('section-title text-balance', dark && 'text-white')}>{title}</h2>
        {subtitle && <p className={cn('section-sub', dark && 'text-white/75')}>{subtitle}</p>}
      </div>
      {link && !centered && (
        <Link href={link} className={cn('group inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold', dark ? 'text-white' : 'text-ink')}>
          <span className="link-underline">{linkText}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
