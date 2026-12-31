import { Activity, Dog, HeartPulse, Home, PawPrint } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/src/utils/cn';

const MOBILE_TABS = [
  { to: '/app', label: 'خانه', icon: Home, end: true },
  { to: '/app/pets', label: 'حیوانات', icon: PawPrint, end: false },
  { to: '/app/walks', label: 'هاپ‌گردی', icon: Dog, end: false },
  { to: '/app/activity', label: 'فعالیت', icon: Activity, end: false },
  { to: '/app/health', label: 'سلامت', icon: HeartPulse, end: false },
] as const;

export function DashboardBottomNav() {
  return (
    <nav
      aria-label="ناوبری پایین موبایل"
      className="fixed bottom-0 start-0 end-0 z-30 border-t border-plum-800/8 bg-white/95 backdrop-blur-md pb-safe shadow-[0_-8px_28px_-18px_rgba(10,59,46,0.16)] lg:hidden dark:border-cream/10 dark:bg-plum-950/95"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-2">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'group relative flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-bold transition-colors',
                  isActive
                    ? 'text-coral-600 dark:text-coral'
                    : 'text-plum-800/58 hover:text-plum-900 dark:text-cream/60 dark:hover:text-cream'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-7 w-11 items-center justify-center rounded-full transition-colors',
                      isActive
                        ? 'bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral'
                        : 'group-hover:bg-[#f4f6f2] dark:group-hover:bg-plum-900'
                    )}
                  >
                    <Icon
                      className={cn('h-4.5 w-4.5', isActive && 'stroke-[2.5]')}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="truncate leading-none">{tab.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
