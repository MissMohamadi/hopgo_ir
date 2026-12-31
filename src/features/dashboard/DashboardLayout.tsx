import { motion } from 'motion/react';
import {
  Activity,
  Dog,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  PawPrint,
  Settings,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { NovaCodeCredit } from '@/src/components/NovaCodeCredit';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { DashboardBottomNav } from '@/src/features/dashboard/DashboardBottomNav';
import { useReducedMotionSafe } from '@/src/hooks/useReducedMotionSafe';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

const SIDEBAR_ITEMS = [
  { to: '/app', label: 'داشبورد', icon: LayoutDashboard, end: true },
  { to: '/app/pets', label: 'حیوانات من', icon: PawPrint, end: false },
  { to: '/app/walks', label: 'هاپ‌گردی', icon: Dog, end: false },
  { to: '/app/activity', label: 'فعالیت', icon: Activity, end: false },
  { to: '/app/health', label: 'سلامت و مراقبت', icon: HeartPulse, end: false },
  { to: '/app/settings', label: 'تنظیمات', icon: Settings, end: false },
] as const;

const PAGE_TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
  { match: (p) => p === '/app', title: 'هاپگو' },
  { match: (p) => p.startsWith('/app/pets'), title: 'حیوانات من' },
  { match: (p) => p.startsWith('/app/walks'), title: 'هاپ‌گردی' },
  { match: (p) => p.startsWith('/app/activity'), title: 'فعالیت' },
  { match: (p) => p.startsWith('/app/health'), title: 'سلامت و مراقبت' },
  { match: (p) => p.startsWith('/app/settings'), title: 'تنظیمات' },
];

