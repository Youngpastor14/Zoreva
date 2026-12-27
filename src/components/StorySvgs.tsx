import { motion } from 'framer-motion';

export function StoryVisual({ index }: { index: number }) {
  return (
    <div className="relative w-full aspect-square max-w-[440px] mx-auto select-none">
      {/* Chapter 1: Sun-dried hibiscus calyx descending */}
      {index === 0 && (
        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <circle cx="200" cy="200" r="158" fill="#FFF4E6" fillOpacity="0.06" />
          <circle cx="200" cy="112" r="56" fill="#F2A93B" />
          <line x1="60" y1="296" x2="340" y2="296" stroke="#FFF4E6" strokeOpacity="0.28" strokeWidth="1.5" />

          {/* Falling/arranged crimson petals */}
          <motion.g
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            transform="translate(200 228)"
          >
            {[0, 72, 144, 216, 288].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path
                  d="M0 0 C-36 -24 -62 -82 -26 -112 C-10 -122 10 -122 26 -112 C62 -82 36 -24 0 0Z"
                  fill="#D7193F"
                />
                <path
                  d="M0 -12 C-8 -44 -14 -72 -18 -96 M0 -12 C0 -48 0 -80 0 -106 M0 -12 C8 -44 14 -72 18 -96"
                  stroke="#FFF4E6"
                  strokeOpacity="0.48"
                  strokeWidth="1.5"
                />
              </g>
            ))}
            <circle cx="0" cy="0" r="20" fill="#1A0A0F" />
            <path d="M0 0 C12 -32 28 -60 54 -84" stroke="#FFF4E6" strokeWidth="4" strokeLinecap="round" />
            <circle cx="52" cy="-84" r="6" fill="#F2A93B" />
            <circle cx="42" cy="-74" r="4.5" fill="#F2A93B" />
            <circle cx="58" cy="-72" r="4" fill="#F2A93B" />
          </motion.g>
        </svg>
      )}

      {/* Chapter 2: The Steep — jewel-red waves filling the vessel */}
      {index === 1 && (
        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <rect x="86" y="72" width="228" height="256" rx="114" fill="#7A0E2E" />
          <clipPath id="steep-vessel">
            <rect x="96" y="82" width="208" height="236" rx="104" />
          </clipPath>
          <g clipPath="url(#steep-vessel)">
            <motion.path
              d="M60 180 C120 156 176 206 238 176 C284 156 320 180 350 176 L350 340 L60 340 Z"
              fill="#580921"
              animate={{ x: [-12, 12, -12] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M60 222 C130 248 190 198 256 226 C300 244 330 214 360 220 L360 340 L60 340 Z"
              fill="#1A0A0F"
              fillOpacity="0.46"
              animate={{ x: [14, -14, 14] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Suspended steeped petal silhouettes */}
            <path d="M138 214 C156 202 180 212 178 232 C158 242 136 234 138 214Z" fill="#FFF4E6" fillOpacity="0.22" />
            <path d="M222 254 C244 240 268 252 264 274 C242 284 220 272 222 254Z" fill="#F2A93B" fillOpacity="0.34" />
          </g>
          {/* Rising steam ribbons */}
          {[156, 200, 244].map((x, i) => (
            <motion.path
              key={x}
              d={`M${x} 62 C${x - 14} 42 ${x + 14} 28 ${x} 10`}
              stroke="#FFF4E6"
              strokeOpacity="0.72"
              strokeWidth="2.5"
              strokeLinecap="round"
              animate={{ y: [4, -10, 4], opacity: [0.35, 0.85, 0.35] }}
              transition={{ duration: 3.4, delay: i * 0.4, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          <rect x="86" y="72" width="228" height="256" rx="114" stroke="#FFF4E6" strokeOpacity="0.35" strokeWidth="1.5" />
        </svg>
      )}

      {/* Chapter 3: The Spice — geometric orbit of ginger, pineapple, clove */}
      {index === 2 && (
        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <circle cx="200" cy="200" r="142" stroke="#1A0A0F" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="6 8" />
          <circle cx="200" cy="200" r="88" stroke="#7A0E2E" strokeOpacity="0.35" strokeWidth="1.5" />

          {/* Center ruby infusion disc */}
          <circle cx="200" cy="200" r="56" fill="#7A0E2E" />
          <circle cx="200" cy="200" r="30" fill="#D7193F" />

          {/* Orbiting spice tokens */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            style={{ originX: '200px', originY: '200px' }}
          >
            {/* Ginger slice top */}
            <g transform="translate(200 58)">
              <circle cx="0" cy="0" r="30" fill="#1A0A0F" />
              <circle cx="0" cy="0" r="24" fill="#FFF4E6" />
              <circle cx="0" cy="0" r="16" stroke="#D98E1D" strokeWidth="2" strokeDasharray="4 3" />
            </g>
            {/* Pineapple diamond bottom-right */}
            <g transform="translate(322 270)">
              <rect x="-26" y="-26" width="52" height="52" rx="10" transform="rotate(45)" fill="#204533" />
              <circle cx="0" cy="0" r="14" fill="#F2A93B" />
            </g>
            {/* Whole clove bud bottom-left */}
            <g transform="translate(78 270) rotate(-32)">
              <rect x="-5" y="-2" width="10" height="44" rx="5" fill="#1A0A0F" />
              <circle cx="0" cy="-12" r="16" fill="#7A0E2E" />
              <circle cx="-4" cy="-15" r="5" fill="#FFF4E6" fillOpacity="0.4" />
            </g>
          </motion.g>
        </svg>
      )}

      {/* Chapter 4: The Fizz — crisp can silhouette & sparkling eruption */}
      {index === 3 && (
        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <circle cx="200" cy="200" r="154" fill="#D7193F" fillOpacity="0.16" />

          {/* Crisp minimalist can silhouette */}
          <rect x="138" y="92" width="124" height="228" rx="18" fill="#7A0E2E" />
          <path d="M148 92 L252 92 L262 118 L138 118 Z" fill="#EAE2DA" />
          <ellipse cx="200" cy="92" rx="52" ry="9" fill="#FFF4E6" />
          <path d="M138 226 C174 208 226 244 262 222 L262 278 C226 264 174 292 138 274 Z" fill="#D7193F" />
          <text
            x="200"
            y="186"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="27"
            fontWeight="700"
            fill="#FFF4E6"
          >
            ZOREVA
          </text>
          <rect x="160" y="198" width="80" height="2" fill="#F2A93B" />

          {/* Animated champagne-fine bubbles shooting upward */}
          {[
            [110, 290, 9, 0],
            [292, 260, 12, 0.4],
            [126, 150, 7, 0.8],
            [282, 134, 10, 1.1],
            [176, 56, 8, 0.3],
            [224, 48, 6, 0.9],
            [196, 36, 11, 1.4],
            [250, 76, 5, 0.2],
            [148, 72, 6, 1.2],
          ].map(([cx, cy, r, delay], i) => (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={r}
              fill={i % 2 === 0 ? '#F2A93B' : '#FFF4E6'}
              fillOpacity={i % 2 === 0 ? 0.9 : 0.72}
              animate={{ y: [10, -28, 10], opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.8 + (i % 3) * 0.4, delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
