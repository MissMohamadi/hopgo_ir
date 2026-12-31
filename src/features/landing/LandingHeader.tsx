import { ArrowLeft, Menu } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Button } from '@/src/components/Button';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { cn } from '@/src/utils/cn';

const NAV_LINKS = [
  { to: '/#how-it-works', label: 'چطور کار می‌کند؟', routeOnly: false, end: false },
  { to: '/owner', label: 'برای صاحبان سگ', routeOnly: true, end: false },
  { to: '/walker', label: 'برای مراقبین', routeOnly: true, end: false },
  { to: '/#why-hopgo', label: 'چرا هاپگو؟', routeOnly: false, end: false },
  { to: '/#faq', label: 'سوالات متداول', routeOnly: false, end: false },
] as const;

export function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleHashLink = (to: string) => {
    setMenuOpen(false);
    const [path, hash] = to.split('#');
    navigate(path || '/');
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-[74px] w-full border-b border-plum-800/8 bg-white/95 backdrop-blur-md pt-safe dark:border-cream/10 dark:bg-plum-950/92">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Brand mark */}
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center rounded-xl focus-visible:outline-offset-4 whitespace-nowrap shrink-0"
          aria-label="صفحه‌ی اصلی هاپگو"
        >
          <BrandLogo size="sm" />
        </Link>

        {/* Zone 2: Clean centered single-line typography nav links */}
        <nav aria-label="منوی اصلی" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((item) =>
            item.routeOnly ? (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-[44px] items-center border-b-2 text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0',
                    isActive
                      ? 'border-coral text-plum-900 dark:text-cream'
                      : 'border-transparent text-plum-800/78 hover:text-plum-900 hover:border-mint/50 dark:text-cream/78 dark:hover:text-cream'
                  )
                }
              >
                {item.label}
              </NavLink>
            ) : (
              <button
                key={item.to}
                type="button"
                onClick={() => handleHashLink(item.to)}
                className="inline-flex min-h-[44px] items-center border-b-2 border-transparent text-[14px] font-semibold text-plum-800/78 transition-colors hover:border-mint/50 hover:text-plum-900 whitespace-nowrap shrink-0 cursor-pointer dark:text-cream/78 dark:hover:text-cream"
              >
                {item.label}
              </button>
            )
          )}
        </nav>

        {/* Zone 3: Theme toggle + Login/Register pills */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          {!user && (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() => navigate('/login')}
                className="min-h-[40px] px-5 text-sm border-plum-800/14"
              >
                ورود
              </Button>
              <Button
                variant="mint"
                onClick={() => navigate('/login')}
                className="min-h-[40px] px-5 text-sm"
              >
                ثبت‌نام
              </Button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن منو"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-plum-800/12 bg-white text-plum-900 lg:hidden dark:border-cream/15 dark:bg-plum-900/70 dark:text-cream cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <BottomSheet
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="منوی هاپگو"
        description="دسترسی سریع به بخش‌ها و صفحات اصلی"
      >
        <nav aria-label="منوی موبایل" className="flex flex-col gap-1.5">
          {NAV_LINKS.map((item) =>
            item.routeOnly ? (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[48px] w-full items-center justify-between rounded-2xl px-4 text-base font-bold transition-colors',
                    isActive
                      ? 'bg-plum-900 text-white dark:bg-coral dark:text-plum-950'
                      : 'text-plum-900 hover:bg-plum-50 dark:text-cream dark:hover:bg-plum-800'
                  )
                }
              >
                <span>{item.label}</span>
                <ArrowLeft className="h-4 w-4 opacity-60" aria-hidden="true" />
              </NavLink>
            ) : (
              <button
                key={item.to}
                type="button"
                onClick={() => handleHashLink(item.to)}
                className="flex min-h-[48px] w-full items-center justify-between rounded-2xl px-4 text-base font-bold text-plum-900 transition-colors hover:bg-plum-50 dark:text-cream dark:hover:bg-plum-800 cursor-pointer"
              >
                <span>{item.label}</span>
                <ArrowLeft className="h-4 w-4 opacity-60" aria-hidden="true" />
              </button>
            )
          )}
        </nav>
        <div className="mt-5 flex flex-col gap-3">
          {!user && (
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                setMenuOpen(false);
                navigate('/login');
              }}
            >
              <span>ورود / ثبت‌نام</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          <PWAInstallButton className="w-full" />
        </div>
      </BottomSheet>
    </header>
  );
}
