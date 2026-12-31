import {
  Bell,
  Check,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { HealthLineChart, type ChartDatum } from '@/src/components/charts/HealthLineChart';
import { EmptyState } from '@/src/components/EmptyState';
import { JalaliDateInput } from '@/src/components/JalaliDateInput';
import { PageLoader } from '@/src/components/PageLoader';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { healthService, petService } from '@/src/services';
import type { CareReminder, CareReminderKind, HealthEntry, Pet, PetMood } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toEnglishDigits, toPersianDigits } from '@/src/utils/format';
import { formatJalaliCompact, JALALI_MONTH_NAMES, isoToJalali, todayIsoDate } from '@/src/utils/jalali';

type HealthTab = 'logs' | 'reminders' | 'meal';
type ChartRange = 'daily' | 'weekly' | 'monthly';

const MOOD_LABELS: Record<PetMood, string> = {
  calm: 'آرام',
  playful: 'پرانرژی',
  tired: 'خسته',
  anxious: 'مضطرب',
};

const REMINDER_KIND_LABELS: Record<CareReminderKind, string> = {
  vet: 'دامپزشک',
  appointment: 'نوبت معاینه',
  medication: 'دارو',
  vaccine: 'واکسن',
};

function groupSeries(
  entries: HealthEntry[],
  field: 'weightKg' | 'sleepHours',
  range: ChartRange
): ChartDatum[] {
  const valid = entries
    .filter((item) => typeof item[field] === 'number' && !Number.isNaN(item[field]))
    .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));

  if (range === 'daily') {
    return valid.slice(-14).map((item) => ({
      key: item.id,
      label: formatJalaliCompact(item.recordedAt).split(' ').slice(0, 2).join(' '),
      value: Number(item[field]),
    }));
  }

  const buckets = new Map<string, { label: string; sum: number; count: number }>();
  valid.forEach((item) => {
    const d = new Date(item.recordedAt);
    const j = isoToJalali(item.recordedAt);
    let key: string;
    let label: string;

    if (range === 'weekly') {
      const weekNum = Math.ceil(j.jd / 7);
      key = `${j.jy}-${String(j.jm).padStart(2, '0')}-w${weekNum}`;
      label = `هفته ${toPersianDigits(weekNum)} ${JALALI_MONTH_NAMES[j.jm - 1] ?? ''}`;
    } else {
      key = `${d.getFullYear()}-${String(j.jm).padStart(2, '0')}`;
      label = `${JALALI_MONTH_NAMES[j.jm - 1] ?? ''}`;
    }

    const prev = buckets.get(key) ?? { label, sum: 0, count: 0 };
    buckets.set(key, {
      label: prev.label,
      sum: prev.sum + Number(item[field]),
      count: prev.count + 1,
    });
  });

  return Array.from(buckets.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-8)
    .map(([key, b]) => ({
      key,
      label: b.label,
      value: Number((b.sum / b.count).toFixed(1)),
    }));
}

