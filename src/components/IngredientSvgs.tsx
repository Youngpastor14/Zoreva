export function HibiscusSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Warm cream subtle paper halo */}
      <circle cx="130" cy="130" r="102" fill="#7A0E2E" fillOpacity="0.06" />
      <circle
        cx="130"
        cy="130"
        r="102"
        stroke="#7A0E2E"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* Five sculpted hibiscus calyx petals */}
      <g transform="translate(130 138)">
        {[0, 72, 144, 216, 288].map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M0 0 C-30 -20 -52 -66 -22 -90 C-10 -100 10 -100 22 -90 C52 -66 30 -20 0 0Z"
              fill={idx % 2 === 0 ? '#7A0E2E' : '#9E1436'}
            />
            {/* Outer crimson rim fold */}
            <path
              d="M-22 -90 C-10 -100 10 -100 22 -90 C32 -80 34 -64 26 -50 C14 -68 -14 -68 -26 -50 C-34 -64 -32 -80 -22 -90Z"
              fill="#D7193F"
              fillOpacity="0.82"
            />
            {/* Delicate botanical vein work */}
            <path
              d="M0 -8 C-6 -32 -10 -58 -16 -82 M0 -8 C0 -36 0 -64 0 -90 M0 -8 C6 -32 10 -58 16 -82"
              stroke="#FFF4E6"
              strokeOpacity="0.48"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Deep nectar eye */}
        <circle cx="0" cy="0" r="18" fill="#1A0A0F" />
        <circle cx="0" cy="0" r="11" fill="#D7193F" fillOpacity="0.45" />

        {/* Graceful arcing stamen */}
        <path
          d="M0 0 C8 -26 24 -52 44 -72"
          stroke="#FFF4E6"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M0 0 C8 -26 24 -52 44 -72"
          stroke="#7A0E2E"
          strokeWidth="1"
          strokeLinecap="round"
        />

        {/* Golden anthers */}
        {[
          [34, -56, 3.8],
          [42, -62, 3.2],
          [28, -64, 3.5],
          [39, -70, 3.6],
          [48, -72, 4.2],
          [45, -78, 3.0],
          [51, -67, 2.8],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#F2A93B" />
        ))}
      </g>

      {/* Two drifting dried petal notes */}
      <path
        d="M36 68 C46 56 64 58 66 70 C54 78 42 78 36 68Z"
        fill="#D7193F"
        fillOpacity="0.82"
      />
      <path
        d="M196 196 C210 186 226 192 222 206 C210 212 198 208 196 196Z"
        fill="#7A0E2E"
      />
    </svg>
  );
}

