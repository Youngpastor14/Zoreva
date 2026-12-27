import { useState } from 'react';
import { motion } from 'framer-motion';
import { MOMENTS, type MomentItem } from '../data/brand';
import { MomentVisual } from './MomentSvgs';

function MomentCardMedia({ moment }: { moment: MomentItem }) {
  const [failed, setFailed] = useState(false);

  if (moment.imageUrl && !failed) {
    return (
      <div className="w-full sm:w-[230px] lg:w-[260px] shrink-0 aspect-[4/5] rounded-xl overflow-hidden bg-[#1A0A0F]/20 self-end">
        <img
          src={moment.imageUrl}
          alt={moment.imageAlt ?? moment.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        />
      </div>
    );
  }

  return (
    <div className="mt-6 w-full max-w-[300px] self-end -mb-3 -mr-2 transition-transform duration-500 ease-out group-hover:scale-[1.035]">
      <MomentVisual id={moment.id} />
    </div>
  );
}

export function MomentsSection() {
  return (
    <section
      id="moments"
      aria-label="When to drink ZOREVA"
      className="bg-[#FFF4E6] text-[#1A0A0F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 sm:mb-18">
          <div>
            <p className="text-xs sm:text-sm font-medium theme-text-deep mb-3">
              Where it belongs
            </p>
            <h2
              className="font-display font-bold leading-[1.02] tracking-[-0.03em] max-w-[16ch] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.75rem)' }}
            >
              Built for real Nigerian hours.
            </h2>
          </div>
          <p className="max-w-[38ch] text-base leading-relaxed text-[#1A0A0F]/76">
            Not a drink trapped behind velvet ropes. Crack one when the speakers warm up,
            when the laptop stays bright, or when the foil comes off the tray.
          </p>
        </div>

        {/* Asymmetric editorial poster grid combining 4:5 food photography & graphic posters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6">
          {MOMENTS.map((moment, idx) => {
            const isPhotoFeature = Boolean(moment.imageUrl);
            const spanClass = isPhotoFeature ? 'md:col-span-7' : 'md:col-span-5';
            return (
              <motion.article
                key={moment.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: (idx % 2) * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ backgroundColor: moment.bg, color: moment.ink }}
                className={`${spanClass} group rounded-2xl overflow-hidden ${
                  isPhotoFeature
                    ? 'flex flex-col sm:flex-row sm:items-stretch justify-between gap-6'
                    : 'flex flex-col justify-between'
                } min-h-[340px] sm:min-h-[380px] p-7 sm:p-8 lg:p-9 relative transition-transform duration-300 hover:-translate-y-1`}
              >
                <div className="relative z-10 flex flex-col justify-start max-w-[34ch]">
                  <p
                    className="text-xs font-medium mb-2.5 opacity-85"
                    style={{ color: moment.accent }}
                  >
                    {moment.kicker}
                  </p>
                  <h3 className="font-display font-bold text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.04] tracking-tight">
                    {moment.title}
                  </h3>
                  <p className="mt-3.5 text-sm sm:text-base leading-relaxed opacity-86">
                    {moment.line}
                  </p>
                </div>

                <MomentCardMedia moment={moment} />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
