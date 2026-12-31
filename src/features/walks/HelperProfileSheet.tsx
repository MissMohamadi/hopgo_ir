import { useEffect, useState, type FormEvent } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { PERSIAN_WEEKDAYS } from '@/src/features/walks/WalkConstants';
import type { HelperProfile } from '@/src/types';
import { cn } from '@/src/utils/cn';

interface HelperProfileSheetProps {
  open: boolean;
  onClose: () => void;
  userId: string;
  existing: HelperProfile | null;
  onSave: (profile: Omit<HelperProfile, 'updatedAt'>) => Promise<string | null>;
}

export function HelperProfileSheet({
  open,
  onClose,
  userId,
  existing,
  onSave,
}: HelperProfileSheetProps) {
  const [bio, setBio] = useState('');
  const [areasText, setAreasText] = useState('');
  const [largeDogs, setLargeDogs] = useState(false);
  const [availableDays, setAvailableDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (existing) {
      setBio(existing.bio);
      setAreasText(existing.serviceAreas.join('، '));
      setLargeDogs(existing.hasExperienceWithLargeDogs);
      setAvailableDays(existing.availableDays);
      setIsActive(existing.isActive);
    } else {
      setBio('');
      setAreasText('');
      setLargeDogs(false);
      setAvailableDays([0, 1, 2, 3, 4]);
      setIsActive(true);
    }
  }, [open, existing]);

  const toggleDay = (dayId: number) => {
    setAvailableDays((prev) =>
      prev.includes(dayId) ? prev.filter((id) => id !== dayId) : [...prev, dayId]
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const areas = areasText
      .split(/[،,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (!bio.trim()) {
      setError('لطفاً توضیح کوتاهی درباره‌ی تجربه‌ی خود با حیوانات بنویسید.');
      return;
    }
    if (areas.length === 0) {
      setError('حداقل یک محله برای فعالیت وارد کنید.');
      return;
    }

    setSaving(true);
    const err = await onSave({
      userId,
      bio: bio.trim(),
      serviceAreas: areas,
      hasExperienceWithLargeDogs: largeDogs,
      availableDays,
      isActive,
      completedWalksCount: existing?.completedWalksCount ?? 0,
      averageRating: existing?.averageRating ?? null,
    });
    setSaving(false);

    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="پروفایل همیار هاپگو"
      description="اطلاعات زیر هنگام ارسال پیشنهاد به صاحب پت نمایش داده می‌شوند."
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="helper-bio" className="block text-sm font-bold text-plum-900 dark:text-cream">
            معرفی و تجربه با حیوانات
          </label>
          <textarea
            id="helper-bio"
            rows={3}
            placeholder="مثلاً تجربه‌ی نگهداری و پیاده‌روی با سگ‌های کوچک و متوسط..."
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="helper-areas" className="block text-sm font-bold text-plum-900 dark:text-cream">
            محله‌های تحت پوشش (با ویرگول جدا کنید)
          </label>
          <input
            id="helper-areas"
            type="text"
            placeholder="مثلاً ونک، گیشا، امیرآباد"
            value={areasText}
            onChange={(event) => setAreasText(event.target.value)}
            className="min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
          />
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-bold text-plum-900 dark:text-cream">روزهای در دسترس</span>
          <div className="flex flex-wrap gap-2">
            {PERSIAN_WEEKDAYS.map((day) => {
              const selected = availableDays.includes(day.id);
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleDay(day.id)}
                  className={cn(
                    'min-h-[40px] rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer',
                    selected
                      ? 'border-mint bg-mint text-plum-950'
                      : 'border-plum-800/15 bg-white text-plum-800/75 dark:border-cream/15 dark:bg-plum-950 dark:text-cream/75'
                  )}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl bg-cream-soft px-4 py-2.5 text-sm font-bold text-plum-900 dark:bg-plum-950 dark:text-cream">
          <span>تجربه‌ی کار با سگ‌های نژاد بزرگ</span>
          <input
            type="checkbox"
            checked={largeDogs}
            onChange={(event) => setLargeDogs(event.target.checked)}
            className="h-5 w-5 accent-mint"
          />
        </label>

        <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-2xl bg-cream-soft px-4 py-2.5 text-sm font-bold text-plum-900 dark:bg-plum-950 dark:text-cream">
          <span>آماده‌ی پذیرش درخواست جدید</span>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            className="h-5 w-5 accent-mint"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
            {saving ? 'در حال ذخیره...' : 'ذخیره‌ی پروفایل همیار'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