export function GingerSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="130" cy="130" r="102" fill="#F2A93B" fillOpacity="0.14" />
      <circle
        cx="130"
        cy="130"
        r="102"
        stroke="#7A0E2E"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* Organic hand-drawn branching ginger rhizome */}
      <g transform="translate(22 36)">
        {/* Shadow beneath root */}
        <ellipse cx="106" cy="176" rx="76" ry="12" fill="#1A0A0F" fillOpacity="0.1" />

        {/* Main body */}
        <path
          d="M34 128 C20 118 22 92 42 84 C58 78 72 86 80 76 C84 56 96 34 114 34 C132 34 136 58 130 74 C146 66 164 46 184 52 C202 58 202 82 184 96 C198 102 204 122 188 138 C172 154 148 148 134 140 C124 156 104 166 86 158 C68 152 60 138 46 136 C40 134 36 130 34 128Z"
          fill="#E59A2D"
        />

        {/* Sunlit upper ridge highlight */}
        <path
          d="M42 88 C58 82 74 90 84 78 C88 60 100 40 114 40 C126 40 129 58 124 72 C142 66 160 52 178 58 C164 68 146 82 126 92 C104 102 74 104 42 88Z"
          fill="#F7C259"
        />

        {/* Deep earthy under-shading */}
        <path
          d="M42 128 C60 132 76 146 92 150 C110 156 126 146 138 132 C154 140 174 140 186 126 C188 136 176 148 156 148 C144 148 138 144 134 140 C122 156 104 166 86 158 C68 152 54 140 42 128Z"
          fill="#B66A14"
          fillOpacity="0.65"
        />

        {/* Botanical segment rings */}
        <path
          d="M66 86 C64 104 68 122 76 138 M96 74 C98 96 102 122 100 144 M126 78 C126 98 124 118 118 134 M154 74 C156 90 152 108 144 124 M176 88 C176 102 172 114 164 126"
          stroke="#7A0E2E"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Fresh cut slice showing pale creamy interior */}
        <ellipse cx="44" cy="108" rx="16" ry="22" transform="rotate(-18 44 108)" fill="#FFF4E6" />
        <ellipse cx="44" cy="108" rx="12" ry="17" transform="rotate(-18 44 108)" fill="#F9DB8E" />
        <ellipse
          cx="44"
          cy="108"
          rx="16"
          ry="22"
          transform="rotate(-18 44 108)"
          stroke="#A85E12"
          strokeWidth="2"
        />

        {/* Floating cut coin slice */}
        <g transform="translate(162 158) rotate(14)">
          <ellipse cx="0" cy="0" rx="22" ry="16" fill="#B66A14" />
          <ellipse cx="0" cy="-3" rx="22" ry="16" fill="#FBE1A0" stroke="#A85E12" strokeWidth="1.5" />
          <ellipse cx="0" cy="-3" rx="14" ry="9" stroke="#D98E1D" strokeWidth="1" strokeDasharray="3 3" />
        </g>
      </g>
    </svg>
  );
}

export function PineappleSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="130" cy="130" r="102" fill="#D98E1D" fillOpacity="0.1" />
      <circle
        cx="130"
        cy="130"
        r="102"
        stroke="#204533"
        strokeOpacity="0.18"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      <g transform="translate(130 144)">
        {/* Shadow */}
        <ellipse cx="0" cy="84" rx="44" ry="9" fill="#1A0A0F" fillOpacity="0.12" />

        {/* Crown leaves behind */}
        <path
          d="M-6 -46 C-26 -72 -44 -86 -52 -94 C-26 -90 -8 -74 0 -54 C8 -74 26 -90 52 -94 C44 -86 26 -72 6 -46Z"
          fill="#1B3C2B"
        />
        <path
          d="M-4 -48 C-14 -82 -26 -104 -32 -118 C-12 -102 -2 -82 0 -58 C2 -82 12 -102 32 -118 C26 -104 14 -82 4 -48Z"
          fill="#2D6046"
        />
        <path
          d="M0 -50 C-6 -84 -4 -106 0 -126 C4 -106 6 -84 0 -50Z"
          fill="#3E7C5C"
        />
        <path
          d="M-2 -44 C-22 -64 -48 -68 -60 -66 C-42 -54 -22 -42 -4 -36Z"
          fill="#2D6046"
        />
        <path
          d="M2 -44 C22 -64 48 -68 60 -66 C42 -54 22 -42 4 -36Z"
          fill="#2D6046"
        />

        {/* Golden pineapple body */}
        <path
          d="M0 -52 C38 -52 54 -18 52 20 C50 56 30 80 0 80 C-30 80 -50 56 -52 20 C-54 -18 -38 -52 0 -52Z"
          fill="#F2A93B"
        />

        {/* Warm shading side */}
        <path
          d="M4 -52 C38 -50 54 -16 52 20 C50 56 30 80 0 80 C16 62 24 38 22 6 C20 -20 12 -40 4 -52Z"
          fill="#D47E19"
          fillOpacity="0.62"
        />

        {/* Crisp sunlit side highlight */}
        <path
          d="M-12 -44 C-32 -36 -42 -12 -40 18 C-38 40 -30 56 -18 66 C-28 46 -30 16 -24 -12 C-20 -26 -16 -36 -12 -44Z"
          fill="#FFE08C"
          fillOpacity="0.58"
        />

        {/* Diamond cross-hatch texture */}
        <g stroke="#7A0E2E" strokeOpacity="0.52" strokeWidth="1.4" strokeLinecap="round">
          <path d="M-36 -28 L34 46" />
          <path d="M-48 -6 L18 66" />
          <path d="M-44 26 L-4 76" />
          <path d="M-16 -44 L48 24" />
          <path d="M12 -48 L48 -10" />
          <path d="M36 -28 L-34 46" />
          <path d="M48 -6 L-18 66" />
          <path d="M44 26 L4 76" />
          <path d="M16 -44 L-48 24" />
          <path d="M-12 -48 L-48 -10" />
        </g>

        {/* Eye dots inside diamonds */}
        {[
          [-14, -18],
          [14, -18],
          [0, 2],
          [-26, 6],
          [26, 6],
          [-14, 26],
          [14, 26],
          [0, 46],
          [-24, 48],
          [24, 48],
          [0, -34],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.2" fill="#7A0E2E" fillOpacity="0.62" />
        ))}
      </g>
    </svg>
  );
}

