import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQS } from '../data/brand';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-label="Frequently asked questions"
      className="bg-[#FFF4E6] text-[#1A0A0F] py-24 sm:py-32 border-t border-[#1A0A0F]/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28">
          <p className="text-xs sm:text-sm font-medium theme-text-deep mb-3">
            Good questions
          </p>
          <h2
            className="font-display font-bold leading-[1.04] tracking-[-0.03em] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)' }}
          >
            Before you ask in the group chat.
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#1A0A0F]/72 max-w-[34ch]">
            Everything about the brew, the cities, and what happens on launch day.
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#1A0A0F]/14 border-y border-[#1A0A0F]/14">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            const panelId = `faq-panel-${faq.id}`;
            const buttonId = `faq-btn-${faq.id}`;

            return (
              <div key={faq.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(faq.id)}
                    className="w-full py-6 sm:py-7 flex items-center justify-between gap-6 text-left cursor-pointer group min-h-[64px]"
                  >
                    <span className="font-display font-semibold text-xl sm:text-2xl tracking-[-0.015em] text-[#1A0A0F] group-hover:text-[#7A0E2E] transition-colors">
                      {faq.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-9 h-9 rounded-full shrink-0 border border-[#1A0A0F]/22 flex items-center justify-center transition-transform duration-300 ${
                        isOpen ? 'rotate-45 bg-[#1A0A0F] text-[#FFF4E6] border-[#1A0A0F]' : 'text-[#1A0A0F] group-hover:border-[#1A0A0F]'
                      }`}
                    >
                      <Plus size={18} strokeWidth={2} />
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-7 pr-8 sm:pr-14 text-base leading-relaxed text-[#1A0A0F]/78 max-w-[62ch]">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
