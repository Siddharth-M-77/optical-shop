'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, MessageCircle } from 'lucide-react';
import JsonLd from '@/components/common/JsonLd';
import { generateFAQSchema } from '@/lib/jsonld';
import { cn } from '@/lib/utils';

export default function FAQSection({ section }) {
  const raw = section?.items || [];
  const items = Array.isArray(raw) ? raw : raw?.items || [];
  const [openIndex, setOpenIndex] = useState(0);

  if (items.length === 0) return null;

  return (
    <section className="py-20 sm:py-28" aria-label="Frequently asked questions">
      <JsonLd data={generateFAQSchema(items)} />
      <div className="container mx-auto grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow mb-4">Good to know</p>
            <h2 className="section-title text-balance">{section?.heading || 'Frequently Asked Questions'}</h2>
            {section?.subheading && <p className="section-sub">{section.subheading}</p>}
            <div className="mt-8 rounded-3xl bg-ink p-6 text-white">
              <MessageCircle className="h-6 w-6 text-gold-300" />
              <p className="mt-4 font-heading text-xl">Still have questions?</p>
              <p className="mt-1 text-sm text-white/60">Our optometrists are happy to help.</p>
              <Link href="/contact" className="btn-gold mt-5 px-5 py-2.5 text-xs">
                Contact us
              </Link>
            </div>
          </div>
        </div>

        <div className="divide-y divide-neutral-200 border-y border-neutral-200 lg:col-span-8">
          {items.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={item._id || index}>
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  aria-expanded={isOpen}
                >
                  <span className={cn('font-heading text-lg transition-colors sm:text-xl', isOpen ? 'text-primary' : 'text-ink group-hover:text-primary')}>
                    {item.question}
                  </span>
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500',
                      isOpen ? 'rotate-45 border-ink bg-ink text-white' : 'border-neutral-300 text-ink'
                    )}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                <div
                  className={cn(
                    'grid transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)]',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <div className="overflow-hidden">
                    {/* Answers are stored as sanitized HTML (sanitized server-side on save) */}
                    <div
                      className="prose prose-neutral max-w-2xl pb-6 text-[15px] leading-relaxed text-neutral-600 prose-p:my-0 [&_p+p]:mt-3 prose-a:text-primary prose-strong:text-ink"
                      dangerouslySetInnerHTML={{ __html: item.answer || '' }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
