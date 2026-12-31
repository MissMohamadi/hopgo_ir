import { Check, Copy, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { HOPGO_CONTACT_EMAIL, HOPGO_CONTACT_PHONE } from '@/src/content/contact';

export { HOPGO_CONTACT_EMAIL, HOPGO_CONTACT_PHONE };

interface ContactSheetProps {
  open: boolean;
  onClose: () => void;
}

export function ContactSheet({ open, onClose }: ContactSheetProps) {
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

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

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="تماس با ما"
      description="برای ارتباط و دریافت پشتیبانی از تیم هاپگو می‌توانید از شماره تماس یا ایمیل زیر استفاده کنید."
    >
      <div className="space-y-3.5">
        <div className="flex flex-col items-center justify-between gap-3 rounded-[24px] border border-plum-800/8 bg-[#f4f6f2] p-5 sm:flex-row dark:border-cream/10 dark:bg-plum-950/75">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
              <Phone className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-start">
              <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">شماره تماس پشتیبانی</p>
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

        <div className="flex flex-col items-center justify-between gap-3 rounded-[24px] border border-plum-800/8 bg-[#f4f6f2] p-5 sm:flex-row dark:border-cream/10 dark:bg-plum-950/75">
          <div className="flex items-center gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="text-start">
              <p className="text-xs font-semibold text-plum-800/65 dark:text-cream/65">ایمیل پشتیبانی</p>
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

        <div className="flex justify-end pt-1">
          <Button variant="primary" onClick={onClose} className="w-full sm:w-auto px-8">
            بستن
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
