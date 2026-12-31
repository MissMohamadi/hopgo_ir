export function DogWalkIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 220"
      className={className}
      role="img"
      aria-label="تصویرسازی هاپ‌گردی در پارک محله"
      fill="none"
    >
      <rect x="8" y="10" width="304" height="200" rx="28" fill="#2EC4A6" fillOpacity="0.12" />
      {/* Route curve */}
      <path
        d="M36 168c48-28 96 14 146-20 44-30 72-18 102-46"
        stroke="#FF7A59"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="10 10"
      />
      {/* Trees */}
      <g>
        <rect x="52" y="96" width="8" height="46" rx="4" fill="#2D1B69" fillOpacity="0.35" />
        <circle cx="56" cy="84" r="26" fill="#2EC4A6" fillOpacity="0.55" />
      </g>
      <g>
        <rect x="252" y="72" width="8" height="42" rx="4" fill="#2D1B69" fillOpacity="0.35" />
        <circle cx="256" cy="64" r="22" fill="#2EC4A6" fillOpacity="0.45" />
      </g>
      {/* Leash arc */}
      <path d="M126 112c16 28 38 30 56 14" stroke="#2D1B69" strokeWidth="3.5" strokeLinecap="round" />
      {/* Happy walking dog */}
      <g>
        <ellipse cx="196" cy="170" rx="46" ry="8" fill="#2D1B69" fillOpacity="0.18" />
        {/* Tail */}
        <path d="M226 126c16-14 24-30 14-36-8-4-14 8-22 24z" fill="#FF7A59" />
        {/* Legs */}
        <rect x="166" y="136" width="14" height="32" rx="7" transform="rotate(-14 166 136)" fill="#E25A39" />
        <rect x="184" y="140" width="14" height="30" rx="7" transform="rotate(14 184 140)" fill="#FFF8F0" />
        <rect x="208" y="136" width="14" height="32" rx="7" transform="rotate(-18 208 136)" fill="#E25A39" />
        <rect x="220" y="138" width="14" height="30" rx="7" transform="rotate(18 220 138)" fill="#FF9D85" />
        {/* Body */}
        <rect x="160" y="108" width="76" height="42" rx="21" fill="#FF7A59" />
        {/* Chest */}
        <ellipse cx="176" cy="128" rx="14" ry="16" fill="#FFF8F0" />
        {/* Collar */}
        <rect x="166" y="102" width="32" height="10" rx="5" fill="#2EC4A6" />
        {/* Head */}
        <rect x="142" y="66" width="52" height="46" rx="22" fill="#FF9D85" />
        <path d="M180 76c12 2 18 18 14 32-4 10-16 8-18-4-2-10-4-20 4-28z" fill="#2D1B69" />
        <ellipse cx="152" cy="96" rx="14" ry="10" fill="#FFF8F0" />
        <circle cx="164" cy="84" r="3.5" fill="#2D1B69" />
        <circle cx="144" cy="92" r="4.5" fill="#2D1B69" />
      </g>
      {/* Map pins */}
      <circle cx="36" cy="168" r="8" fill="#2EC4A6" stroke="#FFF8F0" strokeWidth="3" />
      <circle cx="284" cy="102" r="9" fill="#2D1B69" stroke="#FFF8F0" strokeWidth="3" />
      <circle cx="284" cy="102" r="3" fill="#FF7A59" />
    </svg>
  );
}
