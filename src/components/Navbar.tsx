import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

const NAV_LINKS = [
  { href: '#story', label: 'Story' },
  { href: '#ingredients', label: 'Ingredients' },
  { href: '#flavours', label: 'Flavours' },
  { href: '#faq', label: 'FAQ' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    if (menuOpen) {
      document.addEventListener('keydown', onKeyDown);
    }
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'bg-[#FFF4E6] border-[#1A0A0F]/12 text-[#1A0A0F]'
          : 'theme-bg-deep border-[#FFF4E6]/10 text-[#FFF4E6]'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 h-15 lg:h-[70px] flex items-center justify-between gap-6">
        {/* Zone 1: Single wordmark */}
        <a
          href="#top"
          className="font-display font-bold text-xl sm:text-2xl tracking-[-0.03em] whitespace-nowrap shrink-0"
        >
          ZOREVA
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="nav-link whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:block">
            <MagneticButton
              href="#join"
              className={`px-5 py-2.5 rounded-full text-sm transition-colors ${
                scrolled
                  ? 'bg-[#1A0A0F] text-[#FFF4E6] hover:bg-[#7A0E2E]'
                  : 'bg-[#F2A93B] text-[#1A0A0F] hover:bg-[#FFF4E6]'
              }`}
            >
              Join the list
            </MagneticButton>
          </div>

          <a
            href="#join"
            className={`sm:hidden inline-flex items-center px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
              scrolled
                ? 'bg-[#1A0A0F] text-[#FFF4E6]'
                : 'bg-[#F2A93B] text-[#1A0A0F]'
            }`}
          >
            Join the list
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-current/30 cursor-pointer"
          >
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden bg-[#1A0A0F] text-[#FFF4E6] border-b border-[#FFF4E6]/12 px-5 pt-4 pb-8"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#FFF4E6]/12">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="py-4 font-display text-3xl font-medium tracking-tight hover:text-[#F2A93B] transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#moments"
                onClick={() => setMenuOpen(false)}
                className="py-4 font-display text-3xl font-medium tracking-tight hover:text-[#F2A93B] transition-colors"
              >
                Moments
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
