'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ProductGallery({ images = [], productName = 'Product' }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-[2rem] bg-white text-neutral-400 ring-1 ring-neutral-200/70">
        No image available
      </div>
    );
  }

  const selectedImage = images[selectedIndex] || images[0];
  const go = (dir) => setSelectedIndex((i) => (i + dir + images.length) % images.length);

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setZoomPos({ x: ((e.clientX - left) / width) * 100, y: ((e.clientY - top) / height) * 100 });
  };

  return (
    <div className="flex flex-col-reverse gap-4 sm:flex-row">
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto sm:flex-col sm:overflow-visible">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={cn(
                'relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white transition-all duration-300',
                idx === selectedIndex ? 'ring-2 ring-ink' : 'opacity-60 ring-1 ring-neutral-200 hover:opacity-100'
              )}
            >
              <Image
                src={img.url}
                alt={img.alt || `${productName} view ${idx + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Main image with hover magnifier */}
      <div
        className="group relative aspect-square flex-1 cursor-zoom-in overflow-hidden rounded-[2rem] bg-gradient-to-b from-white to-neutral-100 ring-1 ring-neutral-200/70"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        <Image
          key={selectedImage.url}
          src={selectedImage.url}
          alt={selectedImage.alt || productName}
          fill
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="animate-fade-in object-cover"
          priority
        />

        {isZoomed && (
          <div
            className="pointer-events-none absolute inset-0 z-20 hidden bg-white bg-no-repeat md:block"
            style={{
              backgroundImage: `url(${selectedImage.url})`,
              backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
              backgroundSize: '200%',
            }}
          />
        )}

        {images.length > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 max-md:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-soft transition-opacity group-hover:opacity-100 max-md:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-ink shadow-soft">
              {selectedIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
