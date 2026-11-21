import { Star, ArrowUpRight } from 'lucide-react';

export default function GoogleReviewCTA({ section, settings }) {
  const gbpReviewLink = settings?.gbpReviewLink;
  if (!gbpReviewLink) return null;

  const content = section?.content || {};

  return (
    <section className="pb-20 sm:pb-24">
      <div className="container mx-auto">
        <div className="relative flex flex-col items-center justify-between gap-8 overflow-hidden rounded-3xl bg-gold-100 px-6 py-10 text-center sm:px-12 md:flex-row md:text-left">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-gold-200/70 blur-3xl" />
          <div className="relative">
            <div className="mb-3 flex items-center justify-center gap-1 md:justify-start">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-gold-500 text-gold-500" />
              ))}
              <span className="ml-2 text-xs font-bold uppercase tracking-[0.18em] text-gold-700">Google Reviews</span>
            </div>
            <h3 className="font-heading text-2xl font-normal text-ink sm:text-3xl">
              {section?.heading || 'Had a great experience with us?'}
            </h3>
            <p className="mt-2 max-w-xl text-sm text-ink/70">
              {content.text ||
                'Your honest feedback helps our team continue providing precision eye testing and top quality service.'}
            </p>
          </div>
          <a href={gbpReviewLink} target="_blank" rel="noopener noreferrer" className="btn-primary relative shrink-0">
            {content.buttonText || 'Write a Google Review'} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
