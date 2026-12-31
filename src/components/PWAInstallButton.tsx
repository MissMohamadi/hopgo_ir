import { Download, Share } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { usePWAInstall } from '@/src/hooks/usePWAInstall';
import { cn } from '@/src/utils/cn';

interface PWAInstallButtonProps {
  className?: string;
  label?: string;
}

export function PWAInstallButton({ className, label = 'نصب اپلیکیشن' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <Button
        variant="secondary"
        onClick={() => {
          void install();
        }}
        className={cn(className)}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </Button>
    );
  }

  if (isIOS) {
    return (
      <>
        <Button variant="secondary" onClick={() => setShowIOSGuide(true)} className={cn(className)}>
          <Share className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </Button>

        <BottomSheet
          open={showIOSGuide}
          onClose={() => setShowIOSGuide(false)}
          title="نصب هاپگو در آیفون و آیپد"
          description="با افزودن هاپگو به صفحه‌ی اصلی، مثل یک اپلیکیشن مستقل به آن دسترسی خواهید داشت."
        >
          <ol className="space-y-3 text-sm leading-7 text-plum-900/85 dark:text-cream/85">
            <li>۱. در نوار مرورگر Safari دکمه‌ی اشتراک‌گذاری (Share) را لمس کنید.</li>
            <li>۲. در منوی بازشده گزینه‌ی Add to Home Screen را انتخاب کنید.</li>
            <li>۳. در بالا دکمه‌ی Add را بزنید تا آیکن هاپگو اضافه شود.</li>
          </ol>
          <div className="mt-6">
            <Button variant="plum" className="w-full" onClick={() => setShowIOSGuide(false)}>
              متوجه شدم
            </Button>
          </div>
        </BottomSheet>
      </>
    );
  }

  return null;
}