export function DashboardLayout() {
  const { user, signOut, updateProfile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotionSafe();

  const currentTitle =
    PAGE_TITLES.find((entry) => entry.match(location.pathname))?.title ?? 'داشبورد';

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const handleToggleMode = async () => {
    if (!user) return;
    await updateProfile({
      activeMode: user.activeMode === 'owner' ? 'helper' : 'owner',
    });
  };

  const userInitial = (user?.displayName?.trim() || 'ه').charAt(0);

  return (
    <div className="min-h-[100dvh] bg-[#f8f9f6] text-plum-950 dark:bg-plum-950 dark:text-cream">
      {/* Desktop Right Sidebar (start side in RTL) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:start-0 lg:flex lg:w-72 lg:flex-col lg:border-e lg:border-plum-800/8 lg:bg-white dark:lg:border-cream/10 dark:lg:bg-plum-900/85 dark:lg:backdrop-blur-md">
        <div className="flex h-20 items-center justify-between px-6 border-b border-plum-800/6 dark:border-cream/8">
          <Link to="/" aria-label="صفحه‌ی اصلی هاپگو" className="transition-opacity hover:opacity-85">
            <BrandLogo size="sm" />
          </Link>
        </div>

        {/* Role switch */}
        {user && (
          <div className="px-5 pt-5">
            <div
              role="group"
              aria-label="جابه‌جایی حالت کاربری"
              className="grid grid-cols-2 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-950/90"
            >
              <button
                type="button"
                onClick={() => {
                  if (user.activeMode !== 'owner') void handleToggleMode();
                }}
                className={cn(
                  'min-h-[40px] rounded-full text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer',
                  user.activeMode === 'owner'
                    ? 'bg-white text-plum-900 shadow-[var(--shadow-soft)] dark:bg-plum-800 dark:text-cream'
                    : 'text-plum-800/62 hover:text-plum-900 dark:text-cream/62 dark:hover:text-cream'
                )}
              >
                صاحب پت
              </button>
              <button
                type="button"
                onClick={() => {
                  if (user.activeMode !== 'helper') void handleToggleMode();
                }}
                className={cn(
                  'min-h-[40px] rounded-full text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer',
                  user.activeMode === 'helper'
                    ? 'bg-mint-600 text-white shadow-[0_8px_18px_-8px_rgba(91,116,86,0.65)] dark:bg-mint dark:text-plum-950'
                    : 'text-plum-800/62 hover:text-plum-900 dark:text-cream/62 dark:hover:text-cream'
                )}
              >
                همیار
              </button>
            </div>
          </div>
        )}

        <nav aria-label="ناوبری داشبورد" className="flex-1 space-y-1.5 px-4 py-5 overflow-y-auto">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[48px] items-center gap-3 rounded-full px-4 text-[14px] font-bold whitespace-nowrap transition-all',
                    isActive
                      ? 'bg-plum-900 text-white shadow-[0_10px_22px_-12px_rgba(10,59,46,0.6)] dark:bg-coral dark:text-plum-950'
                      : 'text-plum-800/72 hover:bg-[#f4f6f2] hover:text-plum-900 dark:text-cream/74 dark:hover:bg-plum-800/65 dark:hover:text-cream'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors',
                        isActive
                          ? 'bg-white/15 text-white dark:bg-plum-950/15 dark:text-plum-950'
                          : 'bg-[#f4f6f2] text-mint-700 dark:bg-plum-800/80 dark:text-mint-200'
                      )}
                    >
                      <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-plum-800/6 p-5 space-y-3 dark:border-cream/8">
          {user && (
            <div className="flex items-center justify-between gap-2.5 rounded-2xl bg-[#f4f6f2] p-3 dark:bg-plum-950/75">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-plum-900 text-sm font-extrabold text-white dark:bg-mint dark:text-plum-950">
                  {userInitial}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-plum-900 dark:text-cream">
                    {user.displayName || 'کاربر هاپگو'}
                  </p>
                  <p
                    dir="ltr"
                    className="truncate text-start text-xs font-medium tabular-nums text-plum-800/60 dark:text-cream/60"
                  >
                    {toPersianDigits(user.phone)}
                  </p>
                </div>
              </div>
              <ThemeToggle className="h-9 w-9 rounded-full shrink-0" />
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-plum-800/12 bg-white text-sm font-bold text-plum-800 transition-colors hover:bg-coral-50 hover:text-coral-700 hover:border-coral/35 dark:border-cream/15 dark:bg-plum-900/70 dark:text-cream dark:hover:bg-coral/15 dark:hover:text-coral cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:ps-72 flex min-h-[100dvh] flex-col">
        {/* Compact Mobile Top App Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-plum-800/8 bg-white/95 px-4 backdrop-blur-md lg:hidden pt-safe dark:border-cream/10 dark:bg-plum-950/92">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link to="/" aria-label="صفحه‌ی اصلی هاپگو" className="shrink-0">
              <BrandLogo size="sm" showWordmark={false} />
            </Link>
            <h1 className="truncate text-base font-extrabold text-plum-900 dark:text-cream">
              {location.pathname === '/app' ? (
                <Link to="/" className="hover:opacity-80 transition-opacity">
                  {currentTitle}
                </Link>
              ) : (
                currentTitle
              )}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <ThemeToggle className="h-10 w-10 rounded-full" />
            <Link
              to="/app/settings"
              aria-label="تنظیمات"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-plum-800/10 bg-white text-plum-800 transition-colors hover:bg-[#f4f6f2] dark:border-cream/15 dark:bg-plum-900 dark:text-cream dark:hover:bg-plum-800"
            >
              <Settings className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </main>

        <footer className="mt-auto w-full border-t border-plum-800/8 px-4 py-5 pb-24 text-center text-xs text-plum-800/58 sm:px-6 lg:px-8 lg:pb-6 dark:border-cream/10 dark:text-cream/60">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-1.5">
            <p>© ۱۴۰۵ هاپگو. تمامی حقوق محفوظ است.</p>
            <p>
              <NovaCodeCredit />
            </p>
          </div>
        </footer>
      </div>

      {/* Fixed Mobile Bottom Tab Bar */}
      <DashboardBottomNav />
    </div>
  );
}
