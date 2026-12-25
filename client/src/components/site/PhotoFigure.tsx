import Image from 'next/image';
import type { Photo } from '@/lib/photos';

type Props = { photo: Photo; sizes: string; priority?: boolean; caption?: boolean; className?: string };

/** 4:3 shop photo. The box keeps its shape even if a replacement file has another ratio. */
export default function PhotoFigure({ photo, sizes, priority = false, caption = true, className }: Props) {
  return (
    <figure data-reveal className={className}>
      <Image
        src={photo.src}
        alt={photo.alt}
        sizes={sizes}
        priority={priority}
        className="aspect-[4/3] w-full rounded-3xl bg-neutral-200 object-cover"
      />
      {caption && photo.caption && <figcaption className="mt-3 text-paper/90">{photo.caption}</figcaption>}
    </figure>
  );
}
