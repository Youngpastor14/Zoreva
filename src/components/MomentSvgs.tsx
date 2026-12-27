export function MomentVisual({
  id,
}: {
  id: 'owambe' | 'study' | 'traffic' | 'sunday';
}) {
  if (id === 'owambe') {
    // Festive Nigerian gele pleats, brass horn rhythm arcs, celebration confetti
    return (
      <svg viewBox="0 0 320 220" fill="none" className="w-full h-full">
        {/* Rhythmic concentric celebration rings */}
        <circle cx="246" cy="48" r="108" stroke="#F2A93B" strokeOpacity="0.24" strokeWidth="1.5" />
        <circle cx="246" cy="48" r="76" stroke="#F2A93B" strokeOpacity="0.4" strokeWidth="1.5" />
        <circle cx="246" cy="48" r="44" fill="#F2A93B" fillOpacity="0.18" />

        {/* Stylized pleated fan / gele silhouette */}
        <g transform="translate(88 186)">
          <path d="M0 0 L-72 -62 C-58 -92 -34 -112 -8 -122 L0 0Z" fill="#D7193F" />
          <path d="M0 0 L-44 -106 C-16 -124 16 -124 44 -106 L0 0Z" fill="#F2A93B" />
          <path d="M0 0 L8 -122 C34 -112 58 -92 72 -62 L0 0Z" fill="#D7193F" />
          <path d="M0 0 L-88 -12 C-86 -38 -78 -56 -66 -70 L0 0Z" fill="#FFF4E6" fillOpacity="0.88" />
          <path d="M0 0 L66 -70 C78 -56 86 -38 88 -12 L0 0Z" fill="#FFF4E6" fillOpacity="0.88" />
          <circle cx="0" cy="-14" r="18" fill="#1A0A0F" />
        </g>

        {/* Floating confetti geometry (no emojis) */}
        <rect x="206" y="114" width="22" height="8" rx="4" transform="rotate(-24 206 114)" fill="#F2A93B" />
        <rect x="252" y="156" width="28" height="8" rx="4" transform="rotate(18 252 156)" fill="#FFF4E6" />
        <circle cx="238" cy="84" r="8" fill="#D7193F" />
        <circle cx="276" cy="122" r="5" fill="#F2A93B" />
        <path d="M188 158 L198 142 L208 158 Z" fill="#FFF4E6" fillOpacity="0.85" />
      </svg>
    );
  }

  if (id === 'study') {
    // Late-night desk lamp cone, open notebook pages, crisp chilled can silhouette
    return (
      <svg viewBox="0 0 320 220" fill="none" className="w-full h-full">
        {/* Warm amber desk lamp light cone */}
        <path d="M98 22 L198 220 L10 220 Z" fill="#F2A93B" fillOpacity="0.16" />
        <line x1="20" y1="22" x2="98" y2="22" stroke="#FFF4E6" strokeOpacity="0.35" strokeWidth="3" />
        <path d="M74 36 C74 14 122 14 122 36 Z" fill="#F2A93B" />
        <circle cx="98" cy="36" r="6" fill="#FFF4E6" />

        {/* Subtle moon & window stars */}
        <circle cx="266" cy="48" r="18" fill="#FFF4E6" fillOpacity="0.9" />
        <circle cx="274" cy="42" r="16" fill="#1A0A0F" />
        <circle cx="222" cy="40" r="2.2" fill="#FFF4E6" fillOpacity="0.7" />
        <circle cx="240" cy="86" r="1.8" fill="#F2A93B" fillOpacity="0.8" />

        {/* Minimalist open book */}
        <path d="M36 186 C76 172 114 176 144 190 L144 206 C110 194 74 192 36 206 Z" fill="#FFF4E6" fillOpacity="0.92" />
        <path d="M144 190 C174 176 212 172 252 186 L252 206 C214 192 178 194 144 206 Z" fill="#EAE0D5" />
        <rect x="64" y="182" width="52" height="2.5" rx="1" fill="#1A0A0F" fillOpacity="0.25" />
        <rect x="172" y="182" width="48" height="2.5" rx="1" fill="#D7193F" fillOpacity="0.45" />

        {/* Chilled ZOREVA can silhouette beside the desk */}
        <rect x="234" y="114" width="44" height="84" rx="7" fill="#D7193F" />
        <rect x="234" y="114" width="44" height="8" rx="4" fill="#FFF4E6" />
        <rect x="234" y="156" width="44" height="18" fill="#7A0E2E" />
        <circle cx="256" cy="96" r="4" fill="#FFF4E6" fillOpacity="0.7" />
        <circle cx="268" cy="82" r="2.5" fill="#F2A93B" fillOpacity="0.8" />
      </svg>
    );
  }

  if (id === 'traffic') {
    // Third Mainland sunset horizon, glowing red brake light ribbons, bridge cables
    return (
      <svg viewBox="0 0 320 220" fill="none" className="w-full h-full">
        {/* Sun resting low on Lagos lagoon */}
        <circle cx="220" cy="116" r="56" fill="#7A0E2E" fillOpacity="0.18" />
        <circle cx="220" cy="116" r="36" fill="#D7193F" />

        {/* Bridge suspension silhouette */}
        <line x1="0" y1="128" x2="320" y2="128" stroke="#1A0A0F" strokeWidth="4" />
        {[64, 152, 240].map((px) => (
          <g key={px}>
            <line x1={px} y1="62" x2={px} y2="128" stroke="#1A0A0F" strokeWidth="3.5" />
            <line x1={px} y1="62" x2={px - 44} y2="128" stroke="#1A0A0F" strokeOpacity="0.45" strokeWidth="1.2" />
            <line x1={px} y1="62" x2={px + 44} y2="128" stroke="#1A0A0F" strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
        ))}

        {/* Sweeping traffic tail-light ribbons */}
        <path d="M-10 156 Q96 146 210 162 T340 152" stroke="#7A0E2E" strokeWidth="8" strokeLinecap="round" />
        <path d="M-10 176 Q110 164 236 184 T340 174" stroke="#1A0A0F" strokeWidth="6" strokeLinecap="round" />
        <path d="M-10 198 Q128 188 228 202 T340 192" stroke="#D7193F" strokeWidth="10" strokeLinecap="round" />

        {/* Bright crimson brake-light pips */}
        {[42, 88, 134, 188, 256, 294].map((x, i) => (
          <rect
            key={x}
            x={x}
            y={i % 2 === 0 ? 152 : 193}
            width={i % 2 === 0 ? 18 : 24}
            height="7"
            rx="3.5"
            fill="#FFF4E6"
          />
        ))}
      </svg>
    );
  }

  // Sunday rice: Warm geometric table spread, bowl of jollof, golden dodo arcs, cold glass
  return (
    <svg viewBox="0 0 320 220" fill="none" className="w-full h-full">
      {/* Overhead sunbeam table stripes */}
      <path d="M220 0 L320 0 L240 220 L120 220 Z" fill="#F2A93B" fillOpacity="0.22" />

      {/* Ceramic serving plate */}
      <circle cx="130" cy="128" r="78" fill="#FFF4E6" />
      <circle cx="130" cy="128" r="66" fill="#F2A93B" fillOpacity="0.22" />

      {/* Mound of smoky jollof rice */}
      <circle cx="118" cy="122" r="46" fill="#B83B14" />
      <circle cx="110" cy="116" r="32" fill="#D4501E" />
      {/* Rice grain highlights */}
      {[
        [102, 108],
        [124, 104],
        [136, 126],
        [98, 134],
        [118, 142],
        [108, 122],
      ].map(([x, y], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="4"
          ry="2"
          transform={`rotate(${i * 35} ${x} ${y})`}
          fill="#FFF4E6"
          fillOpacity="0.65"
        />
      ))}

      {/* Golden fried plantain (dodo) slices */}
      {[
        [164, 96, 18],
        [176, 122, -12],
        [168, 150, 24],
      ].map(([x, y, rot], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <ellipse cx="0" cy="0" rx="18" ry="11" fill="#F2A93B" />
          <ellipse cx="0" cy="0" rx="12" ry="6" fill="#FFE08C" />
        </g>
      ))}

      {/* Tall glass of sparkling zobo with ice cubes */}
      <g transform="translate(226 56)">
        <path d="M6 0 L54 0 L48 134 C47 140 42 144 36 144 L24 144 C18 144 13 140 12 134 Z" fill="#FFF4E6" fillOpacity="0.28" />
        <path d="M9 28 L51 28 L47 132 C46 138 41 141 36 141 L24 141 C19 141 14 138 13 132 Z" fill="#7A0E2E" />
        {/* Floating translucent ice cubes */}
        <rect x="16" y="34" width="16" height="16" rx="3" transform="rotate(14 16 34)" fill="#FFF4E6" fillOpacity="0.58" />
        <rect x="28" y="54" width="14" height="14" rx="3" transform="rotate(-18 28 54)" fill="#FFF4E6" fillOpacity="0.45" />
        {/* Fizz bubbles rising */}
        <circle cx="22" cy="96" r="3" fill="#FFF4E6" fillOpacity="0.7" />
        <circle cx="38" cy="112" r="2.2" fill="#F2A93B" fillOpacity="0.9" />
        <circle cx="32" cy="82" r="2.6" fill="#FFF4E6" fillOpacity="0.8" />
        <path d="M6 0 L54 0" stroke="#FFF4E6" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}
