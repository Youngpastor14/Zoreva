import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS, type FlavourConfig } from '../data/brand';
import { CanErrorBoundary } from './CanErrorBoundary';

gsap.registerPlugin(ScrollTrigger);

const StoryCanStill = lazy(() => import('./StoryCanStill'));

interface StoryMediaProps {
  index: number;
  activeFlavour: FlavourConfig;
  reducedMotion: boolean;
}

function StoryPhotoCard({
  src,
  alt,
  reducedMotion,
}: {
  src: string;
  alt: string;
  reducedMotion: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [-18, 18]);

  return (
    <div
      ref={frameRef}
      className="relative w-full max-w-[360px] lg:max-w-[410px] aspect-[4/5] mx-auto rounded-2xl overflow-hidden bg-[#1A0A0F]/22"
    >
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        style={{ y, scale: 1.08 }}
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
}

function StoryChapterMedia({ index, activeFlavour, reducedMotion }: StoryMediaProps) {
  const chapter = STORY_CHAPTERS[index];

  if (index === 3) {
    const placeholder = (
      <div className="w-full max-w-[360px] lg:max-w-[410px] aspect-[4/5] mx-auto flex items-center justify-center">
        <span className="text-xs font-medium text-[#FFF4E6]/60">
          ZOREVA {activeFlavour.name}
        </span>
      </div>
    );

    return (
      <div className="w-full max-w-[360px] lg:max-w-[420px] aspect-[4/5] mx-auto">
        <CanErrorBoundary fallback={placeholder}>
          <Suspense fallback={placeholder}>
            <StoryCanStill flavour={activeFlavour} />
          </Suspense>
        </CanErrorBoundary>
      </div>
    );
  }

  return (
    <StoryPhotoCard
      src={chapter.imageUrl ?? ''}
      alt={chapter.imageAlt ?? chapter.title}
      reducedMotion={reducedMotion}
    />
  );
}

export function StorySection({
  activeFlavour,
  reducedMotion,
}: {
  activeFlavour: FlavourConfig;
  reducedMotion: boolean;
}) {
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
            <motion.div
              key={chapter.index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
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
                <div className="mt-8">
                  <StoryChapterMedia
                    index={idx}
                    activeFlavour={activeFlavour}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            </motion.div>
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
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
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

          <div className="col-span-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.index}
                initial={{ opacity: 0, scale: 0.96, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -12 }}
                transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
                className="w-full"
              >
                <StoryChapterMedia
                  index={activeIndex}
                  activeFlavour={activeFlavour}
                  reducedMotion={reducedMotion}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
