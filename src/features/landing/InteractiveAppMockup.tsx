import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  PawPrint,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MEDIA } from '@/src/content/media';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

export type AppMockupVariant = 'home' | 'owner' | 'walker';

interface InteractiveAppMockupProps {
  variant?: AppMockupVariant;
  className?: string;
}

function PhoneFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-[300px]', className)}>
      <div className="rounded-[40px] border-[8px] border-[#111815] bg-[#111815] p-0.5 shadow-[0_28px_60px_-20px_rgba(10,59,46,0.28)] dark:border-plum-800">
        <div className="relative overflow-hidden rounded-[32px] bg-white text-plum-950 dark:bg-plum-950 dark:text-cream">
          {/* Dynamic notch bar */}
          <div
            className="flex items-center justify-between px-5 pt-2.5 pb-1 text-[10px] font-bold text-plum-900/75 dark:text-cream/75"
            dir="ltr"
          >
            <span>9:41</span>
            <span className="h-4 w-20 rounded-full bg-[#111815] dark:bg-plum-800" aria-hidden="true" />
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-3.5 rounded-[2px] border border-current" />
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function HomeVariant() {
  const [selectedTile, setSelectedTile] = useState<'walk' | 'safety' | 'privacy' | 'helpers'>('walk');

  const tiles = [
    { id: 'walk' as const, icon: PawPrint, label: 'هاپ‌گردی' },
    { id: 'safety' as const, icon: ShieldCheck, label: 'ایمنی' },
    { id: 'privacy' as const, icon: Lock, label: 'حریم' },
    { id: 'helpers' as const, icon: Users, label: 'همیارها' },
  ];

  const photoMap = {
    walk: {
      src: MEDIA.heroOwner,
      title: 'پیاده‌روی منظم و امن در پارک محله',
      sub: 'ثبت مسیر و گزارش پایان گردش',
    },
    safety: {
      src: MEDIA.caretakerPuppy,
      title: 'نکات رفتاری و حساسیت‌ها پیش از شروع',
      sub: 'بررسی دقیق پروفایل پت و همیار',
    },
    privacy: {
      src: MEDIA.womanHomeDog,
      title: 'نمایش مرحله‌ای آدرس و شماره تماس',
      sub: 'فقط پس از تایید نهایی توسط صاحب پت',
    },
    helpers: {
      src: MEDIA.heroWalker,
      title: 'انتخاب آزادانه از میان پیشنهادها',
      sub: 'هماهنگی شفاف با همیارهای محله',
    },
  }[selectedTile];

  return (
    <PhoneFrame>
      <div className="flex flex-col">
        <div className="flex items-center justify-between px-4 pt-2 pb-3">
          <div className="flex items-center gap-2.5">
            <img
              src={MEDIA.heroOwner}
              alt="تصویر پروفایل کاربر"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-full object-cover object-top ring-2 ring-coral/40 bg-mint-50"
            />
            <div className="leading-tight">
              <p className="text-[11px] font-extrabold text-plum-900 dark:text-cream">فضای کاربری هاپگو</p>
              <p className="text-[10px] text-plum-800/60 dark:text-cream/60">همه‌ی ابزارهای نگهداری</p>
            </div>
          </div>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cream text-plum-800 dark:bg-plum-900 dark:text-cream">
            <Bell className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 px-4">
          {tiles.map((t) => {
            const Icon = t.icon;
            const active = selectedTile === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTile(t.id)}
                aria-label={t.label}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-2xl py-2.5 transition-all cursor-pointer border',
                  active
                    ? 'bg-coral-50 text-coral-600 border-coral/35 dark:bg-plum-800 dark:text-coral'
                    : 'bg-cream/80 text-mint-700 border-transparent hover:bg-mint-50 dark:bg-plum-900/60 dark:text-mint-200'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="text-[9px] font-bold">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="px-4 pt-3">
          <div className="overflow-hidden rounded-2xl bg-cream dark:bg-plum-900">
            <img
              src={photoMap.src}
              alt={photoMap.title}
              referrerPolicy="no-referrer"
              className="h-36 w-full object-cover object-top"
            />
            <div className="p-3">
              <p className="text-xs font-extrabold text-plum-900 dark:text-cream">{photoMap.title}</p>
              <p className="mt-0.5 text-[10px] text-plum-800/65 dark:text-cream/65">{photoMap.sub}</p>
            </div>
          </div>
        </div>

        <div className="px-4 pt-3 pb-3">
          <div className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-coral text-white font-bold text-xs">
            <PawPrint className="h-4 w-4" aria-hidden="true" />
            <span>شروع هاپ‌گردی جدید</span>
          </div>
        </div>

        <div className="grid grid-cols-4 border-t border-plum-800/8 bg-white px-2 py-2.5 text-center dark:border-cream/10 dark:bg-plum-900">
          {[
            { icon: Home, label: 'خانه', active: true },
            { icon: PawPrint, label: 'حیوانات', active: false },
            { icon: CalendarDays, label: 'هاپ‌گردی', active: false },
            { icon: User, label: 'حساب', active: false },
          ].map((nav) => {
            const Icon = nav.icon;
            const classes = cn(
              'flex flex-col items-center gap-0.5 text-[9px] font-bold',
              nav.active ? 'text-coral-600 dark:text-coral' : 'text-plum-800/50 dark:text-cream/55'
            );
            return nav.label === 'خانه' ? (
              <Link key={nav.label} to="/" className={cn(classes, 'hover:opacity-80 transition-opacity')}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{nav.label}</span>
              </Link>
            ) : (
              <span key={nav.label} className={classes}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{nav.label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </PhoneFrame>
  );
}

/**
 * Matches pet_owner_517db605.png: clean greeting "سلام، نگار!", active walk card
 * with orange button, and an adjacent floating Walk Report card.
 */
function OwnerVariant() {
  const [tab, setTab] = useState<'today' | 'route'>('today');
  const prefersReduced = useReducedMotionSafe();

  return (
    <div className="relative mx-auto flex max-w-[440px] items-center justify-center lg:justify-start">
      <PhoneFrame className="mx-0 max-w-[270px] sm:max-w-[288px]">
        <div className="flex flex-col">
          {/* Greeting */}
          <div className="px-4 pt-3 pb-2 text-start">
            <p className="text-sm font-extrabold text-plum-900 dark:text-cream">سلام، نگار</p>
            <p className="text-[11px] font-medium text-plum-800/68 dark:text-cream/68">
              آماده‌ی پیاده‌روی امروز؟
            </p>
          </div>

          {/* Toggle tabs */}
          <div className="px-4 pb-2">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-cream-soft p-0.5 dark:bg-plum-900">
              <button
                type="button"
                onClick={() => setTab('today')}
                className={cn(
                  'min-h-[28px] rounded-full text-[10px] font-bold transition-colors cursor-pointer',
                  tab === 'today'
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 dark:text-cream/65'
                )}
              >
                رزرو امروز
              </button>
              <button
                type="button"
                onClick={() => setTab('route')}
                className={cn(
                  'min-h-[28px] rounded-full text-[10px] font-bold transition-colors cursor-pointer',
                  tab === 'route'
                    ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/65 dark:text-cream/65'
                )}
              >
                مسیر روی نقشه
              </button>
            </div>
          </div>

          <div className="min-h-[238px] px-4 py-2">
            <AnimatePresence mode="wait">
              {tab === 'today' ? (
                <motion.div
                  key="today"
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="rounded-2xl border border-plum-800/8 bg-white p-3 shadow-xs dark:border-cream/10 dark:bg-plum-900">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={MEDIA.heroOwner}
                        alt="پیاده‌روی در پارک"
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 shrink-0 rounded-xl object-cover object-top"
                      />
                      <div className="min-w-0 leading-snug">
                        <p className="truncate text-[11px] font-extrabold text-plum-900 dark:text-cream">
                          پیاده‌روی در پارک ملت
                        </p>
                        <p className="text-[10px] text-plum-800/65 dark:text-cream/65">
                          امروز، ساعت ۱۱:۰۰ صبح
                        </p>
                        <p className="mt-0.5 text-[10px] font-semibold text-mint-700 dark:text-mint-200">
                          همیار: رضا کریمی
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex h-8 w-full items-center justify-center rounded-full bg-coral text-[10px] font-extrabold text-white">
                      مشاهده جزئیات
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-2xl bg-cream/85 p-2.5 dark:bg-plum-900/75">
                    <img
                      src={MEDIA.corgiPortrait}
                      alt="لوکا"
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover object-top"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-bold text-plum-900 dark:text-cream">لوکا (کورگی)</p>
                      <p className="text-[10px] text-plum-800/60 dark:text-cream/60">یادآور آب و قلاده</p>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-mint-600 shrink-0" aria-hidden="true" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="route"
                  initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="rounded-2xl bg-mint-50 p-3 dark:bg-plum-900">
                    <div className="flex items-center justify-between text-[10px] font-bold text-plum-900 dark:text-cream">
                      <span>پیش‌نمایش مسیر گردش</span>
                      <Navigation className="h-3.5 w-3.5 text-mint-700 dark:text-mint-200" aria-hidden="true" />
                    </div>
                    <svg viewBox="0 0 240 90" className="mt-2 h-24 w-full" aria-hidden="true">
                      <rect width="240" height="90" rx="12" fill="rgba(115,141,110,0.08)" />
                      <path
                        d="M20 68 C65 18, 118 82, 165 32 C192 12, 212 38, 224 24"
                        stroke="#F28444"
                        strokeWidth="3.5"
                        strokeDasharray="6 6"
                        strokeLinecap="round"
                        fill="none"
                      />
                      <circle cx="20" cy="68" r="5.5" fill="#F28444" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx="224" cy="24" r="5.5" fill="#5B7456" stroke="#FFFFFF" strokeWidth="2" />
                    </svg>
                  </div>
                  <p className="rounded-2xl border border-plum-800/8 bg-white p-2.5 text-[10px] leading-5 text-plum-800/75 dark:border-cream/10 dark:bg-plum-900 dark:text-cream/75">
                    آدرس دقیق و شماره‌ی تماس تنها پس از تایید همیار نمایش داده می‌شوند.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-4 border-t border-plum-800/8 bg-white px-2 py-2.5 text-center dark:border-cream/10 dark:bg-plum-900">
            {[
              { icon: Home, label: 'خانه', active: true },
              { icon: CalendarDays, label: 'رزروها', active: false },
              { icon: MessageCircle, label: 'پیام‌ها', active: false },
              { icon: User, label: 'پروفایل', active: false },
            ].map((nav) => {
              const Icon = nav.icon;
              const classes = cn(
                'flex flex-col items-center gap-0.5 text-[9px] font-bold',
                nav.active ? 'text-mint-700 dark:text-mint-200' : 'text-plum-800/45 dark:text-cream/45'
              );
              return nav.label === 'خانه' ? (
                <Link key={nav.label} to="/" className={cn(classes, 'hover:opacity-80 transition-opacity')}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{nav.label}</span>
                </Link>
              ) : (
                <span key={nav.label} className={classes}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{nav.label}</span>
                </span>
              );
            })}
          </div>
        </div>
      </PhoneFrame>

      {/* Floating Walk Report mini-card matching pet_owner_517db605.png */}
      <div className="hidden sm:block absolute -end-2 bottom-16 w-[186px] rounded-2xl border border-plum-800/8 bg-white p-3 shadow-[var(--shadow-elevated)] dark:border-cream/12 dark:bg-plum-900">
        <p className="text-[11px] font-extrabold text-plum-900 dark:text-cream">گزارش پیاده‌روی</p>
        <div className="mt-2.5 flex items-center gap-2.5">
          <img
            src={MEDIA.caretakerPuppy}
            alt="گزارش گردش"
            referrerPolicy="no-referrer"
            className="h-12 w-12 shrink-0 rounded-xl object-cover object-top"
          />
          <div className="space-y-0.5 text-[10px] font-semibold text-plum-800/75 dark:text-cream/75 tabular-nums">
            <p className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-mint-600" aria-hidden="true" />
              <span>{toPersianDigits(45)} دقیقه</span>
            </p>
            <p className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-coral-600" aria-hidden="true" />
              <span>{toPersianDigits('3.2')} کیلومتر</span>
            </p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center gap-1 text-[10px] font-bold text-mint-700 dark:text-mint-200">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>تکمیل شد</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Matches pet_walker_abb68904.png: clean greeting "سلام، نیکا!", 2x2 KPI mini-tiles,
 * and "رزروهای امروز" booking row card.
 */
function WalkerVariant() {
  return (
    <PhoneFrame className="max-w-[270px]">
      <div className="flex flex-col bg-white dark:bg-plum-950">
        <div className="px-4 pt-3 pb-2 text-start">
          <p className="text-sm font-extrabold text-plum-900 dark:text-cream">سلام، نیکا!</p>
          <p className="text-[10px] text-plum-800/60 dark:text-cream/60">تاریخ امروز: شنبه · بهار ۱۴۰۵</p>
        </div>

        {/* 2x2 clean KPI summary grid matching reference phone */}
        <div className="grid grid-cols-2 gap-2 px-4 pt-1">
          <div className="rounded-2xl bg-cream/90 p-2.5 dark:bg-plum-900">
            <p className="text-[9px] text-plum-800/60 dark:text-cream/60">درآمد این هفته</p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-mint-700 dark:text-mint-200">
              {toPersianDigits('1.8')} م
            </p>
          </div>
          <div className="rounded-2xl bg-cream/90 p-2.5 dark:bg-plum-900">
            <p className="text-[9px] text-plum-800/60 dark:text-cream/60">درخواست جدید</p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-plum-900 dark:text-cream">
              {toPersianDigits(3)}
            </p>
          </div>
          <div className="rounded-2xl bg-cream/90 p-2.5 dark:bg-plum-900">
            <p className="text-[9px] text-plum-800/60 dark:text-cream/60">پیام‌های جدید</p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-plum-900 dark:text-cream">
              {toPersianDigits(1)}
            </p>
          </div>
          <div className="rounded-2xl bg-cream/90 p-2.5 dark:bg-plum-900">
            <p className="text-[9px] text-plum-800/60 dark:text-cream/60">رزروهای امروز</p>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-coral-600 dark:text-coral">
              {toPersianDigits(2)}
            </p>
          </div>
        </div>

        {/* Today's booking card */}
        <div className="px-4 pt-3 pb-3">
          <p className="mb-2 text-[11px] font-extrabold text-plum-900 dark:text-cream">رزروهای امروز</p>
          <div className="flex items-center gap-2.5 rounded-2xl border border-plum-800/8 bg-white p-2.5 shadow-xs dark:border-cream/10 dark:bg-plum-900">
            <img
              src={MEDIA.corgiPortrait}
              alt="پیاده‌روی با مکس"
              referrerPolicy="no-referrer"
              className="h-12 w-12 shrink-0 rounded-xl object-cover object-top"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[11px] font-extrabold text-plum-900 dark:text-cream">
                پیاده‌روی با مکس
              </p>
              <p className="mt-1 text-[10px] tabular-nums text-plum-800/60 dark:text-cream/60">
                ۰۸:۰۰ تا ۰۸:۴۵
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2.5 rounded-2xl bg-cream/70 p-2.5 dark:bg-plum-900/70">
            <img
              src={MEDIA.heroWalker}
              alt="پیاده‌روی عصرگاهی"
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-xl object-cover object-top"
            />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[11px] font-bold text-plum-900 dark:text-cream">
                گردش پارک سعادت‌آباد
              </p>
              <p className="mt-1 text-[10px] tabular-nums text-plum-800/60 dark:text-cream/60">
                ۱۷:۳۰ تا ۱۸:۳۰
              </p>
            </div>
          </div>
        </div>

        {/* Bottom nav */}
        <div className="grid grid-cols-4 border-t border-plum-800/8 bg-white px-2 py-2.5 text-center dark:border-cream/10 dark:bg-plum-900">
          {[
            { icon: Home, label: 'خانه', active: true },
            { icon: CalendarDays, label: 'رزروها', active: false },
            { icon: MessageCircle, label: 'پیام‌ها', active: false },
            { icon: User, label: 'حساب', active: false },
          ].map((nav) => {
            const Icon = nav.icon;
            const classes = cn(
              'flex flex-col items-center gap-0.5 text-[9px] font-bold',
              nav.active ? 'text-mint-700 dark:text-mint-200' : 'text-plum-800/45 dark:text-cream/45'
            );
            return nav.label === 'خانه' ? (
              <Link key={nav.label} to="/" className={cn(classes, 'hover:opacity-80 transition-opacity')}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{nav.label}</span>
              </Link>
            ) : (
              <span key={nav.label} className={classes}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{nav.label}</span>
              </span>
            );
          })}
        </div>
      </div>
    </PhoneFrame>
  );
}

export function InteractiveAppMockup({ variant = 'home', className }: InteractiveAppMockupProps) {
  if (variant === 'owner') return <OwnerVariant />;
  if (variant === 'walker') return <WalkerVariant />;
  return (
    <div className={className}>
      <HomeVariant />
    </div>
  );
}
