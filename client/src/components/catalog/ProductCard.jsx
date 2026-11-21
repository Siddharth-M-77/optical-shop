'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageCircle, ArrowUpRight } from 'lucide-react';
import { formatPrice, buildWhatsAppLink } from '@/lib/utils';
import { trackLeadClick } from '@/lib/client-api';

export default function ProductCard({ product, settings }) {
  if (!product) return null;

  const primaryImg = product.images?.[0]?.url;
  const secondaryImg = product.images?.[1]?.url;
  const onSale = product.salePrice && product.price > product.salePrice;
  const discount = onSale ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;
  const outOfStock = product.inStock === false;

  const whatsappNumber = settings?.whatsapp;
  const waMsg = `Hi! I would like to inquire about *${product.name}* (Price: ${formatPrice(
    product.salePrice || product.price
  )}). Is this available in store?`;

  return (
    <article className="group relative flex flex-col">
      {/* Image */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-100 ring-1 ring-neutral-200/70 transition-shadow duration-500 group-hover:shadow-lift"
      >
        {primaryImg ? (
          <>
            <Image
              src={primaryImg}
              alt={product.images?.[0]?.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-all duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
            />
            {secondaryImg && (
              <Image
                src={secondaryImg}
                alt=""
                aria-hidden="true"
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">No image</div>
        )}

        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold tracking-wide text-gold-200">
              −{discount}%
            </span>
          )}
          {product.isFeatured && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink ring-1 ring-neutral-200 backdrop-blur">
              Bestseller
            </span>
          )}
        </div>
        {outOfStock && (
          <span className="absolute right-3 top-3 z-10 rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-semibold text-neutral-500">
            On request
          </span>
        )}

        {/* Hover action */}
        <span className="absolute bottom-3 right-3 z-10 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-ink text-white opacity-0 shadow-lg transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      {/* Details */}
      <div className="flex flex-1 flex-col px-1 pt-4">
        <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
          <span className="truncate">{product.brand?.name || 'Eyewear'}</span>
          {product.colorVariants?.length > 0 && (
            <span className="flex shrink-0 items-center gap-1">
              {product.colorVariants.slice(0, 4).map((v, i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-neutral-300 ring-offset-1"
                  style={{ backgroundColor: v.hex || '#ccc' }}
                  title={v.name}
                />
              ))}
              {product.colorVariants.length > 4 && (
                <span className="ml-0.5 normal-case tracking-normal">+{product.colorVariants.length - 4}</span>
              )}
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 font-heading text-base leading-snug text-ink transition-colors hover:text-primary sm:text-lg"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-ink">{formatPrice(product.salePrice || product.price)}</span>
            {onSale && <span className="text-xs text-neutral-400 line-through">{formatPrice(product.price)}</span>}
          </div>

          {whatsappNumber && (
            <a
              href={buildWhatsAppLink(whatsappNumber, waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackLeadClick('whatsapp-click', {
                  productId: product._id,
                  message: `Product card WhatsApp enquiry: ${product.name}`,
                })
              }
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 transition-all hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
              aria-label={`Enquire about ${product.name} on WhatsApp`}
              title="Enquire on WhatsApp"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
