import Image from 'next/image';
import logo from '@images/logo.svg';
import logoDark from '@images/logo-dark.svg';
import { siteConfig } from '@/lib/site-config';
import { cn } from '@/lib/utils';

/** Hindi logo (vector, sharp at every size) with the shop's English name as real text below it. */
export default function Logo({ dark = false, priority = false, className }: { dark?: boolean; priority?: boolean; className?: string }) {
  return (
    <span className={cn('block w-[230px]', className)}>
      <Image src={dark ? logoDark : logo} alt="" priority={priority} className="h-auto w-full" />
      <span className={cn('mt-1 block text-sm font-semibold leading-tight', dark ? 'text-white' : 'text-ink')}>{siteConfig.name}</span>
    </span>
  );
}
