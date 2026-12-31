import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/src/features/theme/ThemeProvider';
import { cn } from '@/src/utils/cn';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'فعال کردن تم روشن' : 'فعال کردن تم تاریک'}
      title={isDark ? 'تم روشن' : 'تم تاریک'}
      className={cn(
        'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-plum-800/12 bg-white/80 text-plum-800 transition-colors hover:bg-plum-50 active:scale-95 dark:border-cream/15 dark:bg-plum-900/70 dark:text-cream dark:hover:bg-plum-800 cursor-pointer',
        className
      )}
    >
      {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
