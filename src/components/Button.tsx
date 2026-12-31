import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/src/utils/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'plum' | 'mint';
type ButtonSize = 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-coral-600 text-white hover:bg-coral-700 active:scale-[0.98] shadow-[0_10px_24px_-10px_rgba(255,122,26,0.6)] dark:bg-coral dark:text-plum-950 dark:hover:bg-coral-300',
  plum:
    'bg-plum-900 text-white hover:bg-plum-800 active:scale-[0.98] shadow-[0_10px_24px_-12px_rgba(10,59,46,0.5)] dark:bg-cream dark:text-plum-950 dark:hover:bg-cream-soft',
  mint:
    'bg-mint-600 text-white hover:bg-mint-700 active:scale-[0.98] shadow-[0_10px_24px_-12px_rgba(91,116,86,0.55)] dark:bg-mint dark:text-plum-950 dark:hover:bg-mint-300',
  secondary:
    'bg-white text-plum-900 border border-plum-800/18 hover:bg-plum-50 active:scale-[0.98] dark:bg-plum-900/70 dark:text-cream dark:border-cream/20 dark:hover:bg-plum-800/85',
  ghost:
    'bg-transparent text-plum-900 hover:bg-plum-50 active:scale-[0.98] dark:text-cream dark:hover:bg-cream/10',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-5 py-2.5 text-[15px] rounded-full',
  lg: 'min-h-[52px] px-7 py-3.5 text-base rounded-full',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap shrink-0 transition-[transform,background-color,box-shadow,color] duration-150 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
