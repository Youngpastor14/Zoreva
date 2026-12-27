import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { FLAVOURS, type FlavourId } from './data/brand';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BrandLineSection } from './components/BrandLineSection';
import { StorySection } from './components/StorySection';
import { IngredientsSection } from './components/IngredientsSection';
import { FlavoursSection } from './components/FlavoursSection';
import { MomentsSection } from './components/MomentsSection';
import { FaqSection } from './components/FaqSection';
import { LaunchFormSection } from './components/LaunchFormSection';
import { Footer } from './components/Footer';

export default function App() {
  const [flavourId, setFlavourId] = useState<FlavourId>('classic');
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeFlavour =
    FLAVOURS.find((f) => f.id === flavourId) ?? FLAVOURS[0];

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Smoothly update CSS custom properties across the whole page on flavour selection
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--z-deep', activeFlavour.theme.deep);
    root.style.setProperty('--z-surface', activeFlavour.theme.surface);
    root.style.setProperty('--z-accent', activeFlavour.theme.accent);
    root.style.setProperty('--z-gold', activeFlavour.theme.gold);
    root.style.setProperty('--z-on-accent', activeFlavour.theme.onAccent);
    root.style.setProperty('--z-can-glow', activeFlavour.theme.canGlow);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', activeFlavour.theme.deep);
    }
  }, [activeFlavour]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#FFF4E6] text-[#1A0A0F]">
        {/* Subtle editorial paper grain across the canvas */}
        <div className="grain-overlay" aria-hidden="true" />

        <Navbar />

        <main>
          <HeroSection
            activeFlavour={activeFlavour}
            reducedMotion={reducedMotion}
          />
          <BrandLineSection reducedMotion={reducedMotion} />
          <StorySection
            activeFlavour={activeFlavour}
            reducedMotion={reducedMotion}
          />
          <IngredientsSection reducedMotion={reducedMotion} />
          <FlavoursSection
            activeFlavour={activeFlavour}
            onSelectFlavour={setFlavourId}
            reducedMotion={reducedMotion}
          />
          <MomentsSection />
          <FaqSection />
          <LaunchFormSection activeFlavour={activeFlavour} />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
