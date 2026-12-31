import { motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Headphones,
  Heart,
  Lock,
  PawPrint,
  Search,
  ShieldCheck,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { ContactSheet } from '@/src/components/ContactSheet';
import { RevealSection } from '@/src/components/RevealSection';
import { MEDIA } from '@/src/content/media';
import { FaqAccordion } from '@/src/features/landing/FaqAccordion';
import { DashboardBottomNav } from '@/src/features/dashboard/DashboardBottomNav';
import { LandingFooter } from '@/src/features/landing/LandingFooter';
import { LandingHeader } from '@/src/features/landing/LandingHeader';
import {
  TestimonialsCarousel,
  type TestimonialItem,
} from '@/src/features/landing/TestimonialsCarousel';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { toPersianDigits } from '@/src/utils/format';

const TRUST_HIGHLIGHTS = [
  {
    icon: Heart,
    title: '۳,۰۰۰+ مراقبت موفق',
    description: 'به ما اعتماد کرده‌اند',
    accent: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    icon: Lock,
    title: 'پرداخت امن و مطمئن',
    description: 'با حفاظت از اطلاعات شما',
    accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    icon: ShieldCheck,
    title: 'مراقبین تأیید شده',
    description: 'تمامی مراقبین بررسی شده‌اند',
    accent: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    icon: Star,
    title: '۴.۹ از ۵',
    description: 'میانگین امتیاز کاربران',
    accent: 'bg-amber-50 text-amber-500 dark:bg-amber-500/20 dark:text-amber-300',
    fillIcon: true,
  },
] as const;

const HOW_IT_WORKS_STEPS = [
  {
    number: '۱',
    icon: Search,
    title: 'جستجو و انتخاب',
    description: 'مکان و زمان مورد نظر خود را وارد کنید و بهترین مراقب‌ها را ببینید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
  {
    number: '۲',
    icon: CalendarCheck,
    title: 'رزرو و پرداخت',
    description: 'مراقب دلخواه خود را انتخاب کنید و به‌صورت امن و شفاف هماهنگ شوید.',
    iconBg: 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral',
  },
  {
    number: '۳',
    icon: Heart,
    title: 'مراقبت با آرامش',
    description: 'سگت در بهترین دست‌هاست. از گزارش‌ها و عکس‌های مسیر مطلع بمانید.',
    iconBg: 'bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200',
  },
] as const;

const WHY_HOPGO_ITEMS = [
  { icon: PawPrint, title: 'مراقبین محلی و آموزش‌دیده' },
  { icon: Headphones, title: 'پشتیبانی ۲۴/۷ در کنار شما' },
  { icon: ClipboardCheck, title: 'گزارش‌های روزانه با عکس و مسیر' },
  { icon: ShieldCheck, title: 'بیمه و تضمین رضایت' },
] as const;

const HOME_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'h-1',
    name: 'سارا',
    role: 'مراقب هاپگو',
    rating: 5,
    quote: 'به عنوان مراقب، هاپگو به من کمک کرد درآمد خوبی داشته باشم و کارم را دوست داشته باشم.',
    avatar: MEDIA.caretakerPuppy,
  },
  {
    id: 'h-2',
    name: 'علی و رکس',
    rating: 5,
    quote: 'بهترین تجربه‌ای که داشتم! مراقب ما فوق‌العاده بود و سگم عاشقش شد.',
    avatar: MEDIA.heroOwner,
  },
  {
    id: 'h-3',
    name: 'مریم و توتی',
    rating: 5,
    quote: 'هاپگو به من آرامش خاطر داد. هر روز عکس و خبر از سگم دریافت می‌کردم.',
    avatar: MEDIA.womanHomeDog,
  },
  {
    id: 'h-4',
    name: 'نگار و لوکا',
    rating: 4.9,
    quote: 'رابط کاربری بسیار ساده و تاریخ شمسی کار را برای برنامه‌ریزی هفتگی فوق‌العاده راحت کرده.',
    avatar: MEDIA.heroLanding,
  },
];

const HOME_STATS = [
  { icon: Heart, value: '+۳,۰۰۰', label: 'مراقبت‌های موفق', iconClass: 'text-coral-600 dark:text-coral' },
  { icon: Users, value: '+۱,۰۰۰', label: 'داگ واکرهای فعال', iconClass: 'text-mint-700 dark:text-mint-200' },
  { icon: UserCheck, value: '+۳,۰۰۰', label: 'رزرو موفق', iconClass: 'text-mint-700 dark:text-mint-200' },
  { icon: Globe, value: '+۱۵', label: 'شهر تحت پوشش', iconClass: 'text-plum-700 dark:text-cream/80' },
] as const;

