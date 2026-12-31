import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

export interface TestimonialItem {
  id: string;
  name: string;
  role?: string;
  rating: number;
  quote: string;
  avatar: string;
}

interface TestimonialsCarouselProps {
  title: string;
  items: TestimonialItem[];
  variant?: 'default' | 'compact-top-stars';
}

export function TestimonialsCarousel({
  title,
  items,
  variant = 'default',
}: TestimonialsCarouselProps) {
  const [offset, setOffset] = useState(0);

  const handlePrev = () => {
    setOffset((prev) => (prev - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    setOffset((prev) => (prev + 1) % items.length);
  };

  const visibleItems = items.map((_, idx) => items[(offset + idx) % items.length]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <h2 className="text-center text-[clamp(1.6rem,3vw,2.25rem)] font-extrabold text-plum-900 dark:text-cream">
        {title}
      </h2>

      <div className="relative mt-9 flex items-center gap-3">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="نظر قبلی"
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-800/70 shadow-xs transition-colors hover:border-mint hover:text-plum-900 md:inline-flex cursor-pointer dark:border-cream/15 dark:bg-plum-900 dark:text-cream/80"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="grid flex-1 gap-5 md:grid-cols-3">
          {visibleItems.slice(0, 3).map((item) => (
            <article
              key={item.id}
              className="hopgo-card-surface flex h-full flex-col justify-between rounded-3xl border border-plum-800/8 p-6 dark:border-cream/10"
            >
              {variant === 'compact-top-stars' ? (
                <>
                  <div>
                    <div className="flex items-center justify-center gap-0.5 text-coral" aria-label={`امتیاز ${toPersianDigits(item.rating)} از ۵`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={cn(
                            'h-4 w-4',
                            s <= Math.round(item.rating) ? 'fill-coral text-coral' : 'text-plum-800/20 dark:text-cream/20'
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-center text-sm leading-7 text-plum-800/80 dark:text-cream/80">
                      «{item.quote}»
                    </p>
                  </div>
                  <div className="mt-5 flex flex-col items-center gap-2 pt-3 border-t border-plum-800/6 dark:border-cream/10">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover object-top ring-2 ring-cream-soft dark:ring-plum-800"
                    />
                    <span className="text-xs font-extrabold text-plum-900 dark:text-cream">
                      {item.name}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm leading-7 text-plum-800/82 dark:text-cream/82">
                    <span className="me-1 font-serif text-xl leading-none text-mint-300 dark:text-mint/60" aria-hidden="true">
                      «
                    </span>
                    {item.quote}
                    <span className="ms-1 font-serif text-xl leading-none text-mint-300 dark:text-mint/60" aria-hidden="true">
                      »
                    </span>
                  </p>
                  <div className="mt-6 flex items-center gap-3 pt-3 border-t border-plum-800/6 dark:border-cream/10">
                    <img
                      src={item.avatar}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-2 ring-cream-soft dark:ring-plum-800"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-plum-900 dark:text-cream">
                        {item.name}
                        {item.role ? `، ${item.role}` : ''}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="text-xs font-bold tabular-nums text-plum-800/68 dark:text-cream/68">
                          {toPersianDigits(item.rating.toFixed(1))}
                        </span>
                        <span className="flex items-center gap-0.5" aria-label={`امتیاز ${toPersianDigits(item.rating)} از ۵`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={cn(
                                'h-3.5 w-3.5',
                                s <= Math.round(item.rating) ? 'fill-coral text-coral' : 'text-plum-800/20 dark:text-cream/20'
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="نظر بعدی"
          className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-800/70 shadow-xs transition-colors hover:border-mint hover:text-plum-900 md:inline-flex cursor-pointer dark:border-cream/15 dark:bg-plum-900 dark:text-cream/80"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile controls */}
      <div className="mt-5 flex items-center justify-center gap-3 md:hidden">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="نظر قبلی"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-800 cursor-pointer dark:border-cream/15 dark:bg-plum-900 dark:text-cream"
        >
          <ChevronRight className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="نظر بعدی"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-800 cursor-pointer dark:border-cream/15 dark:bg-plum-900 dark:text-cream"
        >
          <ChevronLeft className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
