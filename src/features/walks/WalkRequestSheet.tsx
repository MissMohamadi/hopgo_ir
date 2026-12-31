import { MapPin } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { JalaliDateInput } from '@/src/components/JalaliDateInput';
import { LazyOsmMap } from '@/src/components/map/LazyOsmMap';
import {
  DEFAULT_TEHRAN_CENTER,
  WALK_DURATIONS,
  WALK_TIME_SLOTS,
} from '@/src/features/walks/WalkConstants';
import type { Pet, WalkDurationMinutes } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { formatToman, toEnglishDigits, toPersianDigits } from '@/src/utils/format';
import { formatJalaliCompact, todayIsoDate } from '@/src/utils/jalali';

export interface WalkRequestDraft {
  petId: string;
  dateIso: string;
  dateJalali: string;
  timeSlot: string;
  durationMinutes: WalkDurationMinutes;
  neighborhood: string;
  location: { lat: number; lng: number };
  exactAddress: string;
  notes: string;
  suggestedPriceToman: number;
}

interface WalkRequestSheetProps {
  open: boolean;
  onClose: () => void;
  dogs: Pet[];
  defaultNeighborhood?: string;
  onSubmit: (draft: WalkRequestDraft) => Promise<string | null>;
}

export function WalkRequestSheet({
  open,
  onClose,
  dogs,
  defaultNeighborhood = '',
  onSubmit,
}: WalkRequestSheetProps) {
  const [petId, setPetId] = useState('');
  const [dateIso, setDateIso] = useState(todayIsoDate);
  const [timeSlot, setTimeSlot] = useState<string>(WALK_TIME_SLOTS[3]);
  const [durationMinutes, setDurationMinutes] = useState<WalkDurationMinutes>(45);
  const [neighborhood, setNeighborhood] = useState(defaultNeighborhood);
  const [location, setLocation] = useState<{ lat: number; lng: number }>(DEFAULT_TEHRAN_CENTER);
  const [exactAddress, setExactAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [priceText, setPriceText] = useState('150000');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setPetId(dogs[0]?.id ?? '');
    setDateIso(todayIsoDate());
    setTimeSlot(WALK_TIME_SLOTS[3]);
    setDurationMinutes(45);
    setNeighborhood(defaultNeighborhood);
    setLocation(DEFAULT_TEHRAN_CENTER);
    setExactAddress('');
    setNotes('');
    setPriceText('150000');
  }, [open, dogs, defaultNeighborhood]);

  const parsedPrice = Number(toEnglishDigits(priceText).replace(/[^\d]/g, '')) || 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!petId) {
      setError('لطفاً سگ مورد نظر را انتخاب کنید.');
      return;
    }
    if (!neighborhood.trim()) {
      setError('نام محله را وارد کنید تا همیارها محدوده‌ی درخواست را ببینند.');
      return;
    }
    if (!exactAddress.trim()) {
      setError('آدرس دقیق را وارد کنید. این آدرس فقط پس از تایید همیار نمایش داده می‌شود.');
      return;
    }
    if (parsedPrice < 10000) {
      setError('لطفاً مبلغ پیشنهادی معتبری به تومان وارد کنید.');
      return;
    }

    setSaving(true);
    const submitError = await onSubmit({
      petId,
      dateIso,
      dateJalali: formatJalaliCompact(dateIso),
      timeSlot,
      durationMinutes,
      neighborhood: neighborhood.trim(),
      location,
      exactAddress: exactAddress.trim(),
      notes: notes.trim(),
      suggestedPriceToman: parsedPrice,
    });
    setSaving(false);

    if (submitError) {
      setError(submitError);
      return;
    }
    onClose();
  };

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 placeholder:text-plum-800/38 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/35';

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="ثبت درخواست هاپ‌گردی"
      description="آدرس دقیق و شماره‌ی تماس شما تنها پس از تایید همیار نمایش داده می‌شوند."
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        {/* Dog picker */}
        <div className="space-y-1.5">
          <span className="block text-sm font-bold text-plum-900 dark:text-cream">انتخاب سگ</span>
          <div className="flex flex-wrap gap-2">
            {dogs.map((dog) => (
              <button
                key={dog.id}
                type="button"
                onClick={() => setPetId(dog.id)}
                className={cn(
                  'min-h-[44px] rounded-2xl border px-4 text-sm font-bold transition-colors cursor-pointer',
                  petId === dog.id
                    ? 'border-plum-800 bg-plum-800 text-cream dark:border-coral dark:bg-coral dark:text-plum-950'
                    : 'border-plum-800/15 bg-white text-plum-900 hover:bg-plum-50 dark:border-cream/15 dark:bg-plum-950 dark:text-cream'
                )}
              >
                {dog.name}
              </button>
            ))}
          </div>
        </div>

        <JalaliDateInput
          id="walk-date"
          label="تاریخ گردش (شمسی)"
          valueIso={dateIso}
          onChangeIso={setDateIso}
        />

        {/* Time slot & duration */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="walk-time" className="block text-sm font-bold text-plum-900 dark:text-cream">
              ساعت شروع
            </label>
            <select
              id="walk-time"
              value={timeSlot}
              onChange={(event) => setTimeSlot(event.target.value)}
              className={inputClass}
            >
              {WALK_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  ساعت {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="block text-sm font-bold text-plum-900 dark:text-cream">مدت گردش</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950">
              {WALK_DURATIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={cn(
                    'min-h-[40px] rounded-xl text-xs font-bold transition-colors cursor-pointer',
                    durationMinutes === mins
                      ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65 dark:hover:text-cream'
                  )}
                >
                  {toPersianDigits(mins)} دقیقه
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Neighborhood & OSM map pin picker */}
        <div className="space-y-1.5">
          <label htmlFor="walk-neighborhood" className="block text-sm font-bold text-plum-900 dark:text-cream">
            محله (قابل مشاهده برای همیارها)
          </label>
          <input
            id="walk-neighborhood"
            type="text"
            placeholder="مثلاً ونک، سعادت‌آباد، یوسف‌آباد..."
            value={neighborhood}
            onChange={(event) => setNeighborhood(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-sm font-bold text-plum-900 dark:text-cream">
            <MapPin className="h-4 w-4 text-coral" aria-hidden="true" />
            <span>انتخاب محدوده روی نقشه (روی نقشه بزنید یا پین را جابه‌جا کنید)</span>
          </p>
          {open && (
            <LazyOsmMap
              center={location}
              selectable
              onSelectLocation={setLocation}
              heightClassName="h-52"
            />
          )}
          <p dir="ltr" className="text-start text-[11px] tabular-nums text-plum-800/55 dark:text-cream/55">
            {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="walk-address" className="block text-sm font-bold text-plum-900 dark:text-cream">
            آدرس دقیق (محرمانه تا زمان تایید همیار)
          </label>
          <input
            id="walk-address"
            type="text"
            placeholder="خیابان، کوچه، پلاک و واحد"
            value={exactAddress}
            onChange={(event) => setExactAddress(event.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="walk-price" className="block text-sm font-bold text-plum-900 dark:text-cream">
            مبلغ پیشنهادی (تومان)
          </label>
          <input
            id="walk-price"
            type="text"
            inputMode="numeric"
            dir="ltr"
            value={priceText}
            onChange={(event) => setPriceText(event.target.value)}
            className={cn(inputClass, 'text-start tabular-nums')}
          />
          <p className="text-xs text-plum-800/65 dark:text-cream/65">
            معادل: <strong className="text-plum-900 dark:text-cream">{formatToman(parsedPrice)}</strong>
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="walk-notes" className="block text-sm font-bold text-plum-900 dark:text-cream">
            توضیحات برای همیار (اختیاری)
          </label>
          <textarea
            id="walk-notes"
            rows={2}
            placeholder="مثلاً ساعت تحویل قلاده، مسیر دلخواه یا نکات حساس..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 placeholder:text-plum-800/38 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/35"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={saving} className="w-full sm:w-auto">
            {saving ? 'در حال ثبت...' : 'ثبت درخواست هاپ‌گردی'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
