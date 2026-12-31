export function SafetyShieldIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 200"
      className={className}
      role="img"
      aria-label="نماد ایمنی و حفظ حریم خصوصی در هاپگو"
      fill="none"
    >
      <circle cx="110" cy="100" r="78" fill="#2D1B69" fillOpacity="0.08" />
      <path
        d="M110 26l62 24v46c0 40-26 68-62 80-36-12-62-40-62-80V50l62-24z"
        fill="#2D1B69"
      />
      <path
        d="M110 38l50 19v39c0 33-20 56-50 67-30-11-50-34-50-67V57l50-19z"
        fill="#3D247C"
      />
      {/* Inner paw */}
      <ellipse cx="90" cy="96" rx="7" ry="9" transform="rotate(-18 90 96)" fill="#2EC4A6" />
      <ellipse cx="104" cy="82" rx="7" ry="9" transform="rotate(-6 104 82)" fill="#FFF8F0" />
      <ellipse cx="118" cy="82" rx="7" ry="9" transform="rotate(6 118 82)" fill="#FFF8F0" />
      <ellipse cx="132" cy="96" rx="7" ry="9" transform="rotate(18 132 96)" fill="#FF7A59" />
      <path
        d="M111 98c-12 0-21 9-21 19 0 7 5.5 11.5 11.5 11.5 3.6 0 6.5-1.8 9.5-1.8s5.9 1.8 9.5 1.8c6 0 11.5-4.5 11.5-11.5 0-10-9-19-21-19z"
        fill="#FFF8F0"
      />
    </svg>
  );
}