export default function LandingPage() {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotionSafe();
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <div id="top" className="min-h-[100dvh] w-full overflow-x-clip bg-white pb-16 text-plum-950 lg:pb-0 dark:bg-plum-950 dark:text-cream">
      <LandingHeader />

      <main>
        {/* HERO — airy split matching index_74994c44.png */}
        <section className="hopgo-mesh-light relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5">
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-extrabold leading-[1.22] tracking-tight text-plum-900 dark:text-cream">
                    مراقبتی مطمئن
                    <br />
                    <span className="inline-flex items-center gap-2">
                      <span>برای سگت،</span>
                      <Heart className="h-6 w-6 fill-coral text-coral shrink-0" aria-hidden="true" />
                    </span>{' '}
                    هر زمان که نیاز داری
                  </h1>

                  <p className="mt-4 max-w-md text-base leading-8 text-plum-800/74 dark:text-cream/74">
                    بهترین مراقبین محلی و تأیید شده، آماده‌اند تا از سگت مثل خانواده‌ی خودشان
                    مراقبت کنند.
                  </p>

                  <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => navigate('/owner')}
                      className="w-full sm:w-auto px-7"
                    >
                      پیدا کردن مراقب
                    </Button>
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={() => navigate('/walker')}
                      className="w-full sm:w-auto px-6"
                    >
                      <PawPrint className="h-4.5 w-4.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>همین حالا مراقب شو</span>
                    </Button>
                  </div>
                </motion.div>
              </div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7"
              >
                <div className="relative overflow-hidden rounded-[32px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/6 dark:ring-cream/12">
                  <img
                    src={MEDIA.heroLanding}
                    alt="خانم در حال پیاده‌روی با سگ گلدن رتریور کنار نرده‌ی سفید در خیابان آفتابی"
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover object-top"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 4 TRUST HIGHLIGHT CARDS (overlapping below hero) */}
        <section className="relative z-10 -mt-9 pb-12 sm:-mt-11 sm:pb-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_HIGHLIGHTS.map((item, idx) => {
                const Icon = item.icon;
                const fill = 'fillIcon' in item && item.fillIcon;
                return (
                  <RevealSection key={item.title} delay={0.04 * idx}>
                    <article className="hopgo-card-surface flex h-full items-center gap-3.5 rounded-2xl border border-plum-800/8 px-5 py-4.5 dark:border-cream/10">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.accent}`}>
                        <Icon className={`h-5 w-5 ${fill ? 'fill-current' : ''}`} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-extrabold tabular-nums text-plum-900 dark:text-cream">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-plum-800/66 dark:text-cream/68">
                          {item.description}
                        </p>
                      </div>
                    </article>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS — 3-step horizontal flow with dashed arrows */}
        <section id="how-it-works" className="scroll-mt-20 py-14 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <RevealSection className="text-center">
              <h2 className="text-[clamp(1.75rem,3.4vw,2.45rem)] font-extrabold text-plum-900 dark:text-cream">
                چطور کار می‌کند؟
              </h2>
            </RevealSection>

            <div className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-11 start-[21%] end-[21%] hidden md:block hopgo-step-connector"
              />
              {HOW_IT_WORKS_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealSection key={step.title} delay={0.07 * idx}>
                    <div className="relative flex flex-col items-center text-center">
                      <div
                        className={`relative z-10 flex h-22 w-22 items-center justify-center rounded-full border-4 border-white shadow-[var(--shadow-soft)] dark:border-plum-950 ${step.iconBg}`}
                      >
                        <Icon className="h-9 w-9" aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 text-lg font-extrabold text-plum-900 dark:text-cream">
                        {step.number}. {step.title}
                      </h3>
                      <p className="mt-2 max-w-[260px] text-sm leading-7 text-plum-800/70 dark:text-cream/70">
                        {step.description}
                      </p>
                    </div>
                  </RevealSection>
                );
              })}
            </div>
          </div>
        </section>

        {/* WHY HOPGO — Asymmetric 4-Photo Collage + Benefits */}
        <section id="why-hopgo" className="scroll-mt-20 py-14 sm:py-20 bg-[#f8f9f6] dark:bg-plum-900/35">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <RevealSection className="lg:col-span-5">
                <h2 className="text-[clamp(1.75rem,3.4vw,2.45rem)] font-extrabold leading-[1.28] text-plum-900 dark:text-cream">
                  چرا هاپگو؟
                </h2>
                <p className="mt-3 max-w-md text-sm leading-8 text-plum-800/74 sm:text-[15px] dark:text-cream/74">
                  ما تکنولوژی را با عشق به حیوانات ترکیب کرده‌ایم تا تجربه‌ای امن، ساده و شفاف
                  برای همه بسازیم.
                </p>

                <ul className="mt-7 space-y-4">
                  {WHY_HOPGO_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.title} className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-mint-700 shadow-xs ring-1 ring-plum-800/8 dark:bg-plum-900 dark:text-mint-200 dark:ring-cream/10">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="text-[15px] font-bold text-plum-900 dark:text-cream">
                          {item.title}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </RevealSection>

              {/* Asymmetric 4-photo collage matching index_74994c44.png */}
              <RevealSection delay={0.08} className="lg:col-span-7">
                <div className="relative grid grid-cols-12 gap-3.5">
                  <div className="col-span-7 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src={MEDIA.caretakerPuppy}
                      alt="مراقب در حال در آغوش گرفتن سگ خانگی"
                      referrerPolicy="no-referrer"
                      className="h-52 sm:h-60 w-full object-cover object-top"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src={MEDIA.heroWalker}
                      alt="پیاده‌روی گروهی با سگ‌ها در پارک"
                      referrerPolicy="no-referrer"
                      className="h-52 sm:h-60 w-full object-cover object-top"
                    />
                  </div>
                  <div className="col-span-5 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src={MEDIA.womanHomeDog}
                      alt="لحظه‌ای آرام در خانه کنار سگ"
                      referrerPolicy="no-referrer"
                      className="h-44 sm:h-52 w-full object-cover object-top"
                    />
                  </div>
                  <div className="col-span-7 overflow-hidden rounded-3xl bg-cream-soft shadow-[var(--shadow-soft)]">
                    <img
                      src={MEDIA.heroOwner}
                      alt="پیاده‌روی روزانه با سگ گلدن در پارک"
                      referrerPolicy="no-referrer"
                      className="h-44 sm:h-52 w-full object-cover object-top"
                    />
                  </div>

                  {/* Floating daily report card */}
                  <div className="absolute -bottom-3 end-4 rounded-2xl border border-plum-800/8 bg-white/96 px-4 py-3 shadow-[var(--shadow-elevated)] backdrop-blur-sm dark:border-cream/12 dark:bg-plum-900/95">
                    <p className="text-xs font-extrabold text-plum-900 dark:text-cream">گزارش روزانه</p>
                    <p className="mt-0.5 text-[11px] text-plum-800/62 dark:text-cream/65">
                      عکس، ویدیو و به‌روزرسانی
                    </p>
                  </div>
                </div>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* DUAL SPLIT CARDS: FOR WALKERS & FOR OWNERS matching index_74994c44.png */}
        <section className="py-16 sm:py-20 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid gap-6 lg:grid-cols-2 items-stretch">
              {/* For Walkers */}
              <RevealSection>
                <article className="grid h-full overflow-hidden rounded-[28px] border border-plum-800/8 bg-[#f3f4f1] shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
                  <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                    <div>
                      <h2 className="text-2xl font-extrabold text-plum-900 dark:text-cream">
                        برای مراقبین
                      </h2>
                      <ul className="mt-4 space-y-2.5 text-sm text-plum-800/80 dark:text-cream/80">
                        {[
                          'درآمد انعطاف‌پذیر و عالی',
                          'انتخاب زمان و مکان دلخواه',
                          'پشتیبانی و بیمه کامل',
                          'پیوستن به جامعه‌ای از عاشقان حیوانات',
                        ].map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-6">
                      <Link
                        to="/walker"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-mint-600 px-5 text-sm font-bold text-white transition-colors hover:bg-mint-700 dark:bg-mint dark:text-plum-950"
                      >
                        <span>ورود به صفحه‌ی مراقبین</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                  <div className="sm:col-span-5 bg-cream-soft">
                    <img
                      src={MEDIA.caretakerPuppy}
                      alt="مراقب خوشحال در کنار سگ خانگی"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover object-top sm:h-full"
                    />
                  </div>
                </article>
              </RevealSection>

              {/* For Owners */}
              <RevealSection delay={0.07}>
                <article className="grid h-full overflow-hidden rounded-[28px] border border-plum-800/8 bg-[#f3f4f1] shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
                  <div className="flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                    <div>
                      <h2 className="text-2xl font-extrabold text-plum-900 dark:text-cream">
                        برای صاحبان سگ
                      </h2>
                      <ul className="mt-4 space-y-2.5 text-sm text-plum-800/80 dark:text-cream/80">
                        {[
                          'دسترسی به مراقبین مورد اعتماد در نزدیکی شما',
                          'رزرو آسان و سریع',
                          'گزارش‌ها و به‌روزرسانی‌های منظم',
                          'آرامش خاطر در هر سفر و برنامه',
                        ].map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-coral-600 dark:text-coral" aria-hidden="true" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-6">
                      <Link
                        to="/owner"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-coral-600 px-5 text-sm font-bold text-white transition-colors hover:bg-coral-700 dark:bg-coral dark:text-plum-950"
                      >
                        <span>ورود به صفحه‌ی صاحبان سگ</span>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                  <div className="sm:col-span-5 bg-cream-soft">
                    <img
                      src={MEDIA.corgiPortrait}
                      alt="سگ کورگی خوشحال"
                      referrerPolicy="no-referrer"
                      className="h-56 w-full object-cover object-top sm:h-full"
                    />
                  </div>
                </article>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-14 sm:py-18 bg-[#fafbf9] dark:bg-plum-900/30">
          <TestimonialsCarousel
            title="مراقبان و صاحبان سگ‌ها چه می‌گویند؟"
            items={HOME_TESTIMONIALS}
          />
        </section>

        {/* 4-COLUMN STATS BAR */}
        <section className="py-10 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-6 rounded-[28px] border border-plum-800/8 bg-[#f4f5f2] px-6 py-8 md:grid-cols-4 dark:border-cream/10 dark:bg-plum-900/75">
              {HOME_STATS.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex flex-col items-center text-center">
                    <Icon className={`h-6 w-6 ${stat.iconClass}`} aria-hidden="true" />
                    <p className="mt-2.5 text-2xl sm:text-3xl font-extrabold tabular-nums text-plum-900 dark:text-cream">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-plum-800/66 dark:text-cream/68">
                      {stat.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ + CORGI SUPPORT CARD matching index_74994c44.png */}
        <section id="faq" className="scroll-mt-20 py-14 sm:py-18 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <RevealSection className="lg:col-span-7">
                <h2 className="mb-5 text-2xl sm:text-3xl font-extrabold text-plum-900 dark:text-cream">
                  سوالات متداول
                </h2>
                <FaqAccordion columns={1} />
              </RevealSection>

              <RevealSection delay={0.07} className="lg:col-span-5">
                <div className="grid overflow-hidden rounded-[28px] border border-plum-800/8 bg-[#f4f5f2] shadow-[var(--shadow-soft)] sm:grid-cols-12 dark:border-cream/12 dark:bg-plum-900/75">
                  <div className="sm:col-span-5 bg-cream-soft">
                    <img
                      src={MEDIA.corgiPortrait}
                      alt="سگ کورگی خوشحال در بخش پشتیبانی"
                      referrerPolicy="no-referrer"
                      className="h-52 w-full object-cover object-top sm:h-full"
                    />
                  </div>
                  <div className="flex flex-col items-center justify-center p-6 text-center sm:col-span-7">
                    <h3 className="text-xl font-extrabold text-plum-900 dark:text-cream">
                      هنوز سوالی دارید؟
                    </h3>
                    <p className="mt-2 text-xs leading-6 text-plum-800/70 dark:text-cream/70">
                      پشتیبانی ما همیشه در کنار شماست تا پاسخ همه‌ی پرسش‌ها را دریافت کنید.
                    </p>
                    <Button
                      variant="secondary"
                      onClick={() => setContactOpen(true)}
                      className="mt-5 px-6"
                    >
                      <Headphones className="h-4 w-4 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                      <span>تماس با ما</span>
                    </Button>
                  </div>
                </div>
                <p className="mt-3 text-center text-[11px] text-plum-800/50 dark:text-cream/50">
                  میانگین زمان پاسخ‌گویی کمتر از {toPersianDigits(15)} دقیقه
                </p>
              </RevealSection>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH WARM ORANGE CTA BANNER matching index_74994c44.png */}
        <section className="pb-16 pt-2 bg-white dark:bg-plum-950">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="hopgo-orange-banner relative overflow-hidden rounded-[28px] px-6 py-8 text-white shadow-[var(--shadow-elevated)] sm:px-10 sm:py-9">
              {/* Subtle heart decorative line art */}
              <Heart
                aria-hidden="true"
                className="pointer-events-none absolute -end-8 -top-6 h-40 w-40 stroke-[1] text-white/18"
              />
              <div className="relative z-10 grid items-center gap-6 md:grid-cols-12">
                <div className="md:col-span-7 text-center md:text-start">
                  <h2 className="text-2xl font-extrabold leading-snug text-white sm:text-3xl">
                    آماده‌اید بهترین مراقبت را تجربه کنید؟
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-white/92 sm:text-[15px]">
                    به خانواده‌ی هاپگو بپیوندید و اولین مراقبت مطمئن برای دوست پشمالوتان را رزرو
                    کنید.
                  </p>
                </div>
                <div className="md:col-span-5 flex flex-wrap items-center justify-center gap-4 md:justify-end">
                  <div className="hidden sm:block h-24 w-24 overflow-hidden rounded-2xl border-2 border-white/45 shadow-md">
                    <img
                      src={MEDIA.corgiPortrait}
                      alt="سگ کورگی خوشحال"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <Link
                    to="/login"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-extrabold text-coral-700 shadow-md transition-colors hover:bg-cream whitespace-nowrap"
                  >
                    <span>به لیست انتظار بپیوندید</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <LandingFooter />
      <DashboardBottomNav />
      <ContactSheet open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
