import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { FLAVOURS, type FlavourConfig, type FlavourId } from '../data/brand';
import { CanIllustration } from './CanIllustration';

interface FlavoursSectionProps {
  activeFlavour: FlavourConfig;
  onSelectFlavour: (id: FlavourId) => void;
  reducedMotion: boolean;
}

export function FlavoursSection({
  activeFlavour,
  onSelectFlavour,
  reducedMotion,
}: FlavoursSectionProps) {
  return (
    <section
      id="flavours"
      aria-label="Choose your flavour"
      className="theme-bg-deep text-[#FFF4E6] py-24 sm:py-32 lg:py-36 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left selector & flavour story */}
          <div className="lg:col-span-6">
            <p className="text-xs sm:text-sm font-medium text-[#F2A93B] mb-3">
              Three launch flavours
            </p>
            <h2
              className="font-display font-bold leading-[1.02] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.5rem)' }}
            >
              Pick your pour. Watch the room shift.
            </h2>

            {/* Interactive flavour selector buttons */}
            <div
              role="tablist"
              aria-label="Flavour selection"
              className="mt-10 flex flex-col divide-y divide-[#FFF4E6]/18 border-y border-[#FFF4E6]/18"
            >
              {FLAVOURS.map((flavour) => {
                const isSelected = flavour.id === activeFlavour.id;
                return (
                  <button
                    key={flavour.id}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => onSelectFlavour(flavour.id)}
                    className={`group w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left transition-all cursor-pointer min-h-[56px] ${
                      isSelected ? 'opacity-100' : 'opacity-62 hover:opacity-95'
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="text-xs sm:text-sm font-semibold tabular-nums text-[#F2A93B]">
                        {flavour.shortLabel}
                      </span>
                      <div>
                        <span className="font-display font-bold text-2xl sm:text-3xl tracking-tight block">
                          {flavour.name}
                        </span>
                        <span className="text-xs sm:text-sm text-[#FFF4E6]/78 mt-0.5 block">
                          {flavour.tagline}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`w-9 h-9 rounded-full shrink-0 border-2 transition-transform duration-300 ${
                        isSelected ? 'scale-110 border-[#FFF4E6]' : 'scale-95 border-[#FFF4E6]/35 group-hover:scale-105'
                      }`}
                      style={{ backgroundColor: flavour.theme.labelBand }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Active flavour detail readout */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFlavour.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8"
              >
                <p className="text-base sm:text-lg leading-relaxed text-[#FFF4E6]/88 max-w-[48ch]">
                  {activeFlavour.description}
                </p>

                <dl className="mt-7 grid grid-cols-3 gap-4 pt-6 border-t border-[#FFF4E6]/18 max-w-[460px]">
                  <div>
                    <dt className="text-xs text-[#FFF4E6]/62">Sparkle</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#FFF4E6]">
                      {activeFlavour.fizzLevel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#FFF4E6]/62">Ginger heat</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#FFF4E6]">
                      {activeFlavour.heatLevel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#FFF4E6]/62">Profile</dt>
                    <dd className="mt-1 text-sm font-semibold text-[#FFF4E6]">
                      {activeFlavour.sweetness}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap items-center gap-6">
                  <a
                    href="#top"
                    className="nav-link inline-flex items-center gap-1.5 text-sm font-medium text-[#F2A93B] hover:text-[#FFF4E6]"
                  >
                    <ArrowUp size={15} />
                    Inspect {activeFlavour.name} on the 3D can
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right studio can display updating smoothly */}
          <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-6">
            <div
              aria-hidden="true"
              className="w-[300px] sm:w-[380px] aspect-square rounded-full absolute opacity-30 transition-colors duration-700"
              style={{
                background: `radial-gradient(circle, ${activeFlavour.theme.gold} 0%, transparent 66%)`,
              }}
            />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeFlavour.id}
                initial={{ opacity: 0, scale: 0.92, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: -2 }}
                exit={{ opacity: 0, scale: 0.94, rotate: 5 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 w-[230px] sm:w-[290px] lg:w-[310px]"
              >
                <CanIllustration
                  flavour={activeFlavour}
                  showBubbles={!reducedMotion}
                />
              </motion.div>
            </AnimatePresence>

            <p className="relative z-10 mt-4 text-xs sm:text-sm text-[#FFF4E6]/74 text-center max-w-[36ch]">
              {activeFlavour.serveNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
