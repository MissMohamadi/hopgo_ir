import {
  ArrowLeft,
  Bell,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Headphones,
  MapPin,
  MessageCircle,
  PawPrint,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Umbrella,
  UserCheck,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { RevealSection } from '@/src/components/RevealSection';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { checkPhoneRegistered } from '@/src/lib/firebase';
import { WALKER_FAQS } from '@/src/content/faqs';
import { FaqAccordion } from '@/src/features/landing/FaqAccordion';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import {
  TestimonialsCarousel,
  type TestimonialItem,
} from '@/src/features/landing/TestimonialsCarousel';
import {
  formatToman,
  isValidIranMobile,
  normalizeIranMobile,
  toPersianDigits,
} from '@/src/utils/format';

const WALKER_PILLARS = [
  {
    icon: Headphones,
    title: 'پشتیبانی سریع',
    description: 'تیم پشتیبانی ما همیشه کنار شماست.',
  },
  {
    icon: CalendarDays,
    title: 'رزرو آسان',
    description: 'مشتریان نزدیک خود را پیدا کنید و با چند کلیک رزرو بگیرید.',
  },
  {
    icon: Umbrella,
    title: 'بیمه و پوشش مسئولیت',
    description: 'شما تحت پوشش بیمه در تمام خدمات هستید.',
  },
  {
    icon: ShieldCheck,
    title: 'احراز هویت دقیق',
    description: 'اطمینان مشتریان با بررسی هویت و سوابق شما.',
  },
] as const;

const WALKER_STEPS = [
  {
    number: '۱',
    icon: UserCheck,
    title: 'ثبت نام',
    description: 'ثبت‌نام رایگان و تکمیل پروفایل خود در چند دقیقه.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarDays,
    title: 'دریافت درخواست',
    description: 'درخواست‌های مشتریان نزدیک را دریافت و بررسی کنید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ClipboardCheck,
    title: 'مراقبت و کسب درآمد',
    description: 'مراقبت کنید، امتیاز بگیرید و درآمد خود را افزایش دهید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const WALKER_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'w-1',
    name: 'نازنین امیری',
    rating: 4.8,
    quote: 'بهترین پلتفرمی که تا حالا برای داگ واکرها دیدم.',
    avatar: MEDIA.heroWalker,
  },
  {
    id: 'w-2',
    name: 'میلاد کریمی',
    rating: 5,
    quote: 'پشتیبانی فوق‌العاده و پرداخت‌ها همیشه به‌موقع هستند.',
    avatar: MEDIA.heroOwner,
  },
  {
    id: 'w-3',
    name: 'سارا محمدی',
    rating: 4.9,
    quote: 'هاپگو به من آزادی کار و درآمد عالی رو با چیزی که عاشقشم داده!',
    avatar: MEDIA.caretakerPuppy,
  },
];

const WALKER_STATS = [
  { value: '+۲۰م', label: 'پرداخت به داگ واکرها' },
  { value: '۹۸٪', label: 'رضایت مشتریان' },
  { value: '+۳,۰۰۰', label: 'مراقبت موفق' },
  { value: '+۱,۰۰۰', label: 'داگ واکرهای فعال' },
] as const;

export default function DogWalkerPage() {
  const { user, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [areaFilter, setAreaFilter] = useState(() => searchParams.get('area') ?? '');
  const [maxDuration, setMaxDuration] = useState<number | undefined>(() => {
    const raw = Number(searchParams.get('duration'));
    return raw === 30 || raw === 45 || raw === 60 ? raw : undefined;
  });

  const [walksPerDay, setWalksPerDay] = useState(2);
  const [daysPerWeek, setDaysPerWeek] = useState(5);
  const [ratePerWalk, setRatePerWalk] = useState(1800000);
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [authStep, setAuthStep] = useState<'prompt' | 'phone' | 'google'>('prompt');
  const [phoneInput, setPhoneInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [checkingMember, setCheckingMember] = useState(false);
  const [isReturningMember, setIsReturningMember] = useState(false);

  const normalizedPhone = normalizeIranMobile(phoneInput);

  const openAuthModal = () => {
    setAuthStep('prompt');
    setAuthError(null);
    setIsReturningMember(false);
    setAuthPromptOpen(true);
  };

  const closeAuthModal = () => {
    if (googleLoading || checkingMember) return;
    setAuthPromptOpen(false);
    setAuthStep('prompt');
    setAuthError(null);
    setIsReturningMember(false);
  };

  const handlePhoneSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidIranMobile(normalizedPhone)) {
      setAuthError('لطفاً یک شماره‌ی موبایل معتبر ۱۱ رقمی با شروع ۰۹ وارد کنید.');
      return;
    }
    setAuthError(null);
    setCheckingMember(true);
    const registered = await checkPhoneRegistered(normalizedPhone);
    setIsReturningMember(registered);
    setCheckingMember(false);
    setAuthStep('google');
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle(normalizedPhone, 'helper');
    setGoogleLoading(false);

    if (!res.ok) {
      setAuthError(res.message);
      return;
    }

    setAuthPromptOpen(false);
    setAuthStep('prompt');
    setPhoneInput('');
    navigate('/app/walks');
  };

  useEffect(() => {
    const nextArea = searchParams.get('area');
    if (nextArea !== null) setAreaFilter(nextArea);
    const rawDuration = Number(searchParams.get('duration'));
    if (rawDuration === 30 || rawDuration === 45 || rawDuration === 60) {
      setMaxDuration(rawDuration);
    }
  }, [searchParams]);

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

  const weeklyToman = walksPerDay * daysPerWeek * ratePerWalk;
  const estimatedMonthlyToman = weeklyToman * 4;

  const chartPoints = useMemo(() => {
    const maxVal = Math.max(estimatedMonthlyToman, 1);
    const coords = [1, 2, 3, 4].map((wk, idx) => {
      const val = weeklyToman * wk;
      const x = 18 + idx * 70;
      const y = 96 - (val / maxVal) * 70;
      return { x, y, wk };
    });
    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
    const areaPath = `${linePath} L${coords[3].x} 102 L${coords[0].x} 102 Z`;
    return { coords, linePath, areaPath };
  }, [weeklyToman, estimatedMonthlyToman]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    openAuthModal();
  };

  return (
    <div className="min-h-[100dvh] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — matching pet_walker_abb68904.png */}
        <section className="hopgo-mesh-light pt-8 pb-14 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-5">
                <h1 className="text-[clamp(2.1rem,4.4vw,3.25rem)] font-extrabold leading-[1.24] text-plum-900 dark:text-cream">
                  مراقبت از سگ‌ها را به یک درآمد منعطف تبدیل کن.
                </h1>
                <p className="max-w-md text-base leading-8 text-plum-800/74 dark:text-cream/74">
                  برنامه‌ی کاری خودت را انتخاب کن، هر زمان که بخواهی کار کن و به جامعه‌ی مطمئن و
                  تأیید شده داگ واکرها و پت سیترهای هاپگو بپیوند.
                </p>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => (user ? openAuthModal() : navigate('/login?role=helper'))}
                    className="w-full sm:w-auto"
                  >
                    <PawPrint className="h-4.5 w-4.5" aria-hidden="true" />
                    <span>{user ? 'ورود به پنل همیار' : 'ثبت‌نام به عنوان داگ واکر'}</span>
                  </Button>
                </div>
              </div>

              {/* Walker hero photo with 4 floating trust/earnings cards */}
              <div className="lg:col-span-7">
                <div className="relative">
                  <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/6 dark:ring-cream/12">
                    <img
                      src={MEDIA.heroWalker}
                      alt="همیار پیاده‌روی همراه سه سگ خوشحال در پارک آفتابی"
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>

                  <div className="hidden sm:flex flex-col gap-2.5 absolute top-5 end-4 w-[184px]">
                    {[
                      {
                        icon: Wallet,
                        title: 'درآمد این هفته',
                        sub: formatToman(6400000),
                        accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
                        fill: false,
                      },
                      {
                        icon: Star,
                        title: 'امتیاز کاربران',
                        sub: '۴.۹ از ۵',
                        accent: 'bg-amber-50 text-amber-500 dark:bg-amber-500/20 dark:text-amber-300',
                        fill: true,
                      },
                      {
                        icon: ShieldCheck,
                        title: 'پرداخت امن',
                        sub: 'و به‌موقع',
                        accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
                        fill: false,
                      },
                      {
                        icon: UserCheck,
                        title: 'مراقب تأیید شده',
                        sub: 'انتخاب آزاد محله',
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
                            <p className="truncate text-[10px] text-plum-800/60 dark:text-cream/60">
                              {badge.title}
                            </p>
                            <p className="truncate text-[11px] font-extrabold tabular-nums text-plum-900 dark:text-cream">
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

            {/* Overlapping search filter bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 grid gap-3 rounded-3xl border border-plum-800/10 bg-white p-3 shadow-[var(--shadow-elevated)] md:grid-cols-12 md:items-center md:rounded-full md:p-2 md:ps-5 dark:border-cream/15 dark:bg-plum-900"
            >
              <div className="flex items-center gap-2.5 px-2 md:col-span-6">
                <MapPin className="h-5 w-5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="walker-hero-area" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    موقعیت مکانی
                  </label>
                  <input
                    id="walker-hero-area"
                    type="text"
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    placeholder="کجا می‌توانی مراقبت کنی؟"
                    className="w-full bg-transparent text-sm font-bold text-plum-900 placeholder:text-plum-800/45 focus:outline-none dark:text-cream"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 px-2 md:col-span-4 md:border-s md:border-plum-800/10 md:ps-4 dark:md:border-cream/10">
                <Clock className="h-5 w-5 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="walker-hero-duration" className="block text-[10px] font-bold text-plum-800/55 dark:text-cream/55">
                    نوع خدمات / مدت
                  </label>
                  <select
                    id="walker-hero-duration"
                    value={maxDuration ?? ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setMaxDuration(val === 30 || val === 45 || val === 60 ? val : undefined);
                    }}
                    className="w-full bg-transparent text-sm font-bold text-plum-900 focus:outline-none dark:bg-plum-900 dark:text-cream"
                  >
                    <option value="">همه‌ی مدت‌ها</option>
                    <option value="30">تا {toPersianDigits(30)} دقیقه</option>
                    <option value="45">تا {toPersianDigits(45)} دقیقه</option>
                    <option value="60">تا {toPersianDigits(60)} دقیقه</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <Button type="submit" variant="mint" className="h-12 w-full">
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>جستجو</span>
                </Button>
              </div>
            </form>
          </div>
        </section>

        {/* WHY HOPGO — 4 circular sage icon row */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.7rem,3.2vw,2.35rem)] font-extrabold text-plum-900 dark:text-cream">
                چرا هاپگو؟
              </h2>
            </RevealSection>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WALKER_PILLARS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <RevealSection key={item.title} delay={0.05 * idx}>
                    <div className="flex flex-col items-center text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-mint-50 text-mint-700 shadow-xs dark:bg-plum-900 dark:text-mint-200">
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-plum-900 dark:text-cream">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                        {item.description}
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
              {WALKER_STEPS.map((step, idx) => {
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

        {/* 3-COLUMN HIGHLIGHT ROW matching pet_walker_abb68904.png */}
        <section id="income-estimator" className="scroll-mt-20 py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              {/* Col 1: Dedicated Walker App Mockup + features */}
              <div className="lg:col-span-4 space-y-5">
                <div className="text-center lg:text-start">
                  <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                    اپلیکیشن مخصوص داگ واکرها
                  </h2>
                  <p className="mt-1 text-xs text-plum-800/65 dark:text-cream/65">
                    همه چیز برای مدیریت بهتر کار شما در یک اپلیکیشن
                  </p>
                </div>
                <div className="mx-auto w-full max-w-[310px] rounded-[34px] border-[7px] border-[#1f2926] bg-[#1f2926] shadow-[0_24px_55px_-20px_rgba(10,59,46,0.38)] dark:border-plum-800 dark:bg-plum-800">
                  <div className="overflow-hidden rounded-[27px] bg-white">
                    <img
                      src={`${import.meta.env.BASE_URL}assets/aistudio/3d01a4d5-e673-4f21-961b-ffe3de688bfb.png_ec751480.jpeg`}
                      alt="تصویر اپلیکیشن مخصوص داگ واکرهای هاپگو"
                      className="block h-auto w-full object-cover"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {[
                    { icon: CalendarDays, label: 'مدیریت رزروها' },
                    { icon: Clock, label: 'تقویم کاری' },
                    { icon: MessageCircle, label: 'پیام با مشتریان' },
                    { icon: Bell, label: 'اعلان‌های لحظه‌ای' },
                  ].map((f) => {
                    const Icon = f.icon;
                    return (
                      <div
                        key={f.label}
                        className="flex items-center gap-2 rounded-2xl border border-plum-800/8 bg-[#f8f9f6] px-3 py-2 text-xs font-bold text-plum-900 dark:border-cream/10 dark:bg-plum-900 dark:text-cream"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                        <span className="truncate">{f.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Col 2: Walker Benefits Checklist */}
              <div className="lg:col-span-3 space-y-5 lg:pt-12">
                <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                  مزایای هاپگو برای شما
                </h2>
                <ul className="space-y-4 text-sm font-medium text-plum-800/85 dark:text-cream/85">
                  {[
                    'برنامه‌ی کاری کاملاً منعطف',
                    'انتخاب مشتریان دلخواه',
                    'پرداخت امن و سریع',
                    'ساخت اعتبار و دریافت امتیاز',
                    'ابزارهای حرفه‌ای مدیریت کار',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 3: Interactive Income Estimator + SVG Chart */}
              <div className="lg:col-span-5 hopgo-card-surface rounded-[28px] border border-plum-800/10 p-6 space-y-5 dark:border-cream/12">
                <div>
                  <h2 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                    درآمد شما، در دستان شما
                  </h2>
                  <p className="mt-1 text-xs text-plum-800/65 dark:text-cream/65">
                    میانگین برآورد درآمد داگ واکرهای فعال بر اساس زمان‌بندی شما
                  </p>
                </div>

                <div className="rounded-2xl bg-[#f4f6f2] p-4 dark:bg-plum-950">
                  <p className="text-xs font-bold text-mint-700 dark:text-mint-200">
                    برآورد تقریبی ماهانه
                  </p>
                  <p className="mt-1 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                    {formatToman(estimatedMonthlyToman)}
                  </p>

                  <div dir="ltr" className="mt-3">
                    <svg viewBox="0 0 260 116" className="h-28 w-full" aria-label="نمودار برآورد درآمد ۴ هفته">
                      <defs>
                        <linearGradient id="walker-income-fill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#738D6E" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#738D6E" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <line x1="12" y1="102" x2="248" y2="102" stroke="rgba(10,59,46,0.12)" strokeWidth="1" />
                      <path d={chartPoints.areaPath} fill="url(#walker-income-fill)" />
                      <path
                        d={chartPoints.linePath}
                        stroke="#5B7456"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                      />
                      {chartPoints.coords.map((p) => (
                        <g key={p.wk}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#F28444" stroke="#FFFFFF" strokeWidth="2" />
                          <text
                            x={p.x}
                            y="113"
                            textAnchor="middle"
                            fontSize="9"
                            className="fill-plum-800/60 dark:fill-cream/60"
                          >
                            W{p.wk}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="walks-day">تعداد هاپ‌گردی در روز</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {toPersianDigits(walksPerDay)} گردش
                      </span>
                    </div>
                    <input
                      id="walks-day"
                      type="range"
                      min={1}
                      max={6}
                      value={walksPerDay}
                      onChange={(e) => setWalksPerDay(Number(e.target.value))}
                      className="w-full accent-coral-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="days-week">روزهای فعالیت در هفته</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {toPersianDigits(daysPerWeek)} روز
                      </span>
                    </div>
                    <input
                      id="days-week"
                      type="range"
                      min={1}
                      max={7}
                      value={daysPerWeek}
                      onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                      className="w-full accent-mint-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-plum-900 dark:text-cream">
                      <label htmlFor="rate-walk">مبلغ پیشنهادی هر گردش</label>
                      <span className="tabular-nums text-coral-700 dark:text-coral">
                        {formatToman(ratePerWalk)}
                      </span>
                    </div>
                    <input
                      id="rate-walk"
                      type="range"
                      min={800000}
                      max={4000000}
                      step={100000}
                      value={ratePerWalk}
                      onChange={(e) => setRatePerWalk(Number(e.target.value))}
                      className="w-full accent-plum-900 dark:accent-coral"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-14 sm:py-16 bg-[#fafbf9] dark:bg-plum-900/30">
          <TestimonialsCarousel
            title="داگ واکرهای ما چه می‌گویند"
            items={WALKER_TESTIMONIALS}
          />
        </section>

        {/* 4-COLUMN STATS BAR */}
        <section className="py-10 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-6 rounded-[28px] border border-plum-800/8 bg-[#f4f5f2] px-6 py-8 md:grid-cols-4 dark:border-cream/10 dark:bg-plum-900/75">
              {WALKER_STATS.map((stat) => (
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

        {/* FAQ 2-column grid matching pet_walker_abb68904.png */}
        <section className="py-12 sm:py-16 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="mb-8 text-center">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                سوالات متداول
              </h2>
            </RevealSection>
            <FaqAccordion items={WALKER_FAQS} columns={2} />
          </div>
        </section>

      </main>

      <LandingFooter />

      <AnimatePresence>
        {authPromptOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="walker-auth-dialog-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAuthModal}
              className="fixed inset-0 bg-plum-950/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md rounded-3xl border border-plum-800/10 bg-white p-6 shadow-[var(--shadow-elevated)] dark:border-cream/15 dark:bg-plum-900"
            >
              <button
                type="button"
                onClick={closeAuthModal}
                disabled={googleLoading}
                aria-label="بستن پیام"
                className="absolute top-4 end-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-plum-800/60 transition-colors hover:bg-plum-50 hover:text-plum-900 cursor-pointer disabled:opacity-40 dark:text-cream/70 dark:hover:bg-plum-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>

              {authStep === 'prompt' && (
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                    <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <h3
                    id="walker-auth-dialog-title"
                    className="mt-4 text-lg font-extrabold text-plum-900 dark:text-cream"
                  >
                    برای استفاده از این سرویس لازم است وارد شوید
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                    برای مشاهده و پذیرش درخواست‌های مراقبت در محدوده‌ی انتخابی خود، لطفاً وارد
                    حساب کاربری شوید یا ثبت‌نام کنید.
                  </p>

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      variant="primary"
                      className="w-full sm:flex-1"
                      onClick={() => {
                        setAuthError(null);
                        setAuthStep('phone');
                      }}
                    >
                      <span>ورود / ثبت‌نام</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="secondary"
                      className="w-full sm:w-auto"
                      onClick={closeAuthModal}
                    >
                      بستن
                    </Button>
                  </div>
                </div>
              )}

              {authStep === 'phone' && (
                <form onSubmit={handlePhoneSubmit} noValidate>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                    <Smartphone className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <h3
                    id="walker-auth-dialog-title"
                    className="mt-4 text-lg font-extrabold text-plum-900 dark:text-cream"
                  >
                    شماره موبایل خود را وارد کنید
                  </h3>
                  <p className="mt-1.5 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                    برای بررسی وضعیت عضویت، لطفاً شماره موبایل ۱۱ رقمی خود را وارد نمایید.
                  </p>

                  <div className="mt-4 space-y-1.5">
                    <label
                      htmlFor="walker-modal-phone"
                      className="block text-xs font-bold text-plum-900 dark:text-cream"
                    >
                      شماره موبایل
                    </label>
                    <input
                      id="walker-modal-phone"
                      type="tel"
                      dir="ltr"
                      inputMode="tel"
                      autoComplete="tel"
                      autoFocus
                      placeholder="09123456789"
                      value={phoneInput}
                      onChange={(e) => {
                        setPhoneInput(e.target.value);
                        if (authError) setAuthError(null);
                      }}
                      className="min-h-[50px] w-full rounded-2xl border border-plum-800/18 bg-white px-4 text-start text-base font-bold tracking-wider tabular-nums text-plum-950 placeholder:font-normal placeholder:tracking-normal placeholder:text-plum-800/35 focus:border-coral focus:outline-none dark:border-cream/18 dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/35"
                    />
                    <div className="flex items-center justify-between text-xs text-plum-800/60 dark:text-cream/60">
                      <span>الگو: ۰۹xxxxxxxxx</span>
                      <span className="tabular-nums">
                        {toPersianDigits(normalizedPhone.length)} از {toPersianDigits(11)} رقم
                      </span>
                    </div>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="mt-3 rounded-2xl border border-coral-600/35 bg-coral-50 px-3.5 py-2.5 text-xs font-bold leading-6 text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                    >
                      {authError}
                    </p>
                  )}

                  <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={checkingMember}
                      className="w-full sm:flex-1"
                    >
                      <span>{checkingMember ? 'در حال بررسی...' : 'ادامه'}</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={checkingMember}
                      className="w-full sm:w-auto"
                      onClick={() => {
                        setAuthError(null);
                        setAuthStep('prompt');
                      }}
                    >
                      بازگشت
                    </Button>
                  </div>
                </form>
              )}

              {authStep === 'google' && (
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                    <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                  </div>

                  <h3
                    id="walker-auth-dialog-title"
                    className="mt-4 text-lg font-extrabold text-plum-900 dark:text-cream"
                  >
                    {isReturningMember ? 'ورود به حساب کاربری' : 'شما هنوز عضو نشده‌اید'}
                  </h3>

                  <div className="mt-3 rounded-2xl border border-coral-600/25 bg-coral-50/80 px-4 py-3 text-sm font-medium leading-7 text-plum-900 dark:border-coral/30 dark:bg-coral/12 dark:text-cream">
                    {isReturningMember
                      ? 'برای ورود، فیلترشکن خود را روشن کرده و با حساب گوگل خود وارد شوید.'
                      : 'برای عضویت، فیلترشکن خود را روشن کرده و وارد حساب گوگل شوید.'}
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded-xl bg-[#f4f6f2] px-3.5 py-2 text-xs dark:bg-plum-950">
                    <span className="font-bold tabular-nums text-plum-900 dark:text-cream" dir="ltr">
                      {toPersianDigits(normalizedPhone)}
                    </span>
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={() => {
                        setAuthError(null);
                        setAuthStep('phone');
                      }}
                      className="font-bold text-mint-700 hover:text-mint-800 cursor-pointer disabled:opacity-40 dark:text-mint-200"
                    >
                      ویرایش شماره
                    </button>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="mt-3 rounded-2xl border border-coral-600/35 bg-coral-50 px-3.5 py-2.5 text-xs font-bold leading-6 text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                    >
                      {authError}
                    </p>
                  )}

                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={() => void handleGoogleSignIn()}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-full border border-plum-800/15 bg-white px-5 text-sm font-extrabold text-plum-900 shadow-xs transition-colors hover:bg-[#f8f9f6] cursor-pointer disabled:opacity-60 dark:border-cream/20 dark:bg-plum-950 dark:text-cream dark:hover:bg-plum-800"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      <span>{googleLoading ? 'در حال اتصال به گوگل...' : 'ورود با حساب گوگل'}</span>
                    </button>

                    <Button
                      type="button"
                      variant="secondary"
                      disabled={googleLoading}
                      className="w-full"
                      onClick={closeAuthModal}
                    >
                      بستن
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
