import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  Heart,
  Lock,
  MapPin,
  PawPrint,
  Search,
  ShieldCheck,
  Star,
  Umbrella,
  Users,
  Utensils,
} from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { RevealSection } from '@/src/components/RevealSection';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { OWNER_FAQS } from '@/src/content/faqs';
import { FaqAccordion } from '@/src/features/landing/FaqAccordion';
import { InteractiveAppMockup } from '@/src/features/landing/InteractiveAppMockup';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import {
  OwnerBookingFlow,
  type BookingServiceType,
} from '@/src/features/landing/OwnerBookingFlow';
import {
  TestimonialsCarousel,
  type TestimonialItem,
} from '@/src/features/landing/TestimonialsCarousel';
import { petService } from '@/src/services';
import type { Pet, WalkDurationMinutes } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toEnglishDigits, toPersianDigits } from '@/src/utils/format';

const OWNER_TRUST_PILLARS = [
  {
    icon: Headphones,
    title: 'پشتیبانی سریع',
    description: 'تیم پشتیبانی ما همیشه کنار شماست.',
  },
  {
    icon: CalendarDays,
    title: 'رزرو آسان و سریع',
    description: 'در چند دقیقه رزرو کنید و برنامه‌ی روزانه‌تان را ساده کنید.',
  },
  {
    icon: Umbrella,
    title: 'بیمه و پوشش مسئولیت',
    description: 'تمام خدمات تحت پوشش بیمه برای آرامش خاطر شما.',
  },
  {
    icon: ShieldCheck,
    title: 'احراز هویت دقیق',
    description: 'همه‌ی داگ واکرها با دقت بررسی و تأیید می‌شوند.',
  },
] as const;

const OWNER_STEPS = [
  {
    number: '۱',
    icon: Search,
    title: 'جستجو و انتخاب',
    description: 'داگ واکرهای تأیید شده در نزدیکی خود را پیدا کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarDays,
    title: 'رزرو و پرداخت',
    description: 'زمان دلخواهتان را انتخاب کنید و به‌صورت امن هماهنگ شوید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ClipboardCheck,
    title: 'پیاده‌روی و گزارش',
    description: 'سگ شما پیاده‌روی لذت‌بخشی خواهد داشت و شما گزارش کامل دریافت می‌کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const OWNER_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'o-1',
    name: 'سارا و ماکس',
    rating: 5,
    quote: 'پشتیبانی سریع و واکرهای قابل اعتماد. دقیقاً چیزی که نیاز داشتم.',
    avatar: MEDIA.womanHomeDog,
  },
  {
    id: 'o-2',
    name: 'آرمان و رکس',
    rating: 5,
    quote: 'گزارش‌ها عالیه و خیالم راحته که سگم در بهترین دست‌هاست.',
    avatar: MEDIA.heroOwner,
  },
  {
    id: 'o-3',
    name: 'مینا و لونا',
    rating: 5,
    quote: 'هاپگو زندگی من و سگم رو راحت‌تر کرده! واکرها حرفه‌ای و مهربون هستن.',
    avatar: MEDIA.caretakerPuppy,
  },
];

const OWNER_STATS = [
  { value: '۴.۹/۵', label: 'میانگین امتیاز' },
  { value: '۹۸٪', label: 'رضایت مشتریان' },
  { value: '+۱,۰۰۰', label: 'داگ واکر فعال' },
  { value: '+۳,۰۰۰', label: 'مراقبت موفق' },
] as const;