export function ClovesSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="130" cy="130" r="102" fill="#7A0E2E" fillOpacity="0.06" />
      <circle
        cx="130"
        cy="130"
        r="102"
        stroke="#7A0E2E"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeDasharray="4 6"
      />

      {/* Five scattered whole clove buds (kanafuru) with sculpted star sepals */}
      {[
        { x: 108, y: 124, rot: -26, s: 1.08 },
        { x: 158, y: 112, rot: 22, s: 0.96 },
        { x: 132, y: 170, rot: -68, s: 0.92 },
        { x: 78, y: 172, rot: 36, s: 0.72 },
        { x: 178, y: 178, rot: 14, s: 0.68 },
      ].map((c, idx) => (
        <g
          key={idx}
          transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${c.s})`}
        >
          {/* Tapered woody stem */}
          <path
            d="M-6 0 L-4 54 C-3 59 3 59 4 54 L6 0 Z"
            fill="#4B161C"
          />
          <path d="M-2 2 L-1 50" stroke="#7A2A34" strokeWidth="1.5" strokeLinecap="round" />

          {/* Four pointed calyx sepals */}
          <path d="M-6 2 L-16 -12 L-5 -6 Z" fill="#350E14" />
          <path d="M6 2 L16 -12 L5 -6 Z" fill="#350E14" />
          <path d="M-3 0 L-7 -18 L2 -8 Z" fill="#5D1B24" />
          <path d="M3 0 L7 -18 L-2 -8 Z" fill="#5D1B24" />

          {/* Round aromatic bud head */}
          <circle cx="0" cy="-12" r="8.5" fill="#7A0E2E" />
          <circle cx="-2.5" cy="-14.5" r="3" fill="#D7193F" fillOpacity="0.65" />
          <circle cx="-2.5" cy="-14.5" r="1.3" fill="#F2A93B" fillOpacity="0.85" />
        </g>
      ))}

      {/* Subtle radiating spice aroma arcs */}
      <path
        d="M84 68 C108 50 152 50 176 68"
        stroke="#F2A93B"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
      <path
        d="M102 52 C118 40 142 40 158 52"
        stroke="#D7193F"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

export function IngredientSvg({
  id,
  className = '',
}: {
  id: 'hibiscus' | 'ginger' | 'pineapple' | 'cloves';
  className?: string;
}) {
  switch (id) {
    case 'hibiscus':
      return <HibiscusSvg className={className} />;
    case 'ginger':
      return <GingerSvg className={className} />;
    case 'pineapple':
      return <PineappleSvg className={className} />;
    case 'cloves':
      return <ClovesSvg className={className} />;
  }
}
