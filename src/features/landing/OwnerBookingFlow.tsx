import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Home,
  MapPin,
  PawPrint,
  Phone,
  Stethoscope,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { JalaliDateInput } from '@/src/components/JalaliDateInput';
import {
  DEFAULT_TEHRAN_CENTER,
  WALK_TIME_SLOTS,
} from '@/src/features/walks/WalkConstants';
import { walkService } from '@/src/services';
import type { Pet, UserProfile, WalkDurationMinutes } from '@/src/types';
import { cn } from '@/src/utils/cn';
import {
  formatToman,
  isValidIranMobile,
  normalizeIranMobile,
  toPersianDigits,
} from '@/src/utils/format';
import {
  JALALI_MONTH_NAMES,
  formatJalaliCompact,
  isoToJalali,
  todayIsoDate,
} from '@/src/utils/jalali';

export type BookingServiceType = 'walk' | 'care' | 'vet';
type PetSize = 'small' | 'medium' | 'large';
type BookingStep = 1 | 2 | 3 | 4;

interface SavedBooking {
  id: string;
  trackingCode: string;
  service: BookingServiceType;
  petName: string;
  petSize: PetSize;
  neighborhood: string;
  exactAddress: string;
  dateIso: string;
  dateLabel: string;
  timeSlot: string;
  durationMinutes: WalkDurationMinutes;
  phone: string;
  notes: string;
  estimatedPriceToman: number;
  syncedToWalks: boolean;
  createdAt: string;
}

const STORAGE_KEY = 'hopgo_owner_bookings_v1';

const SERVICE_OPTIONS: Array<{
  id: BookingServiceType;
  label: string;
  desc: string;
  icon: typeof PawPrint;
  baseRate: number;
}> = [
  {
    id: 'walk',
    label: 'پیاده‌روی روزانه',
    desc: 'گردش ایمن با گزارش لحظه‌ای',
    icon: PawPrint,
    baseRate: 180000,
  },
  {
    id: 'care',
    label: 'مراقبت در منزل',
    desc: 'همراهی، تغذیه و بازی در خانه',
    icon: Home,
    baseRate: 320000,
  },
  {
    id: 'vet',
    label: 'همراهی دامپزشک',
    desc: 'انتقال و همراهی در نوبت ویزیت',
    icon: Stethoscope,
    baseRate: 280000,
  },
];

const PET_SIZES: Array<{ id: PetSize; label: string; multiplier: number }> = [
  { id: 'small', label: 'کوچک (تا ۱۰ کیلو)', multiplier: 1 },
  { id: 'medium', label: 'متوسط (۱۰ تا ۲۵ کیلو)', multiplier: 1.15 },
  { id: 'large', label: 'بزرگ (بیش از ۲۵ کیلو)', multiplier: 1.3 },
];

const MORNING_SLOTS = WALK_TIME_SLOTS.slice(0, 5);
const EVENING_SLOTS = WALK_TIME_SLOTS.slice(5);

const PERSIAN_JS_WEEKDAYS = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنجشنبه',
  'جمعه',
  'شنبه',
] as const;

function buildNextSevenDays() {
  const days: Array<{
    iso: string;
    dayTitle: string;
    shortDate: string;
    fullLabel: string;
  }> = [];
  const base = new Date();
  base.setHours(12, 0, 0, 0);

  for (let i = 0; i < 7; i += 1) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const jalali = isoToJalali(iso);
    const weekday = PERSIAN_JS_WEEKDAYS[d.getDay()] ?? '';
    const monthName = JALALI_MONTH_NAMES[jalali.jm - 1] ?? '';
    const dayNum = toPersianDigits(jalali.jd);
    const dayTitle = i === 0 ? 'امروز' : i === 1 ? 'فردا' : weekday;
    days.push({
      iso,
      dayTitle,
      shortDate: `${dayNum} ${monthName}`,
      fullLabel: `${weekday} ${dayNum} ${monthName}`,
    });
  }
  return days;
}

function readSavedBookings(): SavedBooking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedBooking[]) : [];
  } catch {
    return [];
  }
}

