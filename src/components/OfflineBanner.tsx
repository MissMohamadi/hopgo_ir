import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/src/hooks/useOnlineStatus';

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 start-4 end-4 z-40 mx-auto flex max-w-md items-center justify-center gap-2 rounded-2xl bg-plum-900 px-4 py-3 text-sm font-medium text-cream shadow-xl border border-coral/40 dark:bg-plum-800"
    >
      <WifiOff className="h-4 w-4 text-coral shrink-0" aria-hidden="true" />
      <span>اتصال اینترنت قطع است؛ نسخه‌ی ذخیره‌شده نمایش داده می‌شود.</span>
    </div>
  );
}
