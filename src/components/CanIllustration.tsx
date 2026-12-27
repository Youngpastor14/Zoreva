import { motion } from 'framer-motion';
import type { FlavourConfig } from '../data/brand';

interface CanIllustrationProps {
  flavour: FlavourConfig;
  className?: string;
  tilt?: boolean;
  /** Optional legacy prop kept for compatibility; floating dots removed by design */
  showBubbles?: boolean;
}

export function CanIllustration({
  flavour,
  className = '',
  tilt = false,
}: CanIllustrationProps) {
  const { labelBg, labelBand, labelText, labelSub, canGlow } = flavour.theme;
  const bandTextColor = flavour.id === 'pineapple' ? '#1A0A0F' : '#FFF4E6';
  const uid = flavour.id;

  return (
    <div className={`relative select-none ${className}`}>
      <svg
        viewBox="0 0 320 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={`ZOREVA ${flavour.name} 330ml sparkling zobo can`}
        className="w-full h-full overflow-visible"
        style={{
          transform: tilt ? 'rotate(-3deg)' : undefined,
        }}
      >
        <defs>
          {/* Cylindrical lighting gradient matching studio twin rim strips */}
          <linearGradient id={`can-shade-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#12060A" stopOpacity="0.62" />
            <stop offset="10%" stopColor="#FFF4E6" stopOpacity="0.28" />
            <stop offset="18%" stopColor="#12060A" stopOpacity="0.16" />
            <stop offset="32%" stopColor="#FFF4E6" stopOpacity="0.16" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="76%" stopColor="#12060A" stopOpacity="0.26" />
            <stop offset="88%" stopColor="#FFF4E6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#12060A" stopOpacity="0.6" />
          </linearGradient>

          <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D645F" />
            <stop offset="14%" stopColor="#F5EFE9" />
            <stop offset="28%" stopColor="#B8AFA8" />
            <stop offset="52%" stopColor="#E6DED7" />
            <stop offset="76%" stopColor="#857C76" />
            <stop offset="89%" stopColor="#F2EAE3" />
            <stop offset="100%" stopColor="#5E5652" />
          </linearGradient>

          <linearGradient id={`gloss-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFF4E6" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF4E6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFF4E6" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={`drop-${uid}`} cx="36%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
            <stop offset="32%" stopColor="#EBF2F5" stopOpacity="0.16" />
            <stop offset="84%" stopColor="#12060A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#12060A" stopOpacity="0.52" />
          </radialGradient>

          <clipPath id={`can-body-clip-${uid}`}>
            <path d="M76 92 C76 78 88 66 96 60 L224 60 C232 66 244 78 244 92 L252 112 L252 480 C252 496 242 510 232 514 L88 514 C78 510 68 496 68 480 L68 112 Z" />
          </clipPath>
        </defs>

        {/* Grounded soft contact shadow */}
        <ellipse cx="160" cy="534" rx="78" ry="11" fill="#12060A" fillOpacity="0.36" />

        {/* Subtle ambient studio glow */}
        <ellipse cx="160" cy="290" rx="112" ry="184" fill={canGlow} fillOpacity="0.14" />

        {/* Brushed aluminum tapered shoulder */}
        <path d="M84 58 L236 58 L250 102 L70 102 Z" fill={`url(#rim-${uid})`} />

        {/* Main can body */}
        <g clipPath={`url(#can-body-clip-${uid})`}>
          <motion.rect
            x="66"
            y="58"
            width="188"
            height="462"
            animate={{ fill: labelBg }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Metallic pinstripe bands */}
          <rect
            x="66"
            y="122"
            width="188"
            height="2.5"
            fill={flavour.id === 'ginger' ? '#7A0E2E' : '#F2A93B'}
          />
          <rect
            x="66"
            y="468"
            width="188"
            height="2.5"
            fill={flavour.id === 'ginger' ? '#7A0E2E' : '#F2A93B'}
          />

          {/* Wave band */}
          <motion.path
            d="M64 338 C102 316 140 360 182 338 C210 322 238 334 256 348 L256 426 C224 410 192 432 154 418 C114 402 86 422 64 412 Z"
            animate={{ fill: labelBand }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />

          {/* Top kicker */}
          <text
            x="160"
            y="144"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="7.5"
            fontWeight="600"
            letterSpacing="1.6"
            fill={labelSub}
          >
            SPARKLING ZOBO
          </text>

          {/* Small crest bloom */}
          <g transform="translate(160 194) scale(0.24)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <path
                key={deg}
                d="M0 0 C-28 -22 -46 -68 -18 -90 C-6 -98 6 -98 18 -90 C46 -68 28 -22 0 0Z"
                fill={flavour.id === 'ginger' ? '#7A0E2E' : '#F2A93B'}
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="16" fill="#1A0A0F" />
          </g>

          {/* Narrowed ZOREVA wordmark fully legible inside front curve */}
          <g transform="translate(160 268) scale(0.88, 1.24)">
            <text
              x="0"
              y="0"
              textAnchor="middle"
              fontFamily="Fraunces, Georgia, serif"
              fontSize="36"
              fontWeight="700"
              letterSpacing="-0.8"
              fill={labelText}
            >
              ZOREVA
            </text>
          </g>

          <rect x="108" y="286" width="104" height="1.5" fill={labelSub} />
          <text
            x="160"
            y="305"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontStyle="italic"
            fontSize="10.5"
            fill={labelText}
          >
            Old favourite. New fizz.
          </text>

          <text
            x="160"
            y="372"
            textAnchor="middle"
            fontFamily="Fraunces, Georgia, serif"
            fontSize="17"
            fontWeight="700"
            letterSpacing="0.4"
            fill={bandTextColor}
          >
            {flavour.name.toUpperCase()}
          </text>
          <text
            x="160"
            y="391"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="6.5"
            fontWeight="600"
            letterSpacing="1.2"
            fill={bandTextColor}
            opacity="0.9"
          >
            {flavour.id === 'classic'
              ? 'HIBISCUS · GINGER · CLOVES'
              : flavour.id === 'ginger'
                ? 'DOUBLE GINGER · HIBISCUS'
                : 'PINEAPPLE · HIBISCUS · FIZZ'}
          </text>

          <text
            x="160"
            y="450"
            textAnchor="middle"
            fontFamily="Inter, sans-serif"
            fontSize="7"
            fontWeight="600"
            letterSpacing="1.2"
            fill={labelSub}
          >
            330ML · ICE COLD · 0% ALC
          </text>

          {/* Subtle translucent condensation droplets seated directly on the can */}
          {[
            [102, 168, 3.2, 4.4],
            [92, 224, 2.5, 3.6],
            [114, 314, 2.8, 4.0],
            [216, 176, 3.8, 5.2],
            [228, 240, 2.4, 3.4],
            [208, 322, 3.0, 4.2],
            [188, 434, 2.3, 3.2],
            [104, 424, 3.2, 4.5],
            [232, 392, 3.4, 4.8],
            [86, 376, 2.2, 3.0],
            [128, 212, 2.0, 2.8],
            [202, 286, 2.1, 2.9],
            [222, 448, 2.6, 3.8],
            [112, 456, 2.1, 2.8],
          ].map(([dx, dy, rx, ry], idx) => (
            <g key={idx}>
              <ellipse
                cx={dx}
                cy={dy}
                rx={rx}
                ry={ry}
                fill={`url(#drop-${uid})`}
              />
              <circle
                cx={dx - rx * 0.28}
                cy={dy - ry * 0.34}
                r={rx * 0.24}
                fill="#FFFFFF"
                fillOpacity="0.82"
              />
            </g>
          ))}

          {/* Twin studio rim reflections + cylindrical lighting */}
          <rect x="66" y="58" width="188" height="462" fill={`url(#can-shade-${uid})`} />
          <rect x="96" y="64" width="20" height="450" fill={`url(#gloss-${uid})`} />
          <rect x="220" y="64" width="10" height="450" fill={`url(#gloss-${uid})`} opacity="0.65" />
        </g>

        {/* Tapered concave base rim */}
        <path
          d="M78 504 L242 504 C236 518 228 524 214 524 L106 524 C92 524 84 518 78 504 Z"
          fill={`url(#rim-${uid})`}
        />

        {/* Rolled top aluminum chime + recessed lid + pull tab */}
        <ellipse cx="160" cy="58" rx="76" ry="12" fill={`url(#rim-${uid})`} />
        <ellipse cx="160" cy="56" rx="69" ry="9" fill="#9E948E" />
        <ellipse cx="160" cy="55" rx="61" ry="7" fill="#D5CCC5" />
        <ellipse cx="155" cy="54" rx="13" ry="3.5" fill="#8C827C" />
        <rect x="150" y="51" width="22" height="4.5" rx="2.2" fill="#EFE8E2" stroke="#7A716C" strokeWidth="0.6" />
        <circle cx="160" cy="53.5" r="1.8" fill="#7A716C" />
      </svg>
    </div>
  );
}
