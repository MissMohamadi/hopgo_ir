import type { WalkDurationMinutes, WalkStatus } from '@/src/types';

export const DEFAULT_TEHRAN_CENTER = {
  lat: 35.7219,
  lng: 51.3347,
} as const;

export const WALK_DURATIONS: readonly WalkDurationMinutes[] = [30, 45, 60];

export const WALK_TIME_SLOTS = [
  '۰۷:۰۰',
  '۰۸:۰۰',
  '۰۹:۰۰',
  '۱۰:۰۰',
  '۱۱:۰۰',
  '۱۶:۰۰',
  '۱۷:۰۰',
  '۱۸:۰۰',
  '۱۹:۰۰',
  '۲۰:۰۰',
  '۲۱:۰۰',
] as const;

export const PERSIAN_WEEKDAYS = [
  { id: 0, label: 'شنبه' },
  { id: 1, label: 'یکشنبه' },
  { id: 2, label: 'دوشنبه' },
  { id: 3, label: 'سه‌شنبه' },
  { id: 4, label: 'چهارشنبه' },
  { id: 5, label: 'پنجشنبه' },
  { id: 6, label: 'جمعه' },
] as const;

export const WALK_STATUS_META: Record<
  WalkStatus,
  { label: string; textClass: string }
> = {
  pending: {
    label: 'در انتظار همیار',
    textClass: 'text-plum-700 dark:text-plum-200',
  },
  offered: {
    label: 'دارای پیشنهاد',
    textClass: 'text-coral-700 dark:text-coral',
  },
  confirmed: {
    label: 'تایید شده',
    textClass: 'text-mint-700 dark:text-mint',
  },
  in_progress: {
    label: 'در حال گردش',
    textClass: 'text-coral-600 dark:text-coral-300',
  },
  completed: {
    label: 'تمام شده',
    textClass: 'text-mint-700 dark:text-mint',
  },
  cancelled: {
    label: 'لغو شده',
    textClass: 'text-plum-800/55 dark:text-cream/55',
  },
};

export function isActiveWalkStatus(status: WalkStatus): boolean {
  return status === 'pending' || status === 'offered' || status === 'confirmed' || status === 'in_progress';
}
