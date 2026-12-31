import { CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/src/utils/cn';

interface EmptyStateProps {
  illustration?: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
  highlights?: readonly string[];
  layout?: 'centered' | 'split';
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  illustration,
  imageSrc,
  imageAlt = '',
  highlights,
  layout = 'centered',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  if (layout === 'split' && imageSrc) {
    return (
      <div
        className={cn(
          'hopgo-card-surface overflow-hidden rounded-[32px] border border-plum-800/8 p-5 sm:p-7 dark:border-cream/10',
          className
        )}
      >
        <div className="grid items-center gap-6 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-[24px] bg-[#f4f6f2] shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:bg-plum-950 dark:ring-cream/12">
              <img
                src={imageSrc}
                alt={imageAlt}
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="space-y-4 text-start md:col-span-7">
            <div className="space-y-2">
              <h3 className="text-xl font-extrabold leading-[1.35] text-plum-900 sm:text-2xl dark:text-cream">
                {title}
              </h3>
              <p className="max-w-lg text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                {description}
              </p>
            </div>

            {highlights && highlights.length > 0 && (
              <ul className="space-y-2 pt-1">
                {highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2.5 text-sm font-semibold text-plum-900/88 dark:text-cream/88"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {action && <div className="pt-2">{action}</div>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'hopgo-card-surface flex flex-col items-center justify-center rounded-[28px] border border-plum-800/8 px-6 py-9 text-center dark:border-cream/10',
        className
      )}
    >
      {imageSrc ? (
        <div className="mb-5 w-full max-w-[260px] overflow-hidden rounded-[22px] bg-[#f4f6f2] shadow-[var(--shadow-soft)] ring-1 ring-plum-800/8 dark:bg-plum-950 dark:ring-cream/12">
          <img
            src={imageSrc}
            alt={imageAlt}
            referrerPolicy="no-referrer"
            className="aspect-[16/10] w-full object-cover object-top"
          />
        </div>
      ) : (
        illustration && <div className="mb-5 max-w-[168px]">{illustration}</div>
      )}
      <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-7 text-plum-800/72 dark:text-cream/72">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
