import Link from 'next/link';
import Image from 'next/image';
import { Calendar, ArrowRight } from 'lucide-react';
import { HI } from '@/lib/i18n';
import { cleanPhoneNumber } from '@/lib/utils';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import TrackedLink from '@/components/common/TrackedLink';

/**
 * Hindi rendering of a Page / Service / Category / Blog / Area.
 * Uses only the human-written `hi` fields — never machine-translates.
 */
export default function HindiArticle({ doc, settings, enPath, crumbs = [], image, extra }) {
  const hi = doc.hi || {};
  return (
    <div lang="hi">
      <section className="border-b border-neutral-200/70 bg-white">
        <div className="container mx-auto max-w-4xl py-10 sm:py-16">
          <Breadcrumbs items={[...crumbs, { name: hi.title, url: `/hi${enPath}` }]} homeLabel={HI.home} />
          <h1 className="mt-8 text-balance font-heading text-4xl font-light leading-tight text-ink sm:text-5xl">{hi.title}</h1>
          {hi.shortDescription && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-neutral-600">{hi.shortDescription}</p>}
          <Link href={enPath} hrefLang="en-IN" lang="en" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">
            {HI.readEnglish} →
          </Link>
        </div>
      </section>

      <div className="container mx-auto grid max-w-4xl grid-cols-1 gap-10 py-12">
        {image?.url && (
          <div className="relative aspect-[16/8] overflow-hidden rounded-3xl bg-neutral-100">
            <Image src={image.url} alt={image.alt || hi.title} fill sizes="(max-width: 1024px) 100vw, 900px" className="object-cover" />
          </div>
        )}
        <article
          className="prose prose-lg prose-neutral max-w-none leading-loose prose-headings:font-heading prose-headings:font-normal prose-a:text-primary"
          dangerouslySetInnerHTML={{ __html: hi.content || '' }}
        />
        {extra}
        <div className="flex flex-wrap gap-3 rounded-3xl bg-ink p-6 text-white sm:p-8">
          <div className="mr-auto">
            <p className="font-heading text-2xl">{settings?.hiShopName || settings?.shopName}</p>
            {settings?.hiLocality && <p className="mt-1 text-sm text-white/60">{settings.hiLocality}</p>}
          </div>
          <Link href="/book-appointment" className="btn-gold">
            <Calendar className="h-4 w-4" /> {HI.bookTest}
          </Link>
          {settings?.phone && (
            <TrackedLink kind="call" href={`tel:+${cleanPhoneNumber(settings.phone)}`} className="btn-glass">
              {HI.callUs} <ArrowRight className="h-4 w-4" />
            </TrackedLink>
          )}
        </div>
      </div>
    </div>
  );
}
