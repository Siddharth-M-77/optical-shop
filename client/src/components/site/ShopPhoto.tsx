import Image from 'next/image';
import type { Photo } from '@/lib/photos';
import { getShopPhotos } from '@/lib/shop-photos';
import PhotoFigure from './PhotoFigure';

type Props = { index: number; fallback: Photo };
const sizes = '(min-width: 1024px) 420px, 94vw';

/** One real photo from the admin gallery, shown whole. The placeholder is used only while the gallery is empty. */
export default async function ShopPhoto({ index, fallback }: Props) {
  const uploaded = await getShopPhotos();
  if (uploaded.length === 0) return <PhotoFigure photo={fallback} sizes={sizes} />;
  const { src, alt } = uploaded[index % uploaded.length];
  return (
    <figure data-reveal className="relative mx-auto w-full max-w-[420px]">
      <div aria-hidden="true" className="absolute -inset-6 rounded-[3rem] bg-gradient-to-br from-neon-yellow/25 to-neon-pink/25 blur-3xl" />
      <div data-scroll data-scroll-speed="0.06" className="relative">
        <Image src={src.src} alt={alt} width={src.width} height={src.height} sizes={sizes} className="h-auto w-full rounded-3xl border border-white/10" />
      </div>
    </figure>
  );
}
