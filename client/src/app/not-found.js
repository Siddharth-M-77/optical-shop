import Link from 'next/link';
import NotFoundTracker from '@/components/common/NotFoundTracker';
import { Glasses, Home, Search } from 'lucide-react';

export const metadata = {
  title: 'Page Not Found | 404',
  description: 'The page you are looking for does not exist or has been moved.',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-neutral-50 px-4 py-16">
      <NotFoundTracker />
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-12 text-center border border-neutral-200 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-6">
          <Glasses className="w-8 h-8" />
        </div>
        <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
          404 Error
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mb-3">
          Page Can&rsquo;t Be Found
        </h1>
        <p className="text-sm text-neutral-600 leading-relaxed mb-8">
          Looks like this frame went out of focus! The link you clicked might be outdated or the page has moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl shadow hover:opacity-95 transition-all"
          >
            <Home className="w-4 h-4" />
            <span>Go to Homepage</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-xs sm:text-sm px-5 py-3 rounded-xl transition-all"
          >
            <Search className="w-4 h-4" />
            <span>Browse Products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
