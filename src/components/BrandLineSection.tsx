import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT_WORDS = [
  'Zobo',
  'never',
  'needed',
  'to',
  'become',
  'something',
  'else.',
  'It',
  'just',
  'needed',
  'an',
  'ice-cold',
  'can,',
  'proper',
  'fizz,',
  'and',
  'the',
  'respect',
  'it',
  'always',
  'deserved.',
];

export function BrandLineSection({ reducedMotion }: { reducedMotion: boolean }) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;
    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>('.reveal-word');
      gsap.fromTo(
        words,
        { opacity: 0.16, y: 12 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 76%',
            end: 'bottom 58%',
            scrub: 0.55,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Our point of view"
      className="bg-[#FFF4E6] text-[#1A0A0F] py-24 sm:py-32 lg:py-40"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-3 pt-2">
            <p className="text-xs sm:text-sm font-medium theme-text-deep">
              Why we built ZOREVA
            </p>
            <div className="mt-4 h-px w-16 theme-bg-deep opacity-35" />
          </div>

          <div className="lg:col-span-9">
            <h2
              className="font-display font-medium leading-[1.08] tracking-[-0.025em] text-[#1A0A0F] text-balance"
              style={{ fontSize: 'clamp(2.1rem, 4.9vw, 4.55rem)' }}
            >
              {STATEMENT_WORDS.map((word, idx) => {
                const isHighlight =
                  word === 'ice-cold' || word === 'fizz,' || word === 'respect';
                return (
                  <span
                    key={`${word}-${idx}`}
                    className={`reveal-word inline-block mr-[0.26em] ${
                      isHighlight ? 'italic theme-text-accent' : ''
                    }`}
                  >
                    {word}
                  </span>
                );
              })}
            </h2>

            <p className="mt-10 max-w-[54ch] text-base sm:text-lg leading-relaxed text-[#1A0A0F]/76">
              From market sacks in Kano to stainless steel coolers in Lekki, everyone has a
              zobo memory. We took the real petals, the warm kitchen spice, and made a
              sparkling pour you can grab cold anywhere the day takes you.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
