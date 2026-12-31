import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { HOME_FAQS, type FaqItem } from '@/src/content/faqs';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';

export type { FaqItem };
export const DEFAULT_FAQ_ITEMS = HOME_FAQS;

interface FaqAccordionProps {
  items?: FaqItem[];
  columns?: 1 | 2;
}

export function FaqAccordion({ items = DEFAULT_FAQ_ITEMS, columns = 1 }: FaqAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const prefersReduced = useReducedMotionSafe();

  if (columns === 2) {
    return (
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-2xl border border-plum-800/10 bg-white px-5 shadow-[var(--shadow-soft)] dark:border-cream/12 dark:bg-plum-900/75"
            >
              <button
                type="button"
                id={`faq-btn-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-[60px] w-full items-center justify-between gap-4 py-3.5 text-start text-[15px] font-bold text-plum-900 transition-colors hover:text-coral-700 dark:text-cream dark:hover:text-coral cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 shrink-0 text-mint-700 transition-transform duration-200 dark:text-mint-200',
                    isOpen && 'rotate-180 text-coral-600 dark:text-coral'
                  )}
                  aria-hidden="true"
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-panel-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-btn-${item.id}`}
                    initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                    transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="pb-4 text-sm leading-7 text-plum-800/74 dark:text-cream/74">
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="divide-y divide-plum-800/10 rounded-3xl border border-plum-800/10 bg-white px-5 shadow-[var(--shadow-soft)] sm:px-7 dark:divide-cream/10 dark:border-cream/12 dark:bg-plum-900/75">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              id={`faq-btn-${item.id}`}
              aria-expanded={isOpen}
              aria-controls={`faq-panel-${item.id}`}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-start text-[15px] font-bold text-plum-900 transition-colors hover:text-coral-700 sm:text-base dark:text-cream dark:hover:text-coral cursor-pointer"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 shrink-0 text-mint-700 transition-transform duration-200 dark:text-mint-200',
                  isOpen && 'rotate-180 text-coral-600 dark:text-coral'
                )}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-btn-${item.id}`}
                  initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                  transition={{ duration: prefersReduced ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <p className="pb-5 text-sm leading-8 text-plum-800/75 dark:text-cream/75">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
