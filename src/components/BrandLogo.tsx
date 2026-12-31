import { cn } from '@/src/utils/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-12 w-12 rounded-2xl',
} as const;

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/hopgo-logo_78c4392d.png`;

export function BrandLogo({ size = 'md', showWordmark = true, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap', className)}>
      <img
        src={LOGO_SRC}
        alt="لوگوی هاپگو"
        className={cn(
          SIZE_CLASSES[size],
          'shrink-0 object-cover shadow-xs ring-1 ring-plum-900/10 dark:ring-white/15'
        )}
      />
      {showWordmark && (
        <span className="text-[21px] font-extrabold tracking-tight text-plum-900 dark:text-cream">
          هاپگو
        </span>
      )}
    </span>
  );
}
