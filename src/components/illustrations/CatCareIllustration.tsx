export function CatCareIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 200"
      className={className}
      role="img"
      aria-label="تصویرسازی مراقبت از گربه و سلامت پت"
      fill="none"
    >
      <rect x="10" y="10" width="240" height="180" rx="28" fill="#2D1B69" fillOpacity="0.08" />
      <circle cx="192" cy="60" r="24" fill="#FF7A59" fillOpacity="0.22" />
      {/* Heart motif */}
      <path
        d="M192 70c-8-6-13-11-13-17 0-4.2 3.1-7.2 7-7.2 2.4 0 4.8 1.2 6 3.2 1.2-2 3.6-3.2 6-3.2 3.9 0 7 3 7 7.2 0 6-5 11-13 17z"
        fill="#FF7A59"
      />
      {/* Cushion */}
      <ellipse cx="122" cy="148" rx="76" ry="20" fill="#2EC4A6" fillOpacity="0.35" />
      {/* Curled cat body */}
      <ellipse cx="122" cy="128" rx="58" ry="30" fill="#2D1B69" />
      <path
        d="M168 134c18 0 24 16 10 24-14 8-48 8-76 2"
        stroke="#2D1B69"
        strokeWidth="14"
        strokeLinecap="round"
      />
      {/* Cat head */}
      <ellipse cx="96" cy="108" rx="30" ry="24" fill="#FFF8F0" />
      <path d="M74 96l-4-22 18 12z" fill="#2D1B69" />
      <path d="M118 96l4-22-18 12z" fill="#2D1B69" />
      <path d="M84 106c2 4 8 4 10 0" stroke="#2D1B69" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M100 106c2 4 8 4 10 0" stroke="#2D1B69" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M93 114h6l-3 4z" fill="#FF7A59" />
      {/* Collar */}
      <rect x="78" y="128" width="38" height="8" rx="4" fill="#FF7A59" />
      <circle cx="97" cy="136" r="4.5" fill="#2EC4A6" />
    </svg>
  );
}