export default function HealthPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [entries, setEntries] = useState<HealthEntry[]>([]);
  const [reminders, setReminders] = useState<CareReminder[]>([]);
  const [tab, setTab] = useState<HealthTab>('logs');
  const [range, setRange] = useState<ChartRange>('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Health entry sheet
  const [entrySheetOpen, setEntrySheetOpen] = useState(false);
  const [entryDateIso, setEntryDateIso] = useState(todayIsoDate);
  const [entryWeight, setEntryWeight] = useState('');
  const [entrySleep, setEntrySleep] = useState('');
  const [entryMood, setEntryMood] = useState<PetMood>('calm');
  const [entryNotes, setEntryNotes] = useState('');
  const [entryError, setEntryError] = useState<string | null>(null);

  // Reminder sheet
  const [remSheetOpen, setRemSheetOpen] = useState(false);
  const [remKind, setRemKind] = useState<CareReminderKind>('vet');
  const [remTitle, setRemTitle] = useState('');
  const [remDoctor, setRemDoctor] = useState('');
  const [remDateIso, setRemDateIso] = useState(todayIsoDate);
  const [remTime, setRemTime] = useState('');
  const [remNotes, setRemNotes] = useState('');
  const [remError, setRemError] = useState<string | null>(null);

  // Meal calculator state
  const [mealWeightText, setMealWeightText] = useState('5');
  const [mealSpecies, setMealSpecies] = useState<'dog' | 'cat'>('dog');
  const [mealActivity, setMealActivity] = useState<'low' | 'normal' | 'high'>('normal');
  const [mealNeutered, setMealNeutered] = useState(true);
  const [mealsPerDay, setMealsPerDay] = useState<2 | 3>(2);
  const [kcalPer100gText, setKcalPer100gText] = useState('350');

  const loadPets = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    const res = await petService.listByOwner(user.id);
    if (!res.ok) {
      setError(res.message);
      setLoading(false);
      return;
    }
    setPets(res.data);
    setSelectedPetId((prev) => {
      if (prev && res.data.some((p) => p.id === prev)) return prev;
      return res.data[0]?.id ?? '';
    });
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void loadPets();
  }, [loadPets]);

  const loadPetHealth = useCallback(async (petId: string) => {
    if (!petId) {
      setEntries([]);
      setReminders([]);
      return;
    }
    const [entRes, remRes] = await Promise.all([
      healthService.listEntries(petId),
      healthService.listReminders(petId),
    ]);
    if (entRes.ok) setEntries(entRes.data);
    if (remRes.ok) setReminders(remRes.data);
  }, []);

  useEffect(() => {
    void loadPetHealth(selectedPetId);
    const pet = pets.find((p) => p.id === selectedPetId);
    if (pet) {
      setMealWeightText(String(pet.weightKg));
      setMealSpecies(pet.species);
    }
  }, [selectedPetId, pets, loadPetHealth]);

  const weightChartData = useMemo(
    () => groupSeries(entries, 'weightKg', range),
    [entries, range]
  );
  const sleepChartData = useMemo(
    () => groupSeries(entries, 'sleepHours', range),
    [entries, range]
  );

  const handleSaveEntry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEntryError(null);
    const w = entryWeight.trim()
      ? Number(toEnglishDigits(entryWeight).replace(/٫/g, '.'))
      : undefined;
    const s = entrySleep.trim()
      ? Number(toEnglishDigits(entrySleep).replace(/٫/g, '.'))
      : undefined;

    if (w !== undefined && (Number.isNaN(w) || w <= 0)) {
      setEntryError('وزن را به‌صورت عدد معتبر وارد کنید.');
      return;
    }
    if (s !== undefined && (Number.isNaN(s) || s < 0 || s > 24)) {
      setEntryError('ساعت خواب باید عددی بین ۰ تا ۲۴ باشد.');
      return;
    }

    const res = await healthService.addEntry({
      petId: selectedPetId,
      recordedAt: entryDateIso,
      weightKg: w,
      sleepHours: s,
      mood: entryMood,
      notes: entryNotes.trim() || undefined,
    });
    if (!res.ok) {
      setEntryError(res.message);
      return;
    }
    setEntrySheetOpen(false);
    setEntryWeight('');
    setEntrySleep('');
    setEntryNotes('');
    await loadPetHealth(selectedPetId);
  };

  const handleDeleteEntry = async (id: string) => {
    const res = await healthService.removeEntry(id);
    if (res.ok) {
      setEntries((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSaveReminder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRemError(null);
    if (!remTitle.trim()) {
      setRemError('عنوان یادآور را وارد کنید.');
      return;
    }
    const res = await healthService.addReminder({
      petId: selectedPetId,
      kind: remKind,
      title: remTitle.trim(),
      clinicOrDoctor: remDoctor.trim() || undefined,
      dueDateIso: remDateIso,
      dueTime: remTime.trim() || undefined,
      notes: remNotes.trim() || undefined,
      isCompleted: false,
    });
    if (!res.ok) {
      setRemError(res.message);
      return;
    }
    setRemSheetOpen(false);
    setRemTitle('');
    setRemDoctor('');
    setRemTime('');
    setRemNotes('');
    await loadPetHealth(selectedPetId);
  };

  const handleToggleReminder = async (rem: CareReminder) => {
    const res = await healthService.toggleReminder(rem.id, !rem.isCompleted);
    if (res.ok) {
      setReminders((prev) => prev.map((item) => (item.id === rem.id ? res.data : item)));
    }
  };

  const handleDeleteReminder = async (id: string) => {
    const res = await healthService.removeReminder(id);
    if (res.ok) {
      setReminders((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Approximate RER/MER calculation
  const mealCalc = useMemo(() => {
    const w = Number(toEnglishDigits(mealWeightText).replace(/٫/g, '.'));
    const kcal100 = Number(toEnglishDigits(kcalPer100gText).replace(/[^\d.]/g, '')) || 350;
    if (Number.isNaN(w) || w <= 0) return null;

    const rer = 70 * Math.pow(w, 0.75);
    let factor = mealSpecies === 'dog' ? (mealNeutered ? 1.6 : 1.8) : mealNeutered ? 1.2 : 1.4;
    if (mealActivity === 'low') factor *= 0.85;
    if (mealActivity === 'high') factor *= 1.25;

    const dailyKcal = Math.round(rer * factor);
    const dailyGrams = Math.round((dailyKcal / kcal100) * 100);
    const perMealGrams = Math.round(dailyGrams / mealsPerDay);
    return { dailyKcal, dailyGrams, perMealGrams };
  }, [mealWeightText, mealSpecies, mealActivity, mealNeutered, mealsPerDay, kcalPer100gText]);

  if (loading) {
    return <PageLoader />;
  }

  if (pets.length === 0) {
    return (
      <EmptyState
        layout="split"
        imageSrc={MEDIA.womanHomeDog}
        imageAlt="صاحب پت در کنار سگ خانگی"
        title="برای ثبت سلامت، ابتدا حیوان خود را اضافه کنید"
        description="پس از ثبت سگ یا گربه می‌توانید وزن، خواب، حال، نوبت دامپزشک، دارو و محاسبه‌ی تقریبی وعده‌ی غذایی را مدیریت کنید."
        highlights={[
          'نمودار روزانه، هفتگی و ماهانه‌ی وزن و خواب',
          'مدیریت یادآورهای دامپزشک، دارو و واکسن',
          'محاسبه‌گر تقریبی کالری و حجم وعده‌ی غذایی',
        ]}
        action={
          <Button variant="primary" size="lg" onClick={() => navigate('/app/pets?new=1')}>
            <Plus className="h-4.5 w-4.5" aria-hidden="true" />
            <span>ثبت اولین حیوان</span>
          </Button>
        }
      />
    );
  }

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/12 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Airy Hero Header */}
      <section className="hopgo-mesh-light overflow-hidden rounded-[32px] border border-plum-800/8 p-5 sm:p-8 shadow-[var(--shadow-soft)] dark:border-cream/10">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="space-y-3 md:col-span-8">
            <h1 className="text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold leading-[1.26] text-plum-900 dark:text-cream">
              سلامت و مراقبت
            </h1>
            <p className="max-w-xl text-sm leading-7 text-plum-800/72 dark:text-cream/72">
              ثبت وزن، خواب و حال روزانه، یادآورهای دامپزشک و برآورد تقریبی وعده‌ی غذایی
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              {tab === 'logs' && (
                <Button variant="primary" onClick={() => setEntrySheetOpen(true)} className="w-full sm:w-auto">
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>ثبت وضعیت امروز</span>
                </Button>
              )}
              {tab === 'reminders' && (
                <Button variant="primary" onClick={() => setRemSheetOpen(true)} className="w-full sm:w-auto">
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                  <span>افزودن یادآور</span>
                </Button>
              )}
            </div>
          </div>

          <div className="hidden md:block md:col-span-4">
            <div className="overflow-hidden rounded-[24px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
              <img
                src={MEDIA.corgiPortrait}
                alt="پرتره‌ی سگ شاد و سالم"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Pet selector + Sub-navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {pets.map((pet) => (
            <button
              key={pet.id}
              type="button"
              onClick={() => setSelectedPetId(pet.id)}
              className={cn(
                'min-h-[42px] rounded-full border px-4 text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer',
                selectedPetId === pet.id
                  ? 'border-plum-900 bg-plum-900 text-white shadow-xs dark:border-coral dark:bg-coral dark:text-plum-950'
                  : 'border-plum-800/10 bg-white text-plum-800 hover:bg-[#f4f6f2] dark:border-cream/15 dark:bg-plum-900 dark:text-cream dark:hover:bg-plum-800'
              )}
            >
              {pet.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 sm:w-auto dark:border-cream/10 dark:bg-plum-900/80">
          {([
            { id: 'logs', label: 'ثبت و نمودار' },
            { id: 'reminders', label: 'یادآورها' },
            { id: 'meal', label: 'محاسبه‌گر غذا' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'min-h-[42px] rounded-full px-3 sm:px-4 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer',
                tab === item.id
                  ? 'bg-white text-plum-900 shadow-[var(--shadow-soft)] dark:bg-plum-800 dark:text-cream'
                  : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
          {error}
        </p>
      )}

      {/* TAB 1: LOGS & CHARTS */}
      {tab === 'logs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">بازه‌ی نمودار</h2>
            <div className="grid grid-cols-3 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-900/80">
              {([
                { id: 'daily', label: 'روزانه' },
                { id: 'weekly', label: 'هفتگی' },
                { id: 'monthly', label: 'ماهانه' },
              ] as const).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={cn(
                    'min-h-[40px] rounded-full px-4 text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer',
                    range === r.id
                      ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <HealthLineChart
              title="روند وزن"
              unit="کیلوگرم"
              data={weightChartData}
              strokeColor="#738D6E"
              fillColor="#738D6E"
            />
            <HealthLineChart
              title="مدت خواب"
              unit="ساعت"
              data={sleepChartData}
              strokeColor="#FF7A1A"
              fillColor="#FF7A1A"
            />
          </div>

          {entries.length === 0 ? (
            <EmptyState
              imageSrc={MEDIA.corgiPortrait}
              imageAlt="سگ شاد و سالم"
              title="هنوز سابقه‌ی سلامتی ثبت نشده است"
              description="با ثبت روزانه‌ی وزن، ساعت خواب و حال پت، نمودارهای روزانه، هفتگی و ماهانه اینجا ساخته می‌شوند."
              action={
                <Button variant="primary" onClick={() => setEntrySheetOpen(true)}>
                  ثبت اولین مورد
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {entries.map((item) => (
                <div
                  key={item.id}
                  className="hopgo-card-surface flex items-start justify-between gap-3 rounded-[24px] border border-plum-800/8 p-4 sm:p-5 dark:border-cream/10"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-plum-900 dark:text-cream">
                      {formatJalaliCompact(item.recordedAt)}
                      {item.mood ? ` · حال: ${MOOD_LABELS[item.mood]}` : ''}
                    </p>
                    <p className="mt-1 text-xs font-medium tabular-nums text-plum-800/72 dark:text-cream/72">
                      {item.weightKg !== undefined
                        ? `وزن: ${toPersianDigits(String(item.weightKg).replace('.', '٫'))} کیلوگرم`
                        : 'وزن ثبت نشده'}
                      {' · '}
                      {item.sleepHours !== undefined
                        ? `خواب: ${toPersianDigits(String(item.sleepHours).replace('.', '٫'))} ساعت`
                        : 'خواب ثبت نشده'}
                    </p>
                    {item.notes && (
                      <p className="mt-2 rounded-2xl bg-[#f4f6f2] px-3 py-2 text-xs leading-6 text-plum-800/80 dark:bg-plum-950/70 dark:text-cream/80">
                        {item.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteEntry(item.id)}
                    aria-label="حذف ثبت سلامت"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-coral-700 transition-colors hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REMINDERS */}
      {tab === 'reminders' && (
        <div className="space-y-4">
          {reminders.length === 0 ? (
            <EmptyState
              illustration={
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                  <Bell className="h-8 w-8" aria-hidden="true" />
                </span>
              }
              title="یادآوری برای این حیوان ثبت نشده است"
              description="نوبت دامپزشک، زمان دارو یا تاریخ واکسن بعدی را ثبت کنید تا در صفحه‌ی خانه هم یادآوری شود."
              action={
                <Button variant="primary" onClick={() => setRemSheetOpen(true)}>
                  افزودن اولین یادآور
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="hopgo-card-surface flex items-start gap-3.5 rounded-[24px] border border-plum-800/8 p-4 sm:p-5 dark:border-cream/10"
                >
                  <button
                    type="button"
                    onClick={() => void handleToggleReminder(rem)}
                    aria-label={`تغییر وضعیت یادآور ${rem.title}`}
                    className={cn(
                      'mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition-colors cursor-pointer',
                      rem.isCompleted
                        ? 'border-mint-600 bg-mint-600 text-white dark:border-mint dark:bg-mint dark:text-plum-950'
                        : 'border-plum-800/18 hover:border-mint-600 hover:bg-mint-50 dark:border-cream/25 dark:hover:bg-mint/15'
                    )}
                  >
                    {rem.isCompleted && <Check className="h-5 w-5" aria-hidden="true" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'text-base font-extrabold',
                        rem.isCompleted
                          ? 'line-through text-plum-800/48 dark:text-cream/48'
                          : 'text-plum-900 dark:text-cream'
                      )}
                    >
                      {rem.title}
                    </p>
                    <p className="mt-1 text-xs font-medium tabular-nums text-plum-800/68 dark:text-cream/68">
                      {REMINDER_KIND_LABELS[rem.kind]} · {formatJalaliCompact(rem.dueDateIso)}
                      {rem.dueTime ? ` · ساعت ${toPersianDigits(rem.dueTime)}` : ''}
                      {rem.clinicOrDoctor ? ` · ${rem.clinicOrDoctor}` : ''}
                    </p>
                    {rem.notes && (
                      <p className="mt-2 rounded-2xl bg-[#f4f6f2] px-3 py-2 text-xs leading-6 text-plum-800/78 dark:bg-plum-950/70 dark:text-cream/78">
                        {rem.notes}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteReminder(rem.id)}
                    aria-label={`حذف یادآور ${rem.title}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-coral-700 transition-colors hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MEAL CALCULATOR — matching DogOwnerPage calculator style */}
      {tab === 'meal' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 lg:col-span-7 dark:border-cream/10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                <Utensils className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                  محاسبه‌گر تقریبی وعده‌ی غذایی
                </h2>
                <p className="text-xs text-plum-800/62 dark:text-cream/62">
                  بر اساس وزن، میزان تحرک و کالری غذای خشک یا تر
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label htmlFor="meal-weight" className="block text-sm font-bold text-plum-900 dark:text-cream">
                  وزن (کیلوگرم)
                </label>
                <input
                  id="meal-weight"
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={mealWeightText}
                  onChange={(event) => setMealWeightText(event.target.value)}
                  className={cn(inputClass, 'text-start tabular-nums')}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="meal-kcal" className="block text-sm font-bold text-plum-900 dark:text-cream">
                  کالری هر ۱۰۰ گرم غذا
                </label>
                <input
                  id="meal-kcal"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={kcalPer100gText}
                  onChange={(event) => setKcalPer100gText(event.target.value)}
                  className={cn(inputClass, 'text-start tabular-nums')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-bold text-plum-900 dark:text-cream">میزان تحرک</span>
              <div className="grid grid-cols-3 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-950">
                {([
                  { id: 'low', label: 'کم' },
                  { id: 'normal', label: 'معمولی' },
                  { id: 'high', label: 'پرتحرک' },
                ] as const).map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setMealActivity(a.id)}
                    className={cn(
                      'min-h-[42px] rounded-full text-xs font-extrabold transition-all cursor-pointer',
                      mealActivity === a.id
                        ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                        : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                    )}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <label className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-full bg-[#f4f6f2] px-5 text-sm font-bold text-plum-900 dark:bg-plum-950 dark:text-cream">
                <span>عقیم‌شده</span>
                <input
                  type="checkbox"
                  checked={mealNeutered}
                  onChange={(event) => setMealNeutered(event.target.checked)}
                  className="h-5 w-5 accent-mint-600"
                />
              </label>

              <div className="grid grid-cols-2 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-950">
                {([2, 3] as const).map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setMealsPerDay(count)}
                    className={cn(
                      'min-h-[42px] rounded-full text-xs font-extrabold transition-all cursor-pointer',
                      mealsPerDay === count
                        ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                        : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                    )}
                  >
                    {toPersianDigits(count)} وعده
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 lg:col-span-5 dark:border-cream/10">
            <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
              برآورد روزانه ({mealSpecies === 'dog' ? 'سگ' : 'گربه'})
            </h3>

            {mealCalc ? (
              <div className="space-y-3.5">
                <div className="rounded-[24px] bg-mint-50 p-5 dark:bg-mint/15">
                  <p className="text-xs font-bold text-mint-700 dark:text-mint-200">انرژی تقریبی روزانه</p>
                  <p className="mt-1.5 text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                    {toPersianDigits(mealCalc.dailyKcal)} <span className="text-sm font-bold">کیلوکالری</span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-[22px] bg-[#f4f6f2] p-4 dark:bg-plum-950">
                    <p className="text-xs font-bold text-plum-800/62 dark:text-cream/62">مجموع روزانه</p>
                    <p className="mt-1 text-xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                      {toPersianDigits(mealCalc.dailyGrams)} گرم
                    </p>
                  </div>
                  <div className="rounded-[22px] bg-coral-50 p-4 dark:bg-coral/15">
                    <p className="text-xs font-bold text-coral-700 dark:text-coral">هر وعده</p>
                    <p className="mt-1 text-xl font-extrabold tabular-nums text-coral-700 dark:text-coral">
                      {toPersianDigits(mealCalc.perMealGrams)} گرم
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-plum-800/65 dark:text-cream/65">
                وزن معتبر وارد کنید تا برآورد نمایش داده شود.
              </p>
            )}

            <div className="rounded-2xl bg-[#f4f6f2] p-4 text-xs leading-7 text-plum-800/82 dark:bg-plum-950/75 dark:text-cream/82">
              این محاسبه صرفاً یک برآورد تقریبی اولیه است و به‌هیچ‌وجه جایگزین نظر، معاینه یا
              برنامه‌ی غذایی تجویزشده توسط دامپزشک نیست.
            </div>
          </div>
        </div>
      )}

      {/* Health Entry Sheet */}
      <BottomSheet
        open={entrySheetOpen}
        onClose={() => setEntrySheetOpen(false)}
        title="ثبت وزن، خواب و حال"
      >
        <form onSubmit={(event) => void handleSaveEntry(event)} className="space-y-4">
          <JalaliDateInput
            id="health-date"
            label="تاریخ (شمسی)"
            valueIso={entryDateIso}
            onChangeIso={setEntryDateIso}
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="health-weight" className="block text-sm font-bold text-plum-900 dark:text-cream">
                وزن (کیلوگرم)
              </label>
              <input
                id="health-weight"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={entryWeight}
                onChange={(event) => setEntryWeight(event.target.value)}
                className={cn(inputClass, 'text-start tabular-nums')}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="health-sleep" className="block text-sm font-bold text-plum-900 dark:text-cream">
                خواب (ساعت)
              </label>
              <input
                id="health-sleep"
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={entrySleep}
                onChange={(event) => setEntrySleep(event.target.value)}
                className={cn(inputClass, 'text-start tabular-nums')}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <span className="block text-sm font-bold text-plum-900 dark:text-cream">حال امروز</span>
            <div className="grid grid-cols-4 gap-1 rounded-full bg-[#f4f6f2] p-1 dark:bg-plum-950">
              {(['calm', 'playful', 'tired', 'anxious'] as const).map((mood) => (
                <button
                  key={mood}
                  type="button"
                  onClick={() => setEntryMood(mood)}
                  className={cn(
                    'min-h-[42px] rounded-full text-xs font-extrabold transition-all cursor-pointer',
                    entryMood === mood
                      ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 dark:text-cream/65'
                  )}
                >
                  {MOOD_LABELS[mood]}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="health-notes" className="block text-sm font-bold text-plum-900 dark:text-cream">
              یادداشت (اختیاری)
            </label>
            <textarea
              id="health-notes"
              rows={2}
              value={entryNotes}
              onChange={(event) => setEntryNotes(event.target.value)}
              className="w-full rounded-2xl border border-plum-800/12 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
            />
          </div>
          {entryError && (
            <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
              {entryError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setEntrySheetOpen(false)}>انصراف</Button>
            <Button type="submit" variant="primary">ذخیره</Button>
          </div>
        </form>
      </BottomSheet>

      {/* Reminder Sheet */}
      <BottomSheet
        open={remSheetOpen}
        onClose={() => setRemSheetOpen(false)}
        title="افزودن یادآور مراقبت"
      >
        <form onSubmit={(event) => void handleSaveReminder(event)} className="space-y-4">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 rounded-2xl bg-[#f4f6f2] p-1 dark:bg-plum-950">
            {(['vet', 'appointment', 'medication', 'vaccine'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setRemKind(kind)}
                className={cn(
                  'min-h-[42px] rounded-xl text-xs font-extrabold transition-all cursor-pointer',
                  remKind === kind
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 dark:text-cream/65'
                )}
              >
                {REMINDER_KIND_LABELS[kind]}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rem-title" className="block text-sm font-bold text-plum-900 dark:text-cream">
              عنوان
            </label>
            <input
              id="rem-title"
              type="text"
              placeholder="مثلاً نوبت واکسن هاری یا قرص ضد انگل"
              value={remTitle}
              onChange={(event) => setRemTitle(event.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rem-doctor" className="block text-sm font-bold text-plum-900 dark:text-cream">
              کلینیک یا نام دامپزشک (اختیاری)
            </label>
            <input
              id="rem-doctor"
              type="text"
              value={remDoctor}
              onChange={(event) => setRemDoctor(event.target.value)}
              className={inputClass}
            />
          </div>
          <JalaliDateInput
            id="rem-date"
            label="تاریخ یادآور (شمسی)"
            valueIso={remDateIso}
            onChangeIso={setRemDateIso}
          />
          <div className="space-y-1.5">
            <label htmlFor="rem-time" className="block text-sm font-bold text-plum-900 dark:text-cream">
              ساعت (اختیاری)
            </label>
            <input
              id="rem-time"
              type="text"
              dir="ltr"
              placeholder="10:30"
              value={remTime}
              onChange={(event) => setRemTime(event.target.value)}
              className={cn(inputClass, 'text-start tabular-nums')}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="rem-notes" className="block text-sm font-bold text-plum-900 dark:text-cream">
              توضیحات (اختیاری)
            </label>
            <textarea
              id="rem-notes"
              rows={2}
              value={remNotes}
              onChange={(event) => setRemNotes(event.target.value)}
              className="w-full rounded-2xl border border-plum-800/12 bg-white p-3.5 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream"
            />
          </div>
          {remError && (
            <p role="alert" className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200">
              {remError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setRemSheetOpen(false)}>انصراف</Button>
            <Button type="submit" variant="primary">ثبت یادآور</Button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
