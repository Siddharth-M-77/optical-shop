import Link from 'next/link';
import { Glasses, Phone } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import NotFoundTracker from '@/components/common/NotFoundTracker';
import { cmsEnabled } from '@/lib/site-config';

export default function NotFoundContent() {
  return (
    <div className="container mx-auto flex min-h-[60vh] items-center justify-center py-16">
      {cmsEnabled && <NotFoundTracker />}
      <div className="card w-full max-w-xl p-8 text-center sm:p-12">
        <Glasses className="mx-auto mb-6 h-12 w-12 text-primary" strokeWidth={1.5} aria-hidden="true" />
        <h1 className="font-heading text-3xl font-medium sm:text-4xl">Yeh page nahi mila (404)</h1>
        <p className="mt-4 text-neutral-700">
          Link purana ya galat ho sakta hai. Home page par jaayein, ya seedhe dukaan par call karke poochh lein.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <TrackedLink kind="call" location="not_found" className="btn-primary text-base">
            <Phone className="h-5 w-5" aria-hidden="true" />
            Call karein
          </TrackedLink>
          <Link href="/" className="btn-outline text-base">
            Home
          </Link>
          <Link href="/contact" className="btn-outline text-base">
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
