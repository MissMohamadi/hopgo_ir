import { Camera, Plus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { JalaliDateInput } from '@/src/components/JalaliDateInput';
import type { Pet, Species, VaccinationRecord } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toEnglishDigits, toPersianDigits } from '@/src/utils/format';
import { compressPetImage } from '@/src/utils/image';
import { formatJalaliCompact, todayIsoDate } from '@/src/utils/jalali';

export interface PetFormValues {
  name: string;
  species: Species;
  breed: string;
  ageMonths: number;
  weightKg: number;
  photoDataUrl?: string;
  behaviorNotes: string;
  vaccinations: VaccinationRecord[];
}

interface PetFormSheetProps {
  open: boolean;
  onClose: () => void;
  editingPet: Pet | null;
  onSubmit: (values: PetFormValues) => Promise<string | null>;
}

export function PetFormSheet({ open, onClose, editingPet, onSubmit }: PetFormSheetProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [species, setSpecies] = useState<Species>('dog');
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [ageMonthsText, setAgeMonthsText] = useState('12');
  const [weightKgText, setWeightKgText] = useState('5');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoSizeKb, setPhotoSizeKb] = useState<number | null>(null);
  const [behaviorNotes, setBehaviorNotes] = useState('');
  const [vaccinations, setVaccinations] = useState<VaccinationRecord[]>([]);

  const [vaccineTitle, setVaccineTitle] = useState('');
  const [vaccineDateIso, setVaccineDateIso] = useState(todayIsoDate);
  const [vaccineNextDueIso, setVaccineNextDueIso] = useState('');

  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setVaccineTitle('');
    setVaccineDateIso(todayIsoDate());
    setVaccineNextDueIso('');
    setPhotoSizeKb(null);

    if (editingPet) {
      setSpecies(editingPet.species);
      setName(editingPet.name);
      setBreed(editingPet.breed);
      setAgeMonthsText(String(editingPet.ageMonths));
      setWeightKgText(String(editingPet.weightKg));
      setPhotoDataUrl(editingPet.photoDataUrl);
      setBehaviorNotes(editingPet.behaviorNotes);
      setVaccinations(editingPet.vaccinations);
    } else {
      setSpecies('dog');
      setName('');
      setBreed('');
      setAgeMonthsText('12');
      setWeightKgText('5');
      setPhotoDataUrl(undefined);
      setBehaviorNotes('');
      setVaccinations([]);
    }
  }, [open, editingPet]);

  const handlePhotoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setCompressing(true);
    setError(null);
    try {
      const result = await compressPetImage(file);
      setPhotoDataUrl(result.dataUrl);
      setPhotoSizeKb(Math.max(1, Math.round(result.sizeBytes / 1024)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشرده‌سازی عکس ناموفق بود.');
    } finally {
      setCompressing(false);
    }
  };

  const handleAddVaccine = () => {
    const trimmed = vaccineTitle.trim();
    if (!trimmed) {
      setError('نام واکسن را وارد کنید.');
      return;
    }
    setError(null);
    const record: VaccinationRecord = {
      id: `vac_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      title: trimmed,
      administeredDate: vaccineDateIso,
      nextDueDate: vaccineNextDueIso || undefined,
    };
    setVaccinations((prev) => [record, ...prev]);
    setVaccineTitle('');
    setVaccineNextDueIso('');
  };

  const handleRemoveVaccine = (id: string) => {
    setVaccinations((prev) => prev.filter((item) => item.id !== id));
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('لطفاً نام حیوان خانگی را وارد کنید.');
      return;
    }

    const parsedAge = Number(toEnglishDigits(ageMonthsText).replace(/[^\d.]/g, ''));
    const parsedWeight = Number(
      toEnglishDigits(weightKgText).replace(/٫/g, '.').replace(/,/g, '.')
    );

    if (Number.isNaN(parsedAge) || parsedAge < 0) {
      setError('سن حیوان را به‌صورت عدد معتبر (به ماه) وارد کنید.');
      return;
    }
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setError('وزن حیوان را به‌صورت عدد معتبر (کیلوگرم) وارد کنید.');
      return;
    }

    setSaving(true);
    const submitError = await onSubmit({
      name: trimmedName,
      species,
      breed: breed.trim(),
      ageMonths: Math.round(parsedAge),
      weightKg: Number(parsedWeight.toFixed(1)),
      photoDataUrl,
      behaviorNotes: behaviorNotes.trim(),
      vaccinations,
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
      title={editingPet ? `ویرایش ${editingPet.name}` : 'افزودن حیوان خانگی'}
      description="عکس انتخاب‌شده قبل از ذخیره به‌صورت خودکار فشرده می‌شود تا حافظه‌ی مرورگر سبک بماند."
    >
      <form onSubmit={(event) => void handleFormSubmit(event)} className="space-y-4">
        {/* Species segmented toggle */}
        <div className="space-y-1.5">
          <span className="block text-sm font-bold text-plum-900 dark:text-cream">گونه</span>
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950">
            {([
              { id: 'dog', label: 'سگ' },
              { id: 'cat', label: 'گربه' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSpecies(opt.id)}
                className={cn(
                  'min-h-[44px] rounded-xl text-sm font-bold transition-colors cursor-pointer',
                  species === opt.id
                    ? 'bg-plum-800 text-cream shadow-xs dark:bg-coral dark:text-plum-950'
                    : 'text-plum-800/70 hover:text-plum-900 dark:text-cream/70 dark:hover:text-cream'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Photo upload */}
        <div className="flex items-center gap-4">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt="پیش‌نمایش عکس حیوان"
              className="h-20 w-20 shrink-0 rounded-2xl object-cover border border-plum-800/12 dark:border-cream/15"
            />
          ) : (
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-cream-soft text-plum-800/45 dark:bg-plum-950 dark:text-cream/45">
              <Camera className="h-7 w-7" aria-hidden="true" />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(event) => void handlePhotoChange(event)}
              className="sr-only"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                disabled={compressing}
                onClick={() => fileInputRef.current?.click()}
              >
                {compressing ? 'در حال فشرده‌سازی...' : photoDataUrl ? 'تغییر عکس' : 'انتخاب عکس'}
              </Button>
              {photoDataUrl && (
                <Button variant="ghost" onClick={() => setPhotoDataUrl(undefined)}>
                  حذف عکس
                </Button>
              )}
            </div>
            {photoSizeKb !== null && (
              <p className="text-xs text-mint-700 dark:text-mint">
                حجم بعد از فشرده‌سازی: حدود {toPersianDigits(photoSizeKb)} کیلوبایت
              </p>
            )}
          </div>
        </div>

        {/* Basic fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="pet-name" className="block text-sm font-bold text-plum-900 dark:text-cream">
              نام حیوان
            </label>
            <input
              id="pet-name"
              type="text"
              required
              placeholder="مثلاً پپو یا میلو"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pet-breed" className="block text-sm font-bold text-plum-900 dark:text-cream">
              نژاد
            </label>
            <input
              id="pet-breed"
              type="text"
              placeholder={species === 'dog' ? 'مثلاً پودل یا مخلوط' : 'مثلاً دی‌اس‌اچ یا پرشین'}
              value={breed}
              onChange={(event) => setBreed(event.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="pet-age" className="block text-sm font-bold text-plum-900 dark:text-cream">
              سن (ماه)
            </label>
            <input
              id="pet-age"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={ageMonthsText}
              onChange={(event) => setAgeMonthsText(event.target.value)}
              className={cn(inputClass, 'text-start tabular-nums')}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pet-weight" className="block text-sm font-bold text-plum-900 dark:text-cream">
              وزن (کیلوگرم)
            </label>
            <input
              id="pet-weight"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={weightKgText}
              onChange={(event) => setWeightKgText(event.target.value)}
              className={cn(inputClass, 'text-start tabular-nums')}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="pet-notes" className="block text-sm font-bold text-plum-900 dark:text-cream">
            نکات رفتاری و ایمنی
          </label>
          <textarea
            id="pet-notes"
            rows={3}
            placeholder="مثلاً واکنش به سگ‌های دیگر، ترس از صدای بلند، حساسیت غذایی..."
            value={behaviorNotes}
            onChange={(event) => setBehaviorNotes(event.target.value)}
            className="w-full rounded-2xl border border-plum-800/15 bg-white p-3.5 text-base text-plum-950 placeholder:text-plum-800/38 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/35"
          />
        </div>

        {/* Vaccinations builder */}
        <div className="rounded-2xl border border-plum-800/10 bg-cream-soft/65 p-4 space-y-3 dark:border-cream/10 dark:bg-plum-950/60">
          <h3 className="text-sm font-extrabold text-plum-900 dark:text-cream">سوابق واکسیناسیون</h3>

          <div className="space-y-3">
            <input
              type="text"
              aria-label="نام واکسن"
              placeholder="نام واکسن (مثلاً هاری یا چندگانه)"
              value={vaccineTitle}
              onChange={(event) => setVaccineTitle(event.target.value)}
              className={inputClass}
            />
            <JalaliDateInput
              id="vaccine-date"
              label="تاریخ تزریق (شمسی)"
              valueIso={vaccineDateIso}
              onChangeIso={setVaccineDateIso}
            />
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                {vaccineNextDueIso ? (
                  <JalaliDateInput
                    id="vaccine-next"
                    label="نوبت بعدی (اختیاری)"
                    valueIso={vaccineNextDueIso}
                    onChangeIso={setVaccineNextDueIso}
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setVaccineNextDueIso(todayIsoDate())}
                    className="min-h-[44px] text-xs font-bold text-plum-800 underline underline-offset-4 dark:text-mint cursor-pointer"
                  >
                    + ثبت تاریخ نوبت بعدی
                  </button>
                )}
              </div>
              <Button variant="mint" onClick={handleAddVaccine} className="w-full sm:w-auto">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>افزودن واکسن</span>
              </Button>
            </div>
          </div>

          {vaccinations.length > 0 && (
            <ul className="divide-y divide-plum-800/10 pt-2 dark:divide-cream/10">
              {vaccinations.map((vac) => (
                <li key={vac.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <div className="min-w-0">
                    <p className="font-bold text-plum-900 dark:text-cream">{vac.title}</p>
                    <p className="text-xs text-plum-800/65 dark:text-cream/65">
                      تزریق: {formatJalaliCompact(vac.administeredDate)}
                      {vac.nextDueDate ? ` · بعدی: ${formatJalaliCompact(vac.nextDueDate)}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveVaccine(vac.id)}
                    aria-label={`حذف واکسن ${vac.title}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-coral-700 hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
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
          <Button type="submit" variant="primary" disabled={saving || compressing} className="w-full sm:w-auto">
            {saving ? 'در حال ذخیره...' : editingPet ? 'ذخیره‌ی تغییرات' : 'ثبت حیوان خانگی'}
          </Button>
        </div>
      </form>
    </BottomSheet>
  );
}
