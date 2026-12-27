export function Footer() {
  return (
    <footer className="bg-[#1A0A0F] text-[#FFF4E6] pt-16 sm:pt-24 pb-8 overflow-x-clip">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-[#FFF4E6]/14">
          <div className="lg:col-span-5">
            <p className="font-display italic text-2xl sm:text-3xl text-[#F2A93B]">
              Old favourite. New fizz.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#FFF4E6]/72 max-w-[38ch]">
              ZOREVA is a sparkling hibiscus drink preparing for its first drop in Nigeria.
              Real petals, crisp sparkle, served ice cold.
            </p>
          </div>

          <div className="lg:col-span-3 lg:col-start-7">
            <h3 className="text-xs font-semibold text-[#F2A93B] mb-4">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF4E6]/82">
              <li>
                <a href="#story" className="nav-link inline-block hover:text-[#FFF4E6]">
                  The story
                </a>
              </li>
              <li>
                <a href="#ingredients" className="nav-link inline-block hover:text-[#FFF4E6]">
                  Ingredients
                </a>
              </li>
              <li>
                <a href="#flavours" className="nav-link inline-block hover:text-[#FFF4E6]">
                  Flavours
                </a>
              </li>
              <li>
                <a href="#moments" className="nav-link inline-block hover:text-[#FFF4E6]">
                  Drinking moments
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold text-[#F2A93B] mb-4">Launch</h3>
            <ul className="space-y-2.5 text-sm text-[#FFF4E6]/82">
              <li>
                <a href="#faq" className="nav-link inline-block hover:text-[#FFF4E6]">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#join" className="nav-link inline-block hover:text-[#FFF4E6]">
                  Join the launch list
                </a>
              </li>
              <li className="text-[#FFF4E6]/60">Lagos · Nigeria</li>
            </ul>
          </div>
        </div>

        {/* Monumental edge-to-edge brand wordmark */}
        <div className="pt-8 pb-4 select-none" aria-hidden="true">
          <p
            className="font-display font-bold leading-[0.82] tracking-[-0.05em] text-[#FFF4E6] text-center whitespace-nowrap"
            style={{ fontSize: 'clamp(3.6rem, 19vw, 18.5rem)' }}
          >
            ZOREVA
          </p>
        </div>

        <div className="pt-6 border-t border-[#FFF4E6]/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#FFF4E6]/58">
          <span>© 2026 ZOREVA. Preparing to launch in Nigeria.</span>
          <span>Non-alcoholic sparkling hibiscus drink.</span>
        </div>
      </div>
    </footer>
  );
}