function writeSavedBookings(items: SavedBooking[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 10)));
  } catch {
    // Ignore storage quota issues
  }
}

interface OwnerBookingFlowProps {
  user: UserProfile | null;
  pets: Pet[];
  prefillArea: string;
  prefillService: BookingServiceType;
  prefillDuration: WalkDurationMinutes;
  prefillTrigger: number;
}

export function OwnerBookingFlow({
  user,
  pets,
  prefillArea,
  prefillService,
  prefillDuration,
  prefillTrigger,
}: OwnerBookingFlowProps) {
  const navigate = useNavigate();
  const quickDays = useMemo(() => buildNextSevenDays(), []);

  const [step, setStep] = useState<BookingStep>(1);
  const [service, setService] = useState<BookingServiceType>(prefillService);
  const [selectedPetId, setSelectedPetId] = useState<string>('');
  const [petName, setPetName] = useState('');
  const [petSize, setPetSize] = useState<PetSize>('medium');
  const [neighborhood, setNeighborhood] = useState(prefillArea || user?.neighborhood || '');
  const [durationMinutes, setDurationMinutes] = useState<WalkDurationMinutes>(prefillDuration);

  const [dateIso, setDateIso] = useState<string>(todayIsoDate);
  const [timeSlot, setTimeSlot] = useState<string>(WALK_TIME_SLOTS[6] ?? '۱۷:۰۰');
  const [notes, setNotes] = useState('');

  const [exactAddress, setExactAddress] = useState('');
  const [phoneInput, setPhoneInput] = useState(user?.phone ?? '');

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<SavedBooking | null>(null);
  const [recentBookings, setRecentBookings] = useState<SavedBooking[]>(() => readSavedBookings());

  useEffect(() => {
    if (prefillTrigger === 0) return;
    setService(prefillService);
    setDurationMinutes(prefillDuration);
    if (prefillArea.trim()) setNeighborhood(prefillArea.trim());
    setError(null);
    if (step === 4) {
      setStep(1);
      setConfirmed(null);
    }
  }, [prefillTrigger, prefillArea, prefillService, prefillDuration, step]);

  useEffect(() => {
    if (user?.phone && !phoneInput) {
      setPhoneInput(user.phone);
    }
  }, [user?.phone, phoneInput]);

  useEffect(() => {
    if (user?.neighborhood && !neighborhood) {
      setNeighborhood(user.neighborhood);
    }
  }, [user?.neighborhood, neighborhood]);

  const serviceMeta = SERVICE_OPTIONS.find((item) => item.id === service) ?? SERVICE_OPTIONS[0];
  const sizeMeta = PET_SIZES.find((item) => item.id === petSize) ?? PET_SIZES[1];
  const durationMultiplier = durationMinutes === 30 ? 0.85 : durationMinutes === 60 ? 1.25 : 1;
  const estimatedPriceToman =
    Math.round((serviceMeta.baseRate * sizeMeta.multiplier * durationMultiplier) / 10000) * 10000;

  const selectedDayLabel = useMemo(() => {
    const match = quickDays.find((d) => d.iso === dateIso);
    if (match) return match.fullLabel;
    return formatJalaliCompact(dateIso);
  }, [quickDays, dateIso]);

  const handleSelectPetChip = (pet: Pet) => {
    setSelectedPetId(pet.id);
    setPetName(pet.name);
    if (pet.weightKg <= 10) setPetSize('small');
    else if (pet.weightKg <= 25) setPetSize('medium');
    else setPetSize('large');
    if (error) setError(null);
  };

  const handleStepOneNext = (event: FormEvent) => {
    event.preventDefault();
    if (!petName.trim()) {
      setError('لطفاً نام سگ یا حیوان خانگی خود را وارد یا از لیست انتخاب کنید.');
      return;
    }
    if (!neighborhood.trim()) {
      setError('لطفاً نام محله یا محدوده‌ی مورد نظر را وارد کنید.');
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleStepTwoNext = (event: FormEvent) => {
    event.preventDefault();
    if (!dateIso) {
      setError('لطفاً روز مورد نظر را انتخاب کنید.');
      return;
    }
    const today = todayIsoDate();
    if (dateIso < today) {
      setError('نمی‌توانید تاریخ گذشته را انتخاب کنید. لطفاً امروز یا روزهای آینده را برگزینید.');
      return;
    }
    if (!timeSlot) {
      setError('لطفاً یک بازه‌ی ساعتی انتخاب کنید.');
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleFinalSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!exactAddress.trim()) {
      setError('لطفاً آدرس دقیق تحویل را وارد کنید.');
      return;
    }
    const normalizedPhone = normalizeIranMobile(phoneInput);
    if (!isValidIranMobile(normalizedPhone)) {
      setError('لطفاً یک شماره‌ی موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.');
      return;
    }

    setError(null);
    setSubmitting(true);

    let syncedToWalks = false;
    const matchedPet = pets.find((p) => p.id === selectedPetId) ?? pets.find((p) => p.species === 'dog');

    if (user && service === 'walk' && matchedPet) {
      const res = await walkService.createRequest({
        ownerId: user.id,
        ownerName: user.displayName || 'صاحب پت',
        ownerPhone: normalizedPhone,
        petId: matchedPet.id,
        petName: petName.trim(),
        petBreed: matchedPet.breed || sizeMeta.label,
        dateIso,
        dateJalali: formatJalaliCompact(dateIso),
        timeSlot,
        durationMinutes,
        neighborhood: neighborhood.trim(),
        location: DEFAULT_TEHRAN_CENTER,
        exactAddress: exactAddress.trim(),
        notes: notes.trim(),
        suggestedPriceToman: estimatedPriceToman,
      });
      if (res.ok) syncedToWalks = true;
    }

    const trackingCode = `HG-${toPersianDigits(Math.floor(10000 + Math.random() * 89999))}`;
    const booking: SavedBooking = {
      id: `bk_${Date.now()}`,
      trackingCode,
      service,
      petName: petName.trim(),
      petSize,
      neighborhood: neighborhood.trim(),
      exactAddress: exactAddress.trim(),
      dateIso,
      dateLabel: selectedDayLabel,
      timeSlot,
      durationMinutes,
      phone: normalizedPhone,
      notes: notes.trim(),
      estimatedPriceToman,
      syncedToWalks,
      createdAt: new Date().toISOString(),
    };

    const nextList = [booking, ...recentBookings].slice(0, 5);
    writeSavedBookings(nextList);
    setRecentBookings(nextList);
    setConfirmed(booking);
    setSubmitting(false);
    setStep(4);
  };

  const resetFlow = () => {
    setConfirmed(null);
    setError(null);
    setExactAddress('');
    setNotes('');
    setStep(1);
  };

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-sm font-medium text-plum-950 placeholder:text-plum-800/40 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/40';

  const stepIndicators = [
    { num: 1, label: 'اطلاعات و خدمت' },
    { num: 2, label: 'انتخاب روز و ساعت' },
    { num: 3, label: 'تأیید و ثبت نوبت' },
  ] as const;

  return (
    <section
      id="owner-booking"
      className="scroll-mt-20 py-14 sm:py-18 bg-[#fafbf9] dark:bg-plum-900/30"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-bold text-coral-600 dark:text-coral">
            ثبت درخواست و نوبت‌دهی آنلاین
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
            نوبت مراقبت سگت را در ۳ مرحله رزرو کن
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-plum-800/72 dark:text-cream/72">
            نوع خدمت، روز و ساعت دلخواهت را انتخاب کن تا درخواست شما فوراً ثبت و برای هماهنگی
            آماده شود.
          </p>
        </div>

        {/* Stepper */}
        {step < 4 && (
          <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
            {stepIndicators.map((item) => {
              const isDone = step > item.num;
              const isCurrent = step === item.num;
              return (
                <div
                  key={item.num}
                  className={cn(
                    'flex items-center gap-2 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3 transition-colors',
                    isCurrent
                      ? 'border-coral-600/40 bg-white shadow-xs dark:border-coral/40 dark:bg-plum-900'
                      : isDone
                        ? 'border-mint-600/30 bg-mint-50/70 dark:border-mint/30 dark:bg-mint/12'
                        : 'border-plum-800/8 bg-white/60 dark:border-cream/10 dark:bg-plum-950/50'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums',
                      isCurrent
                        ? 'bg-coral-600 text-white'
                        : isDone
                          ? 'bg-mint-600 text-white dark:bg-mint dark:text-plum-950'
                          : 'bg-cream-soft text-plum-800/60 dark:bg-plum-800 dark:text-cream/60'
                    )}
                  >
                    {isDone ? <Check className="h-4 w-4 stroke-[2.8]" aria-hidden="true" /> : toPersianDigits(item.num)}
                  </span>
                  <span
                    className={cn(
                      'truncate text-xs font-bold sm:text-sm',
                      isCurrent
                        ? 'text-plum-900 dark:text-cream'
                        : isDone
                          ? 'text-mint-800 dark:text-mint-200'
                          : 'text-plum-800/55 dark:text-cream/55'
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Main Card */}
        <div className="mt-5 hopgo-card-surface overflow-hidden rounded-[28px] border border-plum-800/10 p-5 shadow-[var(--shadow-elevated)] sm:p-7 dark:border-cream/12">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form
                key="booking-step-1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleStepOneNext}
                noValidate
                className="space-y-5"
              >
                {/* Service selector */}
                <div className="space-y-2">
                  <span className="block text-sm font-extrabold text-plum-900 dark:text-cream">
                    ۱. نوع خدمت مورد نظر
                  </span>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {SERVICE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = service === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setService(opt.id)}
                          className={cn(
                            'flex items-start gap-3 rounded-2xl border p-3.5 text-start transition-all cursor-pointer',
                            active
                              ? 'border-coral-600 bg-coral-50/75 shadow-xs dark:border-coral dark:bg-coral/15'
                              : 'border-plum-800/10 bg-white hover:border-plum-800/25 dark:border-cream/12 dark:bg-plum-950'
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                              active
                                ? 'bg-coral-600 text-white'
                                : 'bg-mint-50 text-mint-700 dark:bg-plum-800 dark:text-mint-200'
                            )}
                          >
                            <Icon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-plum-900 dark:text-cream">
                              {opt.label}
                            </p>
                            <p className="mt-0.5 text-[11px] leading-5 text-plum-800/65 dark:text-cream/65">
                              {opt.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pet chips if logged in */}
                {pets.length > 0 && (
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-plum-800/70 dark:text-cream/70">
                      انتخاب سریع از حیوانات ثبت‌شده‌ی شما:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {pets.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleSelectPetChip(p)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer',
                            selectedPetId === p.id
                              ? 'border-mint-700 bg-mint-600 text-white dark:border-mint dark:bg-mint dark:text-plum-950'
                              : 'border-plum-800/12 bg-cream-soft text-plum-900 hover:bg-mint-50 dark:border-cream/15 dark:bg-plum-950 dark:text-cream'
                          )}
                        >
                          <PawPrint className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{p.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-pet-name"
                      className="block text-sm font-bold text-plum-900 dark:text-cream"
                    >
                      نام سگ / حیوان خانگی
                    </label>
                    <input
                      id="booking-pet-name"
                      type="text"
                      value={petName}
                      onChange={(e) => {
                        setPetName(e.target.value);
                        setSelectedPetId('');
                        if (error) setError(null);
                      }}
                      placeholder="مثلاً: ماکس یا لونا"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-neighborhood"
                      className="block text-sm font-bold text-plum-900 dark:text-cream"
                    >
                      محله / محدوده‌ی مراقبت
                    </label>
                    <div className="relative">
                      <MapPin
                        className="pointer-events-none absolute top-1/2 start-3.5 h-4.5 w-4.5 -translate-y-1/2 text-mint-700 dark:text-mint-200"
                        aria-hidden="true"
                      />
                      <input
                        id="booking-neighborhood"
                        type="text"
                        value={neighborhood}
                        onChange={(e) => {
                          setNeighborhood(e.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="مثلاً: تهران، ونک یا سعادت‌آباد"
                        className={cn(inputClass, 'ps-10')}
                      />
                    </div>
                  </div>
                </div>

                {/* Pet size & duration */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <span className="block text-sm font-bold text-plum-900 dark:text-cream">
                      اندازه / وزن تقریبی
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950">
                      {PET_SIZES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setPetSize(s.id)}
                          className={cn(
                            'min-h-[42px] rounded-xl px-1.5 text-[11px] font-bold transition-colors cursor-pointer',
                            petSize === s.id
                              ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                              : 'text-plum-800/65 dark:text-cream/65'
                          )}
                        >
                          {s.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="block text-sm font-bold text-plum-900 dark:text-cream">
                      مدت زمان هر نوبت
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-cream-soft p-1 dark:bg-plum-950">
                      {([30, 45, 60] as WalkDurationMinutes[]).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setDurationMinutes(d)}
                          className={cn(
                            'min-h-[42px] rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer',
                            durationMinutes === d
                              ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                              : 'text-plum-800/65 dark:text-cream/65'
                          )}
                        >
                          {toPersianDigits(d)} دقیقه
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-xs font-bold text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-plum-800/8 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-cream/10">
                  <div>
                    <p className="text-[11px] font-semibold text-plum-800/60 dark:text-cream/60">
                      برآورد اولیه هزینه
                    </p>
                    <p className="text-lg font-extrabold tabular-nums text-plum-900 dark:text-cream">
                      {formatToman(estimatedPriceToman)}
                    </p>
                  </div>
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto px-8">
                    <span>ادامه به انتخاب روز و ساعت</span>
                    <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                  </Button>
                </div>
              </motion.form>
            )}

            {step === 2 && (
              <motion.form
                key="booking-step-2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleStepTwoNext}
                noValidate
                className="space-y-5"
              >
                {/* Quick 7-day picker */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-plum-900 dark:text-cream">
                      <CalendarDays className="h-4.5 w-4.5 text-coral-600 dark:text-coral" aria-hidden="true" />
                      <span>انتخاب روز (۷ روز آینده)</span>
                    </span>
                    <span className="text-xs font-bold text-mint-700 dark:text-mint-200">
                      {selectedDayLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
                    {quickDays.map((day) => {
                      const active = dateIso === day.iso;
                      return (
                        <button
                          key={day.iso}
                          type="button"
                          onClick={() => {
                            setDateIso(day.iso);
                            if (error) setError(null);
                          }}
                          className={cn(
                            'flex flex-col items-center justify-center rounded-2xl border px-2 py-2.5 text-center transition-all cursor-pointer',
                            active
                              ? 'border-coral-600 bg-coral-600 text-white shadow-sm'
                              : 'border-plum-800/10 bg-white text-plum-900 hover:border-coral-600/40 hover:bg-coral-50/40 dark:border-cream/12 dark:bg-plum-950 dark:text-cream'
                          )}
                        >
                          <span className="text-[11px] font-extrabold">{day.dayTitle}</span>
                          <span
                            className={cn(
                              'mt-0.5 text-[10px] font-semibold tabular-nums',
                              active ? 'text-white/90' : 'text-plum-800/60 dark:text-cream/60'
                            )}
                          >
                            {day.shortDate}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1">
                    <JalaliDateInput
                      id="owner-booking-jalali-date"
                      label="یا انتخاب تاریخ دلخواه از تقویم شمسی"
                      valueIso={dateIso}
                      onChangeIso={(nextIso) => {
                        setDateIso(nextIso);
                        if (error) setError(null);
                      }}
                    />
                  </div>
                </div>

                {/* Time slots grouped by morning / evening */}
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-plum-900 dark:text-cream">
                    <Clock className="h-4.5 w-4.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    <span>انتخاب ساعت شروع</span>
                  </span>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-plum-800/60 dark:text-cream/60">شیفت صبح</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {MORNING_SLOTS.map((slot) => {
                        const active = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setTimeSlot(slot);
                              if (error) setError(null);
                            }}
                            className={cn(
                              'min-h-[44px] rounded-xl border text-sm font-bold tabular-nums transition-colors cursor-pointer',
                              active
                                ? 'border-mint-700 bg-mint-600 text-white shadow-xs dark:border-mint dark:bg-mint dark:text-plum-950'
                                : 'border-plum-800/12 bg-white text-plum-900 hover:bg-mint-50/70 dark:border-cream/12 dark:bg-plum-950 dark:text-cream'
                            )}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-plum-800/60 dark:text-cream/60">
                      شیفت عصر و شب
                    </p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {EVENING_SLOTS.map((slot) => {
                        const active = timeSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setTimeSlot(slot);
                              if (error) setError(null);
                            }}
                            className={cn(
                              'min-h-[44px] rounded-xl border text-sm font-bold tabular-nums transition-colors cursor-pointer',
                              active
                                ? 'border-mint-700 bg-mint-600 text-white shadow-xs dark:border-mint dark:bg-mint dark:text-plum-950'
                                : 'border-plum-800/12 bg-white text-plum-900 hover:bg-mint-50/70 dark:border-cream/12 dark:bg-plum-950 dark:text-cream'
                            )}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="booking-notes"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-plum-900 dark:text-cream"
                  >
                    <FileText className="h-4 w-4 text-plum-700 dark:text-cream/70" aria-hidden="true" />
                    <span>توضیحات یا نکات رفتاری (اختیاری)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="مثلاً: حساسیت به سگ‌های غریبه، زمان مصرف دارو یا عادت‌های پیاده‌روی..."
                    className={cn(inputClass, 'py-3 min-h-[76px] resize-none')}
                  />
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-xs font-bold text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-plum-800/8 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-cream/10">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="w-full sm:w-auto"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span>بازگشت</span>
                  </Button>
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto px-8">
                    <span>بررسی و تأیید نهایی</span>
                    <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
                  </Button>
                </div>
              </motion.form>
            )}

            {step === 3 && (
              <motion.form
                key="booking-step-3"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
                onSubmit={(e) => void handleFinalSubmit(e)}
                noValidate
                className="space-y-5"
              >
                {/* Summary receipt */}
                <div className="rounded-2xl border border-mint-600/25 bg-mint-50/60 p-4 sm:p-5 dark:border-mint/25 dark:bg-mint/10">
                  <h3 className="text-sm font-extrabold text-plum-900 dark:text-cream">
                    خلاصه نوبت انتخابی شما
                  </h3>
                  <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-plum-950/80">
                      <dt className="text-plum-800/60 dark:text-cream/60">خدمت و مدت زمان</dt>
                      <dd className="mt-0.5 font-extrabold text-plum-900 dark:text-cream">
                        {serviceMeta.label} ({toPersianDigits(durationMinutes)} دقیقه)
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-plum-950/80">
                      <dt className="text-plum-800/60 dark:text-cream/60">حیوان خانگی</dt>
                      <dd className="mt-0.5 font-extrabold text-plum-900 dark:text-cream">
                        {petName} — {sizeMeta.label}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-plum-950/80">
                      <dt className="text-plum-800/60 dark:text-cream/60">روز و ساعت</dt>
                      <dd className="mt-0.5 font-extrabold text-coral-700 dark:text-coral">
                        {selectedDayLabel} — ساعت {timeSlot}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-white/90 px-3.5 py-2.5 dark:bg-plum-950/80">
                      <dt className="text-plum-800/60 dark:text-cream/60">محدوده و برآورد هزینه</dt>
                      <dd className="mt-0.5 font-extrabold tabular-nums text-plum-900 dark:text-cream">
                        {neighborhood} · {formatToman(estimatedPriceToman)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Pickup address & phone */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-address"
                      className="block text-sm font-bold text-plum-900 dark:text-cream"
                    >
                      آدرس دقیق تحویل
                    </label>
                    <input
                      id="booking-address"
                      type="text"
                      value={exactAddress}
                      onChange={(e) => {
                        setExactAddress(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="خیابان، کوچه، پلاک، واحد"
                      className={inputClass}
                    />
                    <p className="text-[11px] text-plum-800/58 dark:text-cream/58">
                      آدرس دقیق فقط پس از تأیید همیار نمایش داده می‌شود.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-phone"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-plum-900 dark:text-cream"
                    >
                      <Phone className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>شماره تماس هماهنگی</span>
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      placeholder="09123456789"
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        if (error) setError(null);
                      }}
                      className={cn(inputClass, 'text-start tracking-wider tabular-nums font-bold')}
                    />
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-xs font-bold text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col gap-3 border-t border-plum-800/8 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-cream/10">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => {
                      setError(null);
                      setStep(2);
                    }}
                    className="w-full sm:w-auto"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span>تغییر روز یا ساعت</span>
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8"
                  >
                    <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{submitting ? 'در حال ثبت درخواست...' : 'ثبت نهایی درخواست'}</span>
                  </Button>
                </div>
              </motion.form>
            )}

            {step === 4 && confirmed && (
              <motion.div
                key="booking-step-4"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.24 }}
                className="space-y-5 text-center"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                    درخواست و نوبت شما با موفقیت ثبت شد!
                  </h3>
                  <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                    کد پیگیری شما:{' '}
                    <span className="font-extrabold tabular-nums text-coral-700 dark:text-coral">
                      {confirmed.trackingCode}
                    </span>
                  </p>
                </div>

                <div className="mx-auto max-w-lg rounded-2xl border border-plum-800/10 bg-[#f8f9f6] p-4 text-start text-xs space-y-2 dark:border-cream/12 dark:bg-plum-950">
                  <div className="flex justify-between gap-2">
                    <span className="text-plum-800/60 dark:text-cream/60">خدمت:</span>
                    <span className="font-bold text-plum-900 dark:text-cream">
                      {SERVICE_OPTIONS.find((s) => s.id === confirmed.service)?.label} ({toPersianDigits(confirmed.durationMinutes)} دقیقه)
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-plum-800/60 dark:text-cream/60">حیوان خانگی:</span>
                    <span className="font-bold text-plum-900 dark:text-cream">{confirmed.petName}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-plum-800/60 dark:text-cream/60">روز و ساعت:</span>
                    <span className="font-bold text-coral-700 dark:text-coral">
                      {confirmed.dateLabel} — ساعت {confirmed.timeSlot}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-plum-800/60 dark:text-cream/60">محله:</span>
                    <span className="font-bold text-plum-900 dark:text-cream">{confirmed.neighborhood}</span>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-plum-800/10 pt-2 dark:border-cream/10">
                    <span className="text-plum-800/60 dark:text-cream/60">برآورد هزینه:</span>
                    <span className="font-extrabold tabular-nums text-plum-900 dark:text-cream">
                      {formatToman(confirmed.estimatedPriceToman)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-center gap-2.5 sm:flex-row">
                  {confirmed.syncedToWalks ? (
                    <Button variant="primary" size="lg" onClick={() => navigate('/app/walks')}>
                      <span>مشاهده در صفحه هاپ‌گردی</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : !user ? (
                    <Button variant="primary" size="lg" onClick={() => navigate('/login')}>
                      <span>ورود برای پیگیری لحظه‌ای</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button variant="secondary" size="lg" onClick={resetFlow}>
                    ثبت نوبت جدید
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Recent saved bookings preview */}
        {recentBookings.length > 0 && step < 4 && (
          <div className="mt-5 rounded-2xl border border-plum-800/8 bg-white/80 p-4 dark:border-cream/10 dark:bg-plum-900/60">
            <p className="text-xs font-extrabold text-plum-900 dark:text-cream">
              آخرین نوبت‌های ثبت‌شده‌ی شما روی این دستگاه:
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {recentBookings.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#f4f6f2] px-3.5 py-2.5 text-xs dark:bg-plum-950"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-plum-900 dark:text-cream">
                      {item.petName} · {item.neighborhood}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-plum-800/65 dark:text-cream/65">
                      {item.dateLabel} — ساعت {item.timeSlot}
                    </p>
                  </div>
                  <span className="shrink-0 font-extrabold tabular-nums text-coral-700 dark:text-coral">
                    {item.trackingCode}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