export default function DogOwnerPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [pets, setPets] = useState<Pet[]>([]);

  const [searchArea, setSearchArea] = useState('');
  const [serviceType, setServiceType] = useState<BookingServiceType>('walk');
  const [durationChoice, setDurationChoice] = useState('45');
  const [prefillTrigger, setPrefillTrigger] = useState(0);

  const [species, setSpecies] = useState<'dog' | 'cat'>('dog');
  const [weightText, setWeightText] = useState('8');
  const [kcalText, setKcalText] = useState('350');
  const [activity, setActivity] = useState<'low' | 'normal' | 'high'>('normal');
  const [neutered, setNeutered] = useState(true);
  const [mealsPerDay, setMealsPerDay] = useState<2 | 3>(2);
  const [mealError, setMealError] = useState<string | null>(null);
  const [mealResult, setMealResult] = useState<{
    species: 'dog' | 'cat';
    dailyKcal: number;
    dailyGrams: number;
    perMealGrams: number;
    dailyWaterMl: number;
    weightKg: number;
    mealsPerDay: 2 | 3;
  } | null>(null);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0 });
      return;
    }
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash, location.key]);

  useEffect(() => {
    if (!user) {
      setPets([]);
      return;
    }
    void petService.listByOwner(user.id).then((res) => {
      if (res.ok) setPets(res.data);
    });
  }, [user]);

  const scrollToBooking = () => {
    setPrefillTrigger((c) => c + 1);
    document.getElementById('owner-booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFindWalker = (event: FormEvent) => {
    event.preventDefault();
    scrollToBooking();
  };

  const computeMealPlan = (
    targetSpecies: 'dog' | 'cat',
    wRaw: string,
    kcalRaw: string,
    act: 'low' | 'normal' | 'high',
    isNeutered: boolean,
    meals: 2 | 3
  ) => {
    const cleanW = Number(toEnglishDigits(wRaw).replace(/٫/g, '.').replace(/,/g, '.').trim());
    const cleanKcal = Number(toEnglishDigits(kcalRaw).replace(/[^\d.]/g, '').trim());

    if (!wRaw.trim() || Number.isNaN(cleanW) || cleanW <= 0 || cleanW > 120) {
      setMealError('لطفاً وزن معتبری (بین ۰.۵ تا ۱۲۰ کیلوگرم) وارد کنید.');
      setMealResult(null);
      return;
    }
    if (!kcalRaw.trim() || Number.isNaN(cleanKcal) || cleanKcal < 50 || cleanKcal > 1000) {
      setMealError('لطفاً کالری هر ۱۰۰ گرم غذا را بین ۵۰ تا ۱۰۰۰ وارد کنید.');
      setMealResult(null);
      return;
    }

    setMealError(null);
    const rer = 70 * Math.pow(cleanW, 0.75);
    let factor = targetSpecies === 'dog' ? (isNeutered ? 1.6 : 1.8) : isNeutered ? 1.2 : 1.4;
    if (act === 'low') factor *= 0.85;
    if (act === 'high') factor *= 1.25;

    const dailyKcal = Math.round(rer * factor);
    const dailyGrams = Math.round((dailyKcal / cleanKcal) * 100);
    const dailyWaterMl = Math.round(cleanW * (targetSpecies === 'dog' ? 55 : 45));

    setMealResult({
      species: targetSpecies,
      dailyKcal,
      dailyGrams,
      perMealGrams: Math.round(dailyGrams / meals),
      dailyWaterMl,
      weightKg: cleanW,
      mealsPerDay: meals,
    });
  };

  const handleCalculateMeal = (event: FormEvent) => {
    event.preventDefault();
    computeMealPlan(species, weightText, kcalText, activity, neutered, mealsPerDay);
  };

  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/15 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className="min-h-[100dvh] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — matching pet_owner_517db605.png */}
        <section className="hopgo-mesh-light pt-8 pb-14 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-5">
                <h1 className="text-[clamp(2.1rem,4.4vw,3.25rem)] font-extrabold leading-[1.24] text-plum-900 dark:text-cream">
                  مراقب قابل اعتماد برای سگت،{' '}
                  <span className="inline-flex items-center gap-1.5">
                    <span>فقط چند</span>
                    <Heart className="h-5 w-5 fill-coral text-coral shrink-0" aria-hidden="true" />
                  </span>{' '}
                  دقیقه با تو فاصله دارد.
                </h1>
                <p className="max-w-md text-base leading-8 text-plum-800/74 dark:text-cream/74">
                  داگ واکرهای تأیید شده در نزدیکی تو، رزرو آنلاین سریع و پرداخت امن برای آرامش
                  خاطر تو و شادی سگت.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={scrollToBooking}
                    className="w-full sm:w-auto"
                  >
                    <CalendarDays className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{user ? 'ثبت درخواست جدید' : 'رزرو اولین مراقبت'}</span>
                  </Button>
                </div>
              </div>

              {/* Hero photo with 4 stacked floating white trust cards matching pet_owner_517db605.png */}
              <div className="lg:col-span-7">
                <div className="relative">
                  <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/6 dark:ring-cream/12">
                    <img
                      src={MEDIA.heroOwner}
                      alt="مرد در حال پیاده‌روی با سگ گلدن رتریور در مسیر درخت‌کاری‌شده"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>

                  <div className="hidden sm:flex flex-col gap-2.5 absolute top-5 end-4 w-[180px]">
                    {[
                      {
                        icon: Star,
                        title: '۴.۹ از ۵',
                        sub: 'امتیاز کاربران',
                        accent: 'bg-amber-50 text-amber-500 dark:bg-amber-500/20 dark:text-amber-300',
                        fill: true,
                      },
                      {
                        icon: ShieldCheck,
                        title: 'تأیید شده',
                        sub: 'احراز هویت کامل',
                        accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
                        fill: false,
                      },
                      {
                        icon: Lock,
                        title: 'پرداخت امن',
                        sub: 'تراکنش‌های رمزنگاری شده',
                        accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
                        fill: false,
                      },
                      {
                        icon: Users,
                        title: '+۳,۰۰۰ مراقبت موفق',
                        sub: 'تجربه‌ای مطمئن',
                        accent: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
                        fill: false,
                      },
                    ].map((badge) => {
                      const Icon = badge.icon;
                      return (
                        <div
                          key={badge.title}
                          className="flex items-center gap-2.5 rounded-2xl border border-plum-800/8 bg-white/95 px-3 py-2.5 shadow-[var(--shadow-elevated)] backdrop-blur-xs dark:border-cream/12 dark:bg-plum-900/95"
                        >
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${badge.accent}`}>
                            <Icon className={`h-4 w-4 ${badge.fill ? 'fill-current' : ''}`} aria-hidden="true" />
                          </span>
                          <div className="min-w-0 leading-tight">
                            <p className="truncate text-[11px] font-extrabold text-plum-900 dark:text-cream">
                              {badge.title}
                            </p>
                            <p className="truncate text-[10px] text-plum-800/60 dark:text-cream/60">
                              {badge.sub}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Overlapping multi-field search bar matching pet_owner_517db605.png */}
            <form
              onSubmit={handleFindWalker}
              className="mt-8 grid gap-3 rounded-3xl border border-plum-800/10 bg-white p-3 shadow-[var(--shadow-elevated)] md:grid-cols-12 md:items-center md:rounded-full md:p-2 md:ps-5 dark:border-cream/15 dark:bg-plum-900"
            >
              <div className="flex items-center gap-2.5 px-2 md:col-span-4">
                <MapPin className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-search-area" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    موقعیت مکانی
                  </label>
                  <input
                    id="owner-search-area"
                    type="text"
                    value={searchArea}
                    onChange={(e) => setSearchArea(e.target.value)}
                    placeholder="تهران، ونک"
                    className="w-full bg-transparent text-sm font-bold text-plum-900 placeholder:text-plum-800/45 focus:outline-none dark:text-cream"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-2 md:col-span-3 md:border-s md:border-plum-800/10 md:ps-4 dark:md:border-cream/10">
                <PawPrint className="h-5 w-5 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-service" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    نوع سرویس
                  </label>
                  <select
                    id="owner-service"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value as BookingServiceType)}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:bg-plum-900 dark:text-cream"
                  >
                    <option value="walk">پیاده‌روی روزانه</option>
                    <option value="care">مراقبت در منزل</option>
                    <option value="vet">همراهی دامپزشک</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-2 md:col-span-3 md:border-s md:border-plum-800/10 md:ps-4 dark:md:border-cream/10">
                <CalendarDays className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="owner-duration" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    مدت گردش
                  </label>
                  <select
                    id="owner-duration"
                    value={durationChoice}
                    onChange={(e) => setDurationChoice(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:bg-plum-900 dark:text-cream"
                  >
                    <option value="30">{toPersianDigits(30)} دقیقه</option>
                    <option value="45">{toPersianDigits(45)} دقیقه</option>
                    <option value="60">{toPersianDigits(60)} دقیقه</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="mint" className="h-12 w-full">
                  انتخاب روز و ساعت
                </Button>
              </div>
            </form>
          </div>
        </section>

        {user && (
          <section className="py-5 bg-white dark:bg-plum-950">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <div className="flex flex-col gap-4 rounded-3xl border border-mint/35 bg-mint-50/70 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-mint/25 dark:bg-plum-900/75">
                <div>
                  <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">
                    شما وارد حساب کاربری شده‌اید
                  </h2>
                  <p className="mt-1 text-xs text-plum-800/72 dark:text-cream/72">
                    تعداد حیوانات ثبت‌شده‌ی شما: {toPersianDigits(pets.length)} مورد
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => navigate('/app/pets')}>
                    حیوانات من
                  </Button>
                  <Button variant="mint" onClick={() => navigate('/app/health')}>
                    سلامت و یادآورها
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        <OwnerBookingFlow
          user={user}
          pets={pets}
          prefillArea={searchArea}
          prefillService={serviceType}
          prefillDuration={(Number(durationChoice) === 30 || Number(durationChoice) === 60 ? Number(durationChoice) : 45) as WalkDurationMinutes}
          prefillTrigger={prefillTrigger}
        />

        {/* WHY SAFE — 4 circular sage icon row */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چرا هاپگو انتخاب مطمئنی است؟
              </h2>
            </RevealSection>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {OWNER_TRUST_PILLARS.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <RevealSection key={feat.title} delay={0.05 * idx}>
                    <div className="flex flex-col items-center text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 shadow-xs dark:bg-plum-900 dark:text-mint-200">
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-plum-900 dark:text-cream">
                        {feat.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {feat.description}
                      </p>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-14 sm:py-18 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چگونه کار می‌کند؟
              </h2>
            </RevealSection>

            <div className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-11 start-[21%] end-[21%] hidden md:block hopgo-step-connector"
              />
              {OWNER_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealSection key={step.title} delay={0.06 * idx}>
                    <div className="relative flex flex-col items-center text-center">
                      <div className={`relative z-10 flex h-22 w-22 items-center justify-center rounded-full border-4 border-[#f8f9f6] shadow-[var(--shadow-soft)] dark:border-plum-950 ${step.iconBg}`}>
                        <Icon className="h-9 w-9" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 text-lg font-extrabold text-plum-900 dark:text-cream">
                        {step.number}. {step.title}
                      </h3>
                      <p className="mt-2 max-w-xs text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {step.description}
                      </p>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* PHONE MOCKUP SHOWCASE matching pet_owner_517db605.png */}
        <section className="py-16 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <RevealSection delay={0.05} className="lg:col-span-6 space-y-5">
                <h2 className="text-[clamp(1.75rem,3.4vw,2.45rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
                  تجربه‌ای بهتر برای تو و سگت
                </h2>
                <ul className="space-y-3.5 pt-2">
                  {[
                    'داگ واکرهای مورد اعتماد و امتیازدار',
                    'گزارش لحظه‌ای با عکس و موقعیت',
                    'برنامه‌ریزی منظم و انعطاف‌پذیر',
                    'لغو رایگان تا قبل از شروع سرویس',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[15px] font-semibold text-plum-900 dark:text-cream">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </RevealSection>

              <RevealSection className="lg:col-span-6">
                <InteractiveAppMockup variant="owner" />
              </RevealSection>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-14 sm:py-16 bg-[#fafbf9] dark:bg-plum-900/30">
          <TestimonialsCarousel
            title="آنچه صاحبان سگ می‌گویند"
            items={OWNER_TESTIMONIALS}
            variant="compact-top-stars"
          />
        </section>

        {/* 4-COLUMN STATS BAR */}
        <section className="py-10 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-6 rounded-[28px] border border-plum-800/8 bg-[#f4f5f2] px-6 py-8 md:grid-cols-4 dark:border-cream/10 dark:bg-plum-900/75">
              {OWNER_STATS.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-plum-800/66 dark:text-cream/68">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INTERACTIVE MEAL CALCULATOR */}
        <section id="meal-calculator" className="scroll-mt-20 py-14 sm:py-16 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col gap-1.5">
              <p className="text-sm font-bold text-coral-600 dark:text-coral">ابزار آزاد داگ اونرها</p>
              <h2 className="text-2xl font-extrabold text-plum-900 sm:text-3xl dark:text-cream">
                محاسبه‌گر تقریبی وعده‌ی غذایی
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCalculateMeal}
                noValidate
                className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 lg:col-span-7 dark:border-cream/12"
              >
                <div className="grid grid-cols-2 gap-2 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                  {([
                    { id: 'dog', label: 'سگ' },
                    { id: 'cat', label: 'گربه' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSpecies(opt.id);
                        setWeightText(opt.id === 'dog' ? '8' : '4');
                        setMealError(null);
                      }}
                      className={cn(
                        'min-h-[44px] rounded-full text-sm font-bold transition-colors cursor-pointer',
                        species === opt.id
                          ? 'bg-plum-900 text-white dark:bg-coral dark:text-plum-950'
                          : 'text-plum-800/70 dark:text-cream/70'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="owner-weight" className="block text-sm font-bold text-plum-900 dark:text-cream">
                      وزن (کیلوگرم)
                    </label>
                    <input
                      id="owner-weight"
                      type="text"
                      inputMode="decimal"
                      dir="ltr"
                      value={weightText}
                      onChange={(e) => {
                        setWeightText(e.target.value);
                        if (mealError) setMealError(null);
                      }}
                      className={cn(inputClass, 'text-start tabular-nums')}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="owner-kcal" className="block text-sm font-bold text-plum-900 dark:text-cream">
                      کالری در ۱۰۰ گرم
                    </label>
                    <input
                      id="owner-kcal"
                      type="text"
                      inputMode="numeric"
                      dir="ltr"
                      value={kcalText}
                      onChange={(e) => {
                        setKcalText(e.target.value);
                        if (mealError) setMealError(null);
                      }}
                      className={cn(inputClass, 'text-start tabular-nums')}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                  {([
                    { id: 'low', label: 'تحرک کم' },
                    { id: 'normal', label: 'معمولی' },
                    { id: 'high', label: 'پرتحرک' },
                  ] as const).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setActivity(a.id)}
                      className={cn(
                        'min-h-[44px] rounded-full text-xs font-bold transition-colors cursor-pointer',
                        activity === a.id
                          ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                          : 'text-plum-800/65 dark:text-cream/65'
                      )}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex min-h-[48px] cursor-pointer items-center justify-between rounded-2xl bg-cream-soft px-4 text-sm font-bold text-plum-900 dark:bg-plum-950 dark:text-cream">
                    <span>عقیم‌شده</span>
                    <input
                      type="checkbox"
                      checked={neutered}
                      onChange={(e) => setNeutered(e.target.checked)}
                      className="h-5 w-5 accent-mint-600"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-1 rounded-full bg-cream-soft p-1 dark:bg-plum-950">
                    {([2, 3] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setMealsPerDay(count)}
                        className={cn(
                          'min-h-[44px] rounded-full text-xs font-bold transition-colors cursor-pointer',
                          mealsPerDay === count
                            ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                            : 'text-plum-800/65 dark:text-cream/65'
                        )}
                      >
                        {toPersianDigits(count)} وعده
                      </button>
                    ))}
                  </div>
                </div>

                {mealError && (
                  <p
                    role="alert"
                    className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-xs font-bold text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                  >
                    {mealError}
                  </p>
                )}

                <div className="pt-1">
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto px-10">
                    <Utensils className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>محاسبه</span>
                  </Button>
                </div>
              </form>

              <div className="hopgo-card-surface rounded-3xl border border-plum-800/10 p-5 sm:p-6 space-y-4 lg:col-span-5 dark:border-cream/12">
                <div className="flex items-center gap-2">
                  <Utensils className="h-5 w-5 text-coral-600 dark:text-coral" aria-hidden="true" />
                  <h3 className="text-base font-extrabold text-plum-900 dark:text-cream">
                    نتیجه‌ی محاسبه ({mealResult ? (mealResult.species === 'dog' ? 'سگ' : 'گربه') : species === 'dog' ? 'سگ' : 'گربه'})
                  </h3>
                </div>

                {mealResult ? (
                  <div className="space-y-3">
                    <div className="rounded-2xl bg-mint-50 p-4 dark:bg-mint/15">
                      <p className="text-xs text-plum-800/70 dark:text-cream/70">
                        انرژی مورد نیاز روزانه ({toPersianDigits(mealResult.weightKg)} کیلوگرم)
                      </p>
                      <p className="mt-1 text-2xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                        {toPersianDigits(mealResult.dailyKcal)}{' '}
                        <span className="text-sm font-bold">کیلوکالری</span>
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-cream-soft p-3.5 dark:bg-plum-950">
                        <p className="text-xs text-plum-800/65 dark:text-cream/65">مجموع روزانه</p>
                        <p className="mt-1 text-xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                          {toPersianDigits(mealResult.dailyGrams)} گرم
                        </p>
                      </div>
                      <div className="rounded-2xl bg-cream-soft p-3.5 dark:bg-plum-950">
                        <p className="text-xs text-plum-800/65 dark:text-cream/65">
                          هر وعده ({toPersianDigits(mealResult.mealsPerDay)} وعده)
                        </p>
                        <p className="mt-1 text-xl font-extrabold tabular-nums text-coral-700 dark:text-coral">
                          {toPersianDigits(mealResult.perMealGrams)} گرم
                        </p>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-cream-soft/75 p-3.5 dark:bg-plum-950/75">
                      <p className="text-xs text-plum-800/65 dark:text-cream/65">آب تقریبی مورد نیاز روزانه</p>
                      <p className="mt-1 text-base font-extrabold tabular-nums text-mint-700 dark:text-mint-200">
                        حدود {toPersianDigits(mealResult.dailyWaterMl)} میلی‌لیتر
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-cream-soft/70 p-5 text-sm leading-7 text-plum-800/72 dark:bg-plum-950/70 dark:text-cream/72">
                    نوع حیوان (سگ یا گربه)، وزن، کالری غذا و میزان تحرک را انتخاب کرده و روی دکمه‌ی
                    <strong className="mx-1 font-extrabold text-plum-900 dark:text-cream">محاسبه</strong>
                    بزنید تا مقدار دقیق روزانه و هر وعده نمایش داده شود.
                  </div>
                )}

                <p className="rounded-2xl border border-coral/35 bg-coral-50/80 p-4 text-xs leading-7 text-plum-900 dark:border-coral/30 dark:bg-coral/12 dark:text-cream">
                  این محاسبه بر اساس فرمول استاندارد انرژی استراحت (RER) انجام می‌شود، صرفاً برآورد
                  اولیه است و جایگزین نظر یا تجویز دامپزشک نیست.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ 2-column grid matching pet_owner_517db605.png */}
        <section className="py-14 sm:py-16 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="mb-8 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                سوالات متداول
              </h2>
            </RevealSection>
            <FaqAccordion items={OWNER_FAQS} columns={2} />
          </div>
        </section>

        {/* SOFT CREAM BOTTOM CTA BANNER matching pet_owner_517db605.png */}
        <section className="py-14 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="relative overflow-hidden rounded-[28px] border border-plum-800/8 bg-[#f3f4ef] px-6 py-8 shadow-[var(--shadow-soft)] sm:px-10 sm:py-10 dark:border-cream/12 dark:bg-plum-900">
              <div className="grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-8 text-center md:text-start space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                    سگ تو بهترین مراقبت رو شایسته است.
                  </h2>
                  <p className="max-w-xl text-sm leading-7 text-plum-800/74 dark:text-cream/74">
                    همین حالا داگ واکر مورد اعتماد خود را پیدا کن و اولین قدم را برای آرامش خاطر
                    بردار.
                  </p>
                  <div className="pt-1">
                    <Link
                      to={user ? '/app/pets' : '/login'}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-coral-600 px-7 text-sm font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(255,122,26,0.65)] transition-colors hover:bg-coral-700"
                    >
                      <PawPrint className="h-4 w-4" aria-hidden="true" />
                      <span>{user ? 'رفتن به حیوانات من' : 'همین حالا مراقب پیدا کن'}</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
                <div className="md:col-span-4 flex justify-center md:justify-end">
                  <div className="h-36 w-36 overflow-hidden rounded-3xl bg-cream shadow-md sm:h-44 sm:w-44">
                    <img
                      src={MEDIA.corgiPortrait}
                      alt="سگ کورگی خوشحال"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}
