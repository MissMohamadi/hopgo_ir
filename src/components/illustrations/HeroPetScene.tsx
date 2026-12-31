import { motion } from 'motion/react';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';

export function HeroPetScene({ className }: { className?: string }) {
  const prefersReduced = useReducedMotionSafe();

  return (
    <svg
      viewBox="0 0 560 460"
      className={className}
      role="img"
      aria-label="تصویرسازی اختصاصی سگ و گربه شاد در پارک با مسیر پیاده‌روی"
      fill="none"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2D1B69" stopOpacity="0.06" />
          <stop offset="55%" stopColor="#FF7A59" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#2EC4A6" stopOpacity="0.18" />
        </linearGradient>
        <linearGradient id="hero-hill-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2EC4A6" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#2EC4A6" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="hero-hill-front" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2D1B69" />
          <stop offset="100%" stopColor="#3D247C" />
        </linearGradient>
        <linearGradient id="dog-coat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9D85" />
          <stop offset="100%" stopColor="#FF7A59" />
        </linearGradient>
        <linearGradient id="cat-coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF8F0" />
          <stop offset="100%" stopColor="#F0E3D3" />
        </linearGradient>
      </defs>

      {/* Organic backdrop canvas */}
      <rect x="24" y="20" width="512" height="420" rx="44" fill="url(#hero-sky)" />

      {/* Warm sun disc */}
      <motion.circle
        cx="438"
        cy="106"
        r="46"
        fill="#FF7A59"
        fillOpacity="0.22"
        animate={prefersReduced ? undefined : { scale: [1, 1.07, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '438px 106px' }}
      />
      <circle cx="438" cy="106" r="28" fill="#FF7A59" />

      {/* Soft cloud */}
      <motion.g
        animate={prefersReduced ? undefined : { x: [0, 12, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M96 118c0-11 9-20 20-20 3 0 6 .7 9 2 4-11 14-18 26-18 16 0 29 13 29 29v1c8 2 14 9 14 17 0 10-8 18-18 18H114c-10 0-18-8-18-18v-11z"
          fill="#FFFFFF"
          fillOpacity="0.82"
        />
      </motion.g>

      {/* Park hills */}
      <path
        d="M24 310c78-68 176-66 266-22 92 45 162 24 246-32v140c0 24.3-19.7 44-44 44H68c-24.3 0-44-19.7-44-44v-86z"
        fill="url(#hero-hill-back)"
      />
      <path
        d="M24 352c112-34 218-24 312 12 72 28 134 22 200-14v46c0 24.3-19.7 44-44 44H68c-24.3 0-44-19.7-44-44v-44z"
        fill="url(#hero-hill-front)"
      />

      {/* Winding walking trail */}
      <path
        d="M78 408c54-36 122-46 196-32 76 14 148 8 206-28"
        stroke="#2EC4A6"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="12 12"
        opacity="0.8"
      />

      {/* Stylized botanical leaves on the left */}
      <g>
        <path
          d="M76 334c-24-38-20-84 8-114 26 26 28 76-8 114z"
          fill="#2EC4A6"
          fillOpacity="0.72"
        />
        <path
          d="M76 334c-40-16-64-48-60-84 36 8 60 40 60 84z"
          fill="#1D9A81"
          fillOpacity="0.78"
        />
        <path d="M76 334L84 238" stroke="#FFF8F0" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* Stylized botanical leaf on the right */}
      <g>
        <path
          d="M482 326c24-32 24-74 2-104-26 24-28 66-2 104z"
          fill="#2EC4A6"
          fillOpacity="0.65"
        />
        <path
          d="M482 326c34-12 52-38 50-68-30 6-48 32-50 68z"
          fill="#1D9A81"
          fillOpacity="0.72"
        />
      </g>

      {/* DOG (center-right) */}
      <motion.g
        animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Wagging tail */}
        <motion.path
          d="M358 312c32-12 46-42 36-68-6-16-24-12-22 6 2 14-8 34-26 42z"
          fill="#FF7A59"
          animate={prefersReduced ? undefined : { rotate: [-6, 10, -6] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '352px 308px' }}
        />

        {/* Ground shadow */}
        <ellipse cx="298" cy="368" rx="76" ry="12" fill="#120B29" fillOpacity="0.32" />

        {/* Back leg */}
        <rect x="316" y="294" width="34" height="72" rx="17" fill="#E25A39" />
        {/* Main torso */}
        <path
          d="M236 250c0-34 26-56 62-56 38 0 68 30 68 70v76c0 16-12 28-28 28h-68c-22 0-34-14-34-34v-84z"
          fill="url(#dog-coat)"
        />
        {/* Cream chest fur */}
        <path
          d="M242 238c0-18 14-32 32-32s32 14 32 32c0 30-14 58-32 72-18-14-32-42-32-72z"
          fill="#FFF8F0"
        />
        {/* Front legs */}
        <rect x="242" y="296" width="26" height="74" rx="13" fill="#FF9D85" />
        <rect x="276" y="300" width="26" height="70" rx="13" fill="#FFF8F0" />
        {/* Paws */}
        <ellipse cx="255" cy="368" rx="17" ry="9" fill="#FFF8F0" />
        <ellipse cx="289" cy="368" rx="17" ry="9" fill="#FFF8F0" />

        {/* Mint collar & tag */}
        <rect x="234" y="198" width="90" height="16" rx="8" fill="#2EC4A6" />
        <circle cx="268" cy="220" r="10" fill="#FFF8F0" stroke="#2D1B69" strokeWidth="3" />
        <circle cx="268" cy="220" r="3" fill="#FF7A59" />

        {/* Dog head */}
        <rect x="220" y="102" width="108" height="106" rx="46" fill="url(#dog-coat)" />
        {/* Floppy left ear */}
        <path
          d="M226 128c-24 2-40 30-34 62 4 20 26 24 38 6 10-16 14-48-4-68z"
          fill="#2D1B69"
        />
        {/* Floppy right ear */}
        <path
          d="M320 128c24 2 40 30 34 62-4 20-26 24-38 6-10-16-14-48 4-68z"
          fill="#2D1B69"
        />
        {/* Muzzle */}
        <ellipse cx="272" cy="176" rx="34" ry="26" fill="#FFF8F0" />
        {/* Eyes */}
        <circle cx="252" cy="146" r="7" fill="#2D1B69" />
        <circle cx="254.5" cy="143.5" r="2.3" fill="#FFFFFF" />
        <circle cx="294" cy="146" r="7" fill="#2D1B69" />
        <circle cx="296.5" cy="143.5" r="2.3" fill="#FFFFFF" />
        {/* Nose */}
        <ellipse cx="272" cy="166" rx="11" ry="8" fill="#2D1B69" />
        <ellipse cx="269" cy="163.5" rx="3.5" ry="2" fill="#FFFFFF" fillOpacity="0.6" />
        {/* Happy mouth + tongue */}
        <path
          d="M258 179c6 8 22 8 28 0"
          stroke="#2D1B69"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M266 184c0 9 12 9 12 0v-2h-12v2z"
          fill="#FF7A59"
        />
        {/* Cheeks */}
        <ellipse cx="242" cy="164" rx="7" ry="4" fill="#FF7A59" fillOpacity="0.35" />
        <ellipse cx="304" cy="164" rx="7" ry="4" fill="#FF7A59" fillOpacity="0.35" />
      </motion.g>

      {/* CAT (center-left) */}
      <motion.g
        animate={prefersReduced ? undefined : { y: [0, -3, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      >
        {/* Shadow */}
        <ellipse cx="168" cy="366" rx="54" ry="10" fill="#120B29" fillOpacity="0.28" />

        {/* Curled tail */}
        <path
          d="M126 346c-28 0-40-26-26-50 10-16 28-14 28 0 0 12-10 18-4 28 4 6 12 6 18 6"
          stroke="#2D1B69"
          strokeWidth="16"
          strokeLinecap="round"
        />

        {/* Cat body */}
        <path
          d="M126 276c0-26 20-44 44-44s44 18 44 44v64c0 16-12 28-28 28h-32c-16 0-28-12-28-28v-64z"
          fill="url(#cat-coat)"
        />
        {/* Subtle plum patch on cat back */}
        <path d="M132 286c16-4 34 8 36 28 2 18-10 34-28 40-10-10-14-44-8-68z" fill="#2D1B69" fillOpacity="0.14" />

        {/* Coral collar */}
        <rect x="134" y="238" width="72" height="12" rx="6" fill="#FF7A59" />
        <circle cx="170" cy="253" r="6.5" fill="#2EC4A6" stroke="#2D1B69" strokeWidth="2.5" />

        {/* Cat ears */}
        <path d="M134 202l-4-34 28 18z" fill="#2D1B69" />
        <path d="M138 197l-2-18 15 10z" fill="#FF9D85" />
        <path d="M206 202l4-34-28 18z" fill="#2D1B69" />
        <path d="M202 197l2-18-15 10z" fill="#FF9D85" />

        {/* Cat head */}
        <ellipse cx="170" cy="212" rx="44" ry="36" fill="url(#cat-coat)" />
        {/* Eyes */}
        <ellipse cx="154" cy="208" rx="5.5" ry="6.5" fill="#2D1B69" />
        <circle cx="156" cy="205.5" r="2" fill="#FFFFFF" />
        <ellipse cx="186" cy="208" rx="5.5" ry="6.5" fill="#2D1B69" />
        <circle cx="188" cy="205.5" r="2" fill="#FFFFFF" />
        {/* Nose */}
        <path d="M165 218h10l-5 6z" fill="#FF7A59" />
        {/* Mouth */}
        <path d="M161 226c3 4 7 4 9 0 2 4 6 4 9 0" stroke="#2D1B69" strokeWidth="2.5" strokeLinecap="round" />
        {/* Whiskers */}
        <g stroke="#2D1B69" strokeWidth="2" strokeLinecap="round" opacity="0.55">
          <path d="M136 218l-18-3" />
          <path d="M136 224l-18 3" />
          <path d="M204 218l18-3" />
          <path d="M204 224l18 3" />
        </g>
        {/* Front paws */}
        <ellipse cx="154" cy="364" rx="13" ry="8" fill="#FFF8F0" />
        <ellipse cx="186" cy="364" rx="13" ry="8" fill="#FFF8F0" />
      </motion.g>

      {/* Floating decorative paw prints */}
      <motion.g
        fill="#2D1B69"
        fillOpacity="0.16"
        animate={prefersReduced ? undefined : { y: [0, -8, 0], opacity: [0.16, 0.28, 0.16] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="122" cy="148" r="6" />
        <circle cx="112" cy="136" r="3" />
        <circle cx="121" cy="132" r="3" />
        <circle cx="131" cy="136" r="3" />
      </motion.g>

      <motion.g
        fill="#FF7A59"
        fillOpacity="0.45"
        animate={prefersReduced ? undefined : { y: [0, -6, 0], scale: [1, 1.08, 1] }}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
        style={{ transformOrigin: '382px 158px' }}
      >
        <path d="M382 170c-9-7-15-12-15-19 0-5 3.6-8.4 8-8.4 2.8 0 5.6 1.4 7 3.8 1.4-2.4 4.2-3.8 7-3.8 4.4 0 8 3.4 8 8.4 0 7-6 12-15 19z" />
      </motion.g>

      {/* Route pins */}
      <g>
        <circle cx="112" cy="396" r="7" fill="#FFF8F0" stroke="#2EC4A6" strokeWidth="4" />
        <circle cx="446" cy="364" r="8" fill="#FF7A59" stroke="#FFF8F0" strokeWidth="3.5" />
      </g>
    </svg>
  );
}
