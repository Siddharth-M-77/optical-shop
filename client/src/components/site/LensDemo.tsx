import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const rows = ['E', 'FP', 'TOZ', 'LPED', 'PECFD'];
const sizes = ['text-[7rem] sm:text-[10.5rem]', 'text-[4.5rem] sm:text-[7rem]', 'text-[3.25rem] sm:text-[5rem]', 'text-[2.25rem] sm:text-[3.5rem]', 'text-[1.6rem] sm:text-[2.5rem]'];

function Letters() {
  return rows.map((row, i) => (
    <span key={row} className={`flex justify-center gap-[0.35em] font-extrabold leading-[1.12] ${sizes[i]}`}>
      {row.split('').map((letter) => (
        <span key={letter}>{letter}</span>
      ))}
    </span>
  ));
}

/** Letters like an eye chart: blurred, until a lens passes over them while scrolling. Only an animation, not a test. */
export default function LensDemo() {
  return (
    <section data-lens className="relative border-y border-white/10 bg-coal-soft">
      <div className="sticky top-0 flex min-h-[100svh] items-center overflow-hidden pb-20 pt-24 md:pb-8">
        <div className="container mx-auto grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="section-title text-balance">From blurry to clear</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-paper/90">
              Yeh sirf ek animation hai, eye test nahi. Chashme ka number jaanne ke liye dukaan par aayein.
            </p>
            <Link href="/eye-test" className="text-link mt-3 inline-flex min-h-11 items-center gap-2">
              Eye test ki taiyari
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div data-lens-chart aria-hidden="true" className="lens-chart relative mx-auto aspect-square w-full max-w-[21rem] select-none sm:max-w-[30rem]">
            <div className="lens-blur absolute inset-0 flex flex-col justify-center text-paper">
              <Letters />
            </div>
            <div className="lens-sharp absolute inset-0 flex flex-col justify-center text-neon-yellow">
              <Letters />
            </div>
            <div className="lens-ring" />
          </div>
        </div>
      </div>
    </section>
  );
}
