import type { LucideIcon } from 'lucide-react';

export default function IconBadge({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="icon-badge">
      <Icon className="h-7 w-7" strokeWidth={1.6} aria-hidden="true" />
    </span>
  );
}
