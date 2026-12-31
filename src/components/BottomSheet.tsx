import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  description,
  children,
  className,
}: BottomSheetProps) {
  const prefersReduced = useReducedMotionSafe();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hopgo-sheet-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-plum-950/55 backdrop-blur-xs"
          />

          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 48 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative z-10 w-full max-h-[88dvh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-safe shadow-2xl sm:max-w-lg sm:rounded-3xl sm:p-6 dark:bg-plum-900 dark:border dark:border-cream/10',
              className
            )}
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-plum-800/15 sm:hidden dark:bg-cream/20" />

            <div className="flex items-start justify-between gap-4 pb-4 border-b border-plum-800/10 dark:border-cream/10">
              <div className="min-w-0">
                <h2
                  id="hopgo-sheet-title"
                  className="text-lg font-extrabold text-plum-900 dark:text-cream"
                >
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm text-plum-800/70 dark:text-cream/70">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="بستن"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-plum-800/75 hover:bg-plum-800/8 dark:text-cream/80 dark:hover:bg-cream/10 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
