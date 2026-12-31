import { lazy, Suspense } from 'react';
import type { OsmMapProps } from '@/src/components/map/OsmMapCanvas';
import { cn } from '@/src/utils/cn';

const OsmMapCanvas = lazy(() => import('@/src/components/map/OsmMapCanvas'));

export function LazyOsmMap(props: OsmMapProps) {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            'flex w-full items-center justify-center rounded-2xl border border-plum-800/10 bg-cream-soft text-xs font-semibold text-plum-800/65 dark:border-cream/12 dark:bg-plum-950 dark:text-cream/65',
            props.heightClassName ?? 'h-56',
            props.className
          )}
        >
          در حال بارگذاری نقشه...
        </div>
      }
    >
      <OsmMapCanvas {...props} />
    </Suspense>
  );
}
