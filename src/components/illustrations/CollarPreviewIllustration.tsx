import { motion } from 'motion/react';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';

export function CollarPreviewIllustration({ className }: { className?: string }) {
  const prefersReduced = useReducedMotionSafe();

  return (
    <svg
      viewBox="0 0 280 220"
      className={className}
      role="img"
      aria-label="طرح مفهومی قلاده‌ی هوشمند هاپگو"
      fill="none"
    >
      <circle cx="140" cy="110" r="88" fill="#2EC4A6" fillOpacity="0.14" />
      <motion.circle
        cx="140"
        cy="110"
        r="68"
        stroke="#2EC4A6"
        strokeWidth="2"
        strokeDasharray="6 8"
        opacity="0.6"
        animate={prefersReduced ? undefined : { rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        style={{ transformOrigin: '140px 110px' }}
      />
      {/* Collar band */}
      <ellipse
        cx="140"
        cy="104"
        rx="64"
        ry="40"
        stroke="#FFF8F0"
        strokeWidth="16"
      />
      <ellipse
        cx="140"
        cy="104"
        rx="64"
        ry="40"
        stroke="#FF7A59"
        strokeWidth="16"
        strokeDasharray="120 260"
        strokeDashoffset="40"
        strokeLinecap="round"
      />
      {/* Minimal emblem tag */}
      <rect x="120" y="132" width="40" height="44" rx="14" fill="#2EC4A6" />
      <circle cx="140" cy="154" r="10" fill="#2D1B69" />
      <circle cx="140" cy="154" r="4" fill="#FFF8F0" />
    </svg>
  );
}
