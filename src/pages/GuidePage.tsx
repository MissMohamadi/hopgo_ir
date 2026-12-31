import { motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ClipboardCheck,
  Copy,
  Headphones,
  HeartPulse,
  Mail,
  MapPin,
  PawPrint,
  Phone,
  ShieldCheck,
  UserCheck,
  Utensils,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { RevealSection } from '@/src/components/RevealSection';
import { HOPGO_CONTACT_EMAIL, HOPGO_CONTACT_PHONE } from '@/src/content/contact';
import { MEDIA } from '@/src/content/media';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';

type GuideRole = 'owner' | 'walker';

const OWNER_GUIDE_STEPS = [
  {
    number: '۱',
    icon: PawPrint,
    title: 'ساخت حساب و ثبت پرونده‌ی پت',
    description:
      'پس از ورود به هاپگو، مشخصات سگ یا گربه‌ی خود شامل نام، نژاد، وزن و نکات رفتاری یا حساسیت‌ها را در بخش «حیوانات» ثبت کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarCheck,
    title: 'انتخاب سرویس و ثبت درخواست',
    description:
      'در صفحه‌ی صاحبان سگ یا داشبورد، محله، نوع سرویس، مدت پیاده‌روی و تاریخ شمسی دلخواهتان را انتخاب کنید تا کد پیگیری ثبت شود.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ShieldCheck,
    title: 'تأیید همیار و هماهنگی امن',
    description:
      'تا قبل از تأیید نهایی شما فقط محدوده‌ی تقریبی نمایش داده می‌شود. پس از انتخاب همیار، اطلاعات تماس و جزئیات دقیق هماهنگ می‌شود.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۴',
    icon: HeartPulse,
    title: 'پیگیری گزارش، سلامت و تغذیه',
    description:
      'گزارش‌های پیاده‌روی را دریافت کنید و از یادآورهای واکسن، دارو، وزن و محاسبه‌گر غذای روزانه برای مراقبت بهتر کمک بگیرید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
] as const;

const WALKER_GUIDE_STEPS = [
  {
    number: '۱',
    icon: UserCheck,
    title: 'ثبت‌نام و تکمیل پروفایل همیار',
    description:
      'با شماره موبایل و حساب گوگل وارد شوید، حالت داشبورد را روی «همیار» قرار دهید و معرفی کوتاه و تجربه‌ی مراقبتی خود را بنویسید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: MapPin,
    title: 'تعیین محله‌های تحت پوشش',
    description:
      'محله‌ها و بازه‌های زمانی که امکان فعالیت دارید را مشخص کنید تا درخواست‌های نزدیک به شما در دسترستان باشند.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: ClipboardCheck,
    title: 'بررسی نکات ایمنی و ارسال پیشنهاد',
    description:
      'پیش از پذیرش هر درخواست، نکات رفتاری و حساسیت‌های سگ و مبلغ پیشنهادی را دقیق بررسی کرده و هماهنگی را نهایی کنید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۴',
    icon: Wallet,
    title: 'انجام گردش، گزارش و تسویه',
    description:
      'در طول گردش نکات ایمنی و قلاده را رعایت کنید، گزارش پایان پیاده‌روی را برای صاحب پت ارسال کرده و پس از اتمام تسویه را دریافت کنید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
] as const;

const QUICK_LINKS = [
  {
    icon: Utensils,
    title: 'محاسبه‌گر غذا',
    description: 'برآورد مقدار تقریبی غذای روزانه و هر وعده بر اساس وزن و تحرک.',
    to: '/owner#meal-calculator',
  },
  {
    icon: Wallet,
    title: 'برآورد درآمد',
    description: 'محاسبه‌ی تقریبی درآمد ماهانه داگ واکرها بر اساس برنامه‌ی هفتگی.',
    to: '/walker#income-estimator',
  },
  {
    icon: Headphones,
    title: 'سوالات متداول',
    description: 'پاسخ سریع به پرسش‌های عمومی، صاحبان سگ و داگ واکرها.',
    to: '/faq',
  },
] as const;

export default function GuidePage() {
  const prefersReduced = useReducedMotionSafe();
  const [role, setRole] = useState<GuideRole>('owner');
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const handleCopy = async (value: string, field: 'phone' | 'email') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const steps = role === 'owner' ? OWNER_GUIDE_STEPS : WALKER_GUIDE_STEPS;

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* Hero */}
        <section className="hopgo-mesh-light overflow-hidden pt-10 pb-14 sm:pt-14 sm:pb-18">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                >
                  <p className="text-sm font-bold text-mint-700 dark:text-mint-200">
                    راهنمای گام‌به‌گام
                  </p>
                  <h1 className="mt-2.5 text-[clamp(2rem,4.2vw,3.1rem)] font-extrabold leading-[1.24] text-plum-900 dark:text-cream text-balance">
                    راهنمای استفاده از هاپگو
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-8 text-plum-800/76 dark:text-cream/76">
                    چه صاحب سگ یا گربه باشید و چه بخواهید به‌عنوان داگ واکر فعالیت کنید، در این
                    صفحه مراحل شروع کار و استفاده‌ی ایمن از امکانات هاپگو را به زبان ساده مرور کنید.
                  </p>

                  {/* Role selector tabs */}
                  <div
                    role="tablist"
                    aria-label="انتخاب نقش برای نمایش راهنما"
                    className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-plum-800/10 bg-white p-1.5 shadow-[var(--shadow-soft)] dark:border-cream/15 dark:bg-plum-900"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={role === 'owner'}
                      onClick={() => setRole('owner')}
                      className={cn(
                        'min-h-[42px] rounded-full px-5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        role === 'owner'
                          ? 'bg-coral-600 text-white'
                          : 'text-plum-800/72 hover:text-plum-900 dark:text-cream/72 dark:hover:text-cream'
                      )}
                    >
                      راهنمای صاحبان سگ
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={role === 'walker'}
                      onClick={() => setRole('walker')}
                      className={cn(
                        'min-h-[42px] rounded-full px-5 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        role === 'walker'
                          ? 'bg-mint-600 text-white dark:bg-mint dark:text-plum-950'
                          : 'text-plum-800/72 hover:text-plum-900 dark:text-cream/72 dark:hover:text-cream'
                      )}
                    >
                      راهنمای داگ واکرها
                    </button>
                  </div>
                </motion.div>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6"
              >
                <div className="overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/6 dark:ring-cream/12">
                  <img
                    src={role === 'owner' ? MEDIA.heroOwner : MEDIA.heroWalker}
                    alt={
                      role === 'owner'
                        ? 'راهنمای پیاده‌روی و رزرو برای صاحبان سگ'
                        : 'راهنمای فعالیت و مراقبت برای داگ واکرها'
                    }
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Steps Grid */}
        <section className="py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                  {role === 'owner'
                    ? '۴ قدم ساده برای صاحبان پت'
                    : '۴ قدم ساده برای شروع همیاری'}
                </h2>
                <p className="mt-2 text-sm text-plum-800/70 dark:text-cream/70">
                  {role === 'owner'
                    ? 'از ساخت پرونده‌ی حیوان خانگی تا دریافت گزارش کامل پیاده‌روی.'
                    : 'از تکمیل پروفایل تا دریافت درخواست‌های نزدیک و تسویه‌ی شفاف.'}
                </p>
              </div>
              <Link
                to={role === 'owner' ? '/owner' : '/walker'}
                className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-bold text-coral-700 hover:text-coral-800 whitespace-nowrap shrink-0 dark:text-coral"
              >
                <span>{role === 'owner' ? 'ورود به صفحه‌ی صاحبان سگ' : 'ورود به صفحه‌ی داگ واکرها'}</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </RevealSection>

            <div className="grid gap-6 md:grid-cols-2">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealSection key={`${role}-${step.number}`} delay={0.04 * idx}>
                    <article className="flex h-full gap-4 rounded-[28px] border border-plum-800/8 bg-[#f8f9f6] p-6 sm:p-7 dark:border-cream/10 dark:bg-plum-900/65">
                      <span
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl ${step.iconBg}`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="space-y-2">
                        <h3 className="text-lg font-extrabold text-plum-900 dark:text-cream">
                          {step.number}. {step.title}
                        </h3>
                        <p className="text-sm leading-7 text-plum-800/74 dark:text-cream/74">
                          {step.description}
                        </p>
                      </div>
                    </article>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* Quick Tools */}
        <section className="py-12 sm:py-16 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="mb-8">
              <h2 className="text-2xl font-extrabold text-plum-900 dark:text-cream">
                ابزارها و بخش‌های پرکاربرد
              </h2>
            </RevealSection>
            <div className="grid gap-5 md:grid-cols-3">
              {QUICK_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.to}
                    className="group flex flex-col justify-between rounded-[28px] border border-plum-800/8 bg-white p-6 shadow-[var(--shadow-soft)] transition-colors hover:border-mint/45 dark:border-cream/12 dark:bg-plum-900/80"
                  >
                    <div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-extrabold text-plum-900 dark:text-cream">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-plum-800/70 dark:text-cream/70">
                        {item.description}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-mint-700 group-hover:text-coral-700 dark:text-mint-200 dark:group-hover:text-coral">
                      <span>مشاهده</span>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Support Phone Section */}
        <section className="py-14 sm:py-16 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="rounded-[32px] border border-plum-800/8 bg-[#f4f5f2] p-6 shadow-[var(--shadow-soft)] sm:p-10 dark:border-cream/12 dark:bg-plum-900/75">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6 space-y-2.5">
                  <p className="text-sm font-bold text-coral-600 dark:text-coral">پشتیبانی مستقیم</p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                    نیاز به راهنمایی بیشتر دارید؟
                  </h2>
                  <p className="text-sm leading-8 text-plum-800/74 dark:text-cream/74">
                    در صورت بروز هرگونه سوال در مراحل ثبت‌نام، رزرو یا هماهنگی هاپ‌گردی، مستقیماً
                    با تیم پشتیبانی ما تماس بگیرید.
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-3.5">
                  <div className="flex flex-col justify-between gap-3 rounded-[24px] border border-plum-800/8 bg-white p-4 sm:flex-row sm:items-center sm:px-5 dark:border-cream/10 dark:bg-plum-950">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                        <Phone className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                          شماره تماس پشتیبانی
                        </p>
                        <a
                          href={`tel:${HOPGO_CONTACT_PHONE}`}
                          dir="ltr"
                          className="inline-block select-all text-lg font-extrabold tracking-wide tabular-nums text-plum-900 hover:text-coral-700 dark:text-cream dark:hover:text-coral"
                        >
                          {HOPGO_CONTACT_PHONE}
                        </a>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => void handleCopy(HOPGO_CONTACT_PHONE, 'phone')}
                      className="w-full sm:w-auto shrink-0"
                    >
                      {copiedField === 'phone' ? (
                        <>
                          <Check className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>کپی شماره</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex flex-col justify-between gap-3 rounded-[24px] border border-plum-800/8 bg-white p-4 sm:flex-row sm:items-center sm:px-5 dark:border-cream/10 dark:bg-plum-950">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                        <Mail className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">
                          ایمیل پشتیبانی
                        </p>
                        <p
                          dir="ltr"
                          className="select-all text-lg font-extrabold tracking-tight text-plum-900 dark:text-cream"
                        >
                          {HOPGO_CONTACT_EMAIL}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => void handleCopy(HOPGO_CONTACT_EMAIL, 'email')}
                      className="w-full sm:w-auto shrink-0"
                    >
                      {copiedField === 'email' ? (
                        <>
                          <Check className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                          <span>کپی شد</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>کپی ایمیل</span>
                        </>
                      )}
                    </Button>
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
