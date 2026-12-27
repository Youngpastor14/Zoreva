import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS } from '../data/brand';
import { StoryVisual } from './StorySvgs';

gsap.registerPlugin(ScrollTrigger);

export function StorySection({ reducedMotion }: { reducedMotion: boolean }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPinnedDesktop, setIsPinnedDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsPinnedDesktop(mq.matches && !reducedMotion);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [reducedMotion]);

  useEffect(() => {
    if (!isPinnedDesktop || !wrapperRef.current || !pinRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: 'top top',
        end: '+=240%',
        pin: pinRef.current,
        anticipatePin: 1,
        scrub: 0.25,
        onUpdate: (self) => {
          const next = Math.min(
            STORY_CHAPTERS.length - 1,
            Math.floor(self.progress * STORY_CHAPTERS.length)
          );
          setActiveIndex((prev) => (prev === next ? prev : next));
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [isPinnedDesktop]);

  const current = STORY_CHAPTERS[activeIndex];

  // Mobile / reduced-motion graceful stacked chapters (zero scroll trapping)
  if (!isPinnedDesktop) {
    return (
      <section id="story" aria-label="From hibiscus petal to can">
        <div className="bg-[#1A0A0F] text-[#FFF4E6] px-5 sm:px-8 pt-16 pb-8">
          <p className="text-xs font-medium text-[#F2A93B] mb-2">From petal to can</p>
          <h2 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-balance">
            How we brew the fizz.
          </h2>
        </div>

        <div className="flex flex-col">
          {STORY_CHAPTERS.map((chapter, idx) => (
            <div
              key={chapter.index}
              style={{ backgroundColor: chapter.bg, color: chapter.ink }}
              className="px-5 sm:px-8 py-14 sm:py-18"
            >
              <div className="mx-auto max-w-[680px]">
                <p
                  className="text-xs font-semibold tabular-nums mb-3"
                  style={{ color: chapter.accent }}
                >
                  {chapter.index}. {chapter.label}
                </p>
                <h3 className="font-display font-bold text-3xl sm:text-4xl leading-[1.08] tracking-tight text-balance">
                  {chapter.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed opacity-88">
                  {chapter.body}
                </p>
                <p className="mt-3 text-sm font-medium italic opacity-90">
                  {chapter.detail}
                </p>
                <div className="mt-8 max-w-[280px] mx-auto">
                  <StoryVisual index={idx} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="story" ref={wrapperRef} aria-label="From hibiscus petal to can">
      <div
        ref={pinRef}
        className="w-full min-h-[100svh] flex items-center transition-colors duration-700"
        style={{
          backgroundColor: current.bg,
          color: current.ink,
        }}
      >
        <div className="mx-auto w-full max-w-[1440px] px-12 py-20 grid grid-cols-12 gap-12 items-center">
          {/* Left narrative column */}
          <div className="col-span-6 flex flex-col justify-between min-h-[460px]">
            <div>
              <p
                className="text-sm font-medium mb-6"
                style={{ color: current.accent }}
              >
                From petal to can
              </p>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="text-sm font-semibold tabular-nums opacity-78 mb-3">
                    {current.index}. {current.label}
                  </p>
                  <h2
                    className="font-display font-bold leading-[1.03] tracking-[-0.03em] text-balance"
                    style={{ fontSize: 'clamp(2.6rem, 4.4vw, 4.25rem)' }}
                  >
                    {current.title}
                  </h2>
                  <p className="mt-6 max-w-[44ch] text-lg leading-relaxed opacity-88">
                    {current.body}
                  </p>
                  <p
                    className="mt-5 font-display italic text-xl"
                    style={{ color: current.accent }}
                  >
                    {current.detail}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive chapter step switcher (accessible & clickable too) */}
            <div
              role="tablist"
              aria-label="Story chapters"
              className="mt-12 grid grid-cols-4 gap-3 pt-6 border-t border-current/20"
            >
              {STORY_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={chapter.index}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`text-left py-2 transition-opacity cursor-pointer ${
                      isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                    }`}
                  >
                    <span className="block h-[2px] w-full mb-3 bg-current/25 overflow-hidden">
                      <span
                        className="block h-full transition-transform duration-300 origin-left"
                        style={{
                          backgroundColor: current.accent,
                          transform: isActive ? 'scaleX(1)' : 'scaleX(0)',
                        }}
                      />
                    </span>
                    <span className="block text-xs tabular-nums font-semibold">
                      {chapter.index}
                    </span>
                    <span className="block text-xs mt-0.5 whitespace-nowrap">
                      {chapter.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right visual composition column */}
          <div className="col-span-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.index}
                initial={{ opacity: 0, scale: 0.92, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.95, rotate: 3 }}
                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <StoryVisual index={activeIndex} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
