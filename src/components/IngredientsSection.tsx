import { motion } from 'framer-motion';
import { INGREDIENTS } from '../data/brand';
import { IngredientSvg } from './IngredientSvgs';

export function IngredientsSection() {
  return (
    <section
      id="ingredients"
      aria-label="What goes inside ZOREVA"
      className="bg-[#FFF4E6] text-[#1A0A0F] py-24 sm:py-32 lg:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Asymmetric editorial section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-14 sm:pb-18 border-b border-[#1A0A0F]/14">
          <div className="lg:col-span-7">
            <p className="text-xs sm:text-sm font-medium theme-text-deep mb-3">
              Inside every can
            </p>
            <h2
              className="font-display font-bold leading-[1.02] tracking-[-0.03em] text-balance"
              style={{ fontSize: 'clamp(2.4rem, 5.2vw, 4.75rem)' }}
            >
              Four things you can actually pronounce.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:pb-2">
            <p className="max-w-[44ch] text-base sm:text-lg leading-relaxed text-[#1A0A0F]/76">
              Nothing mysterious hidden behind big Latin words. Just the exact market
              ingredients your kitchen has trusted for generations, balanced and fizzed.
            </p>
          </div>
        </div>

        {/* Staggered asymmetric editorial botanical spread */}
        <div className="mt-14 sm:mt-20 grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-16 lg:gap-y-24">
          {INGREDIENTS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.62,
                delay: idx % 2 === 0 ? 0 : 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`group grid grid-cols-1 sm:grid-cols-12 gap-6 sm:gap-8 items-center pb-12 border-b border-[#1A0A0F]/12 ${
                idx % 2 === 1 ? 'md:mt-14' : ''
              }`}
            >
              <div className="sm:col-span-5 flex items-center justify-center sm:justify-start">
                <div className="w-[190px] sm:w-full max-w-[230px] transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:rotate-1">
                  <IngredientSvg id={item.id} className="w-full h-auto" />
                </div>
              </div>

              <div className="sm:col-span-7 flex flex-col">
                <div className="flex items-center gap-2.5 text-xs font-medium text-[#1A0A0F]/64 mb-2">
                  <span className="tabular-nums font-semibold" style={{ color: item.accentColor }}>
                    {item.index}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.localName}</span>
                </div>

                <h3 className="font-display font-bold text-3xl sm:text-4xl tracking-[-0.025em] text-[#1A0A0F]">
                  {item.name}
                </h3>

                <p className="mt-1.5 font-display italic text-lg" style={{ color: item.accentColor }}>
                  {item.role}
                </p>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#1A0A0F]/78 max-w-[38ch]">
                  {item.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
