import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import type { FlavourConfig } from '../data/brand';
import { CanIllustration } from './CanIllustration';
import { CanErrorBoundary } from './CanErrorBoundary';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

const HeroCan3D = lazy(() => import('./HeroCan3D'));

function detect3DCapability(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const nav = navigator as Navigator & { deviceMemory?: number };
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) {
      return false;
    }
    if (
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 2
    ) {
      return false;
    }
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface HeroSectionProps {
  activeFlavour: FlavourConfig;
  reducedMotion: boolean;
}

export function HeroSection({ activeFlavour, reducedMotion }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const canStageRef = useRef<HTMLDivElement>(null);
  const [canMount3D, setCanMount3D] = useState(false);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    setCanMount3D(detect3DCapability());
  }, []);

  // Pause 3D rendering whenever hero scrolls completely off screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroVisible(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !canStageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(canStageRef.current, {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const fallbackCan = (
    <div className="w-full h-full flex items-center justify-center p-2">
      <CanIllustration
        flavour={activeFlavour}
        className="h-full max-h-[340px] sm:max-h-[460px] lg:max-h-[540px] w-auto"
        tilt
      />
    </div>
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] theme-bg-deep text-[#FFF4E6] overflow-x-clip flex flex-col justify-between pt-[72px] pb-6 lg:pt-[84px] lg:pb-10"
    >
      {/* Subtle studio backdrop gradient behind the can */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[12%] w-[72vw] h-[72vw] max-w-[780px] max-h-[780px] rounded-full opacity-26 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${activeFlavour.theme.canGlow} 0%, transparent 64%)`,
        }}
      />

      {/* Mobile-first layout: headline + full uncropped can + main button fit cleanly in first view */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 flex-1 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-3 sm:gap-6 lg:gap-8">
        {/* Headline & copy */}
        <div className="w-full lg:col-span-6 flex flex-col items-start text-left pt-2 lg:pt-0 order-1">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="text-xs sm:text-sm font-medium tracking-[0.04em] text-[#F2A93B] mb-2.5 lg:mb-5"
          >
            Sparkling zobo · Nigeria
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.68, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-bold text-[#FFF4E6] leading-[0.94] tracking-[-0.035em] text-balance"
            style={{ fontSize: 'clamp(2.55rem, 7.6vw, 7.1rem)' }}
          >
            Old favourite.
            <br />
            <span className="italic font-medium text-[#F2A93B]">New fizz.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="hidden sm:block mt-5 lg:mt-7 max-w-[44ch] text-base lg:text-lg leading-relaxed text-[#FFF4E6]/86"
          >
            The deep crimson hibiscus brew Nigeria already loves — warmed with ginger,
            lifted with pineapple and clove, chilled hard, and sparked inside a crisp 330ml can.
          </motion.p>

          {/* Desktop CTA sits directly under copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex mt-9 flex-wrap items-center gap-5"
          >
            <MagneticButton
              href="#join"
              className="px-7 py-3.5 rounded-full bg-[#F2A93B] text-[#1A0A0F] hover:bg-[#FFF4E6] text-base min-h-[50px]"
            >
              Join the launch list
              <ArrowDownRight size={18} strokeWidth={2.2} />
            </MagneticButton>
            <a
              href="#flavours"
              className="nav-link text-base font-medium text-[#FFF4E6]/90 hover:text-[#FFF4E6] py-2"
            >
              See the 3 flavours
            </a>
          </motion.div>
        </div>

        {/* Full uncropped 3D can stage */}
        <motion.div
          ref={canStageRef}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.72, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:col-span-6 relative h-[350px] sm:h-[460px] lg:h-[620px] xl:h-[660px] flex items-center justify-center order-2"
        >
          {canMount3D ? (
            <CanErrorBoundary fallback={fallbackCan}>
              <Suspense fallback={fallbackCan}>
                <HeroCan3D
                  flavour={activeFlavour}
                  reducedMotion={reducedMotion}
                  isVisible={isHeroVisible}
                />
              </Suspense>
            </CanErrorBoundary>
          ) : (
            fallbackCan
          )}
        </motion.div>

        {/* Mobile / tablet CTA positioned cleanly beneath the full can inside the first viewport */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full flex lg:hidden flex-wrap items-center justify-between gap-4 pt-1 pb-2 order-3"
        >
          <MagneticButton
            href="#join"
            className="flex-1 sm:flex-none px-6 py-3.5 rounded-full bg-[#F2A93B] text-[#1A0A0F] hover:bg-[#FFF4E6] text-sm sm:text-base min-h-[48px]"
          >
            Join the launch list
            <ArrowDownRight size={17} strokeWidth={2.2} />
          </MagneticButton>
          <a
            href="#flavours"
            className="nav-link text-sm font-medium text-[#FFF4E6]/90 hover:text-[#FFF4E6] py-2 whitespace-nowrap shrink-0"
          >
            3 flavours
          </a>
        </motion.div>
      </div>

      {/* Bottom editorial spec line */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 mt-3 lg:mt-5 pt-4 border-t border-[#FFF4E6]/18 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#FFF4E6]/78">
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span>Now pouring: {activeFlavour.name}</span>
          <span aria-hidden="true">·</span>
          <span>330ml chilled can</span>
          <span aria-hidden="true">·</span>
          <span>Zero alcohol</span>
        </div>
        <span className="hidden sm:inline text-[#FFF4E6]/68">
          Drag gently to turn the can
        </span>
      </div>
    </section>
  );
}
