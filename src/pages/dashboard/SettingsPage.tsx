import {
  Database,
  Download,
  LogOut,
  Palette,
  ShieldCheck,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BottomSheet } from '@/src/components/BottomSheet';
import { Button } from '@/src/components/Button';
import { PWAInstallButton } from '@/src/components/PWAInstallButton';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { useTheme } from '@/src/features/theme/ThemeProvider';
import { backupService } from '@/src/services';
import type { HopGoDatabaseV1 } from '@/src/types';
import { cn } from '@/src/utils/cn';
import { toPersianDigits } from '@/src/utils/format';

export default function SettingsPage() {
  const { user, updateProfile, signOut, refreshUser } = useAuth();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [city, setCity] = useState(user?.city ?? 'تهران');
  const [neighborhood, setNeighborhood] = useState(user?.neighborhood ?? '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [wipeSheetOpen, setWipeSheetOpen] = useState(false);
  const [wiping, setWiping] = useState(false);

  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName);
    setCity(user.city);
    setNeighborhood(user.neighborhood);
  }, [user]);

  const handleSaveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    const res = await updateProfile({
      displayName: displayName.trim(),
      city: city.trim() || 'تهران',
      neighborhood: neighborhood.trim(),
    });
    setSaving(false);
    if (res.ok) {
      setFeedback({ kind: 'success', text: 'اطلاعات پروفایل با موفقیت ذخیره شد.' });
    } else {
      setFeedback({ kind: 'error', text: res.message });
    }
  };

  const handleExport = async () => {
    setFeedback(null);
    const res = await backupService.exportDatabase();
    if (!res.ok) {
      setFeedback({ kind: 'error', text: res.message });
      return;
    }
    const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `hopgo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback({ kind: 'success', text: 'فایل پشتیبان با موفقیت دانلود شد.' });
  };

  const handleImportChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFeedback(null);

    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = await backupService.importDatabase(parsed as HopGoDatabaseV1);
      if (!res.ok) {
        setFeedback({ kind: 'error', text: res.message });
        return;
      }
      await refreshUser();
      setFeedback({ kind: 'success', text: 'فایل پشتیبان بازیابی شد.' });
    } catch {
      setFeedback({ kind: 'error', text: 'خواندن فایل پشتیبان ممکن نبود. لطفاً یک فایل JSON معتبر انتخاب کنید.' });
    }
  };

  const handleWipeAll = async () => {
    setWiping(true);
    const res = await backupService.wipeAllData();
    setWiping(false);
    setWipeSheetOpen(false);
    if (res.ok) {
      await refreshUser();
      navigate('/', { replace: true });
    } else {
      setFeedback({ kind: 'error', text: res.message });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const userInitial = (user?.displayName?.trim() || 'ه').charAt(0);
  const inputClass =
    'min-h-[48px] w-full rounded-2xl border border-plum-800/12 bg-white px-4 text-base text-plum-950 focus:border-coral focus:outline-none dark:border-cream/15 dark:bg-plum-950 dark:text-cream';

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Airy Hero Header */}
      <section className="hopgo-mesh-light overflow-hidden rounded-[32px] border border-plum-800/8 p-5 sm:p-8 shadow-[var(--shadow-soft)] dark:border-cream/10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h1 className="text-[clamp(1.65rem,3vw,2.35rem)] font-extrabold leading-[1.26] text-plum-900 dark:text-cream">
              تنظیمات
            </h1>
            <p className="max-w-xl text-sm leading-7 text-plum-800/72 dark:text-cream/72">
              مدیریت پروفایل، ظاهر نمایشی، پشتیبان‌گیری و کنترل کامل داده‌های محلی
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3.5 rounded-[24px] bg-white/95 px-4 py-3 border border-plum-800/8 shadow-[var(--shadow-soft)] dark:border-cream/12 dark:bg-plum-900/85">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-plum-900 text-lg font-extrabold text-white dark:bg-mint dark:text-plum-950">
                {userInitial}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-plum-900 dark:text-cream">
                  {user.displayName || 'کاربر هاپگو'}
                </p>
                <p className="text-xs font-medium text-plum-800/65 dark:text-cream/65">
                  {user.activeMode === 'helper' ? 'حالت همیار' : 'حالت صاحب پت'}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {feedback && (
        <p
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={cn(
            'rounded-2xl border px-4 py-3 text-sm font-bold',
            feedback.kind === 'success'
              ? 'border-mint/40 bg-mint-50 text-mint-700 dark:bg-mint/15 dark:text-mint-200'
              : 'border-coral-600/35 bg-coral-50 text-coral-700 dark:bg-coral/15 dark:text-coral-200'
          )}
        >
          {feedback.text}
        </p>
      )}

      {/* Balanced 2-column grid matching desktop dashboard polish */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Profile */}
          <form
            onSubmit={(event) => void handleSaveProfile(event)}
            className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 dark:border-cream/10"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                  <User className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">پروفایل من</h2>
                  {user && (
                    <p dir="ltr" className="text-start text-xs font-semibold tabular-nums text-plum-800/60 dark:text-cream/60">
                      {toPersianDigits(user.phone)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="block text-sm font-bold text-plum-900 dark:text-cream">
                نام نمایشی
              </label>
              <input
                id="prof-name"
                type="text"
                placeholder="نام شما برای نمایش در هاپ‌گردی"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="prof-city" className="block text-sm font-bold text-plum-900 dark:text-cream">
                  شهر
                </label>
                <input
                  id="prof-city"
                  type="text"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="prof-neighborhood" className="block text-sm font-bold text-plum-900 dark:text-cream">
                  محله‌ی پیش‌فرض
                </label>
                <input
                  id="prof-neighborhood"
                  type="text"
                  placeholder="مثلاً ونک، امیرآباد..."
                  value={neighborhood}
                  onChange={(event) => setNeighborhood(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <Button type="submit" variant="plum" disabled={saving}>
              {saving ? 'در حال ذخیره...' : 'ذخیره‌ی پروفایل'}
            </Button>
          </form>

          {/* Backup & Restore */}
          <section className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 dark:border-cream/10">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-50 text-mint-700 dark:bg-mint/20 dark:text-mint-200">
                <Database className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">
                  پشتیبان‌گیری و بازیابی
                </h2>
                <p className="mt-1 text-xs leading-6 text-plum-800/70 dark:text-cream/70">
                  داده‌های شما روی این مرورگر ذخیره می‌شوند (نسخه‌ی ساختار ۱). برای جابه‌جایی یا اطمینان،
                  فایل پشتیبان تهیه کنید.
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(event) => void handleImportChange(event)}
              className="sr-only"
            />

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button variant="mint" onClick={() => void handleExport()} className="w-full sm:w-auto">
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>خروجی فایل پشتیبان</span>
              </Button>
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>بازیابی از فایل</span>
              </Button>
            </div>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Theme & PWA */}
          <section className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 dark:border-cream/10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral-50 text-coral-600 dark:bg-coral/20 dark:text-coral">
                <Palette className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">ظاهر و نصب</h2>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-full bg-[#f4f6f2] p-1 border border-plum-800/6 dark:border-cream/10 dark:bg-plum-950">
              {([
                { id: 'light', label: 'روشن' },
                { id: 'dark', label: 'تاریک' },
                { id: 'system', label: 'سیستم' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMode(opt.id)}
                  className={cn(
                    'min-h-[42px] rounded-full text-sm font-extrabold transition-all cursor-pointer',
                    mode === opt.id
                      ? 'bg-white text-plum-900 shadow-xs dark:bg-plum-800 dark:text-cream'
                      : 'text-plum-800/65 hover:text-plum-900 dark:text-cream/65'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <PWAInstallButton />
          </section>

          {/* Legal links & danger actions */}
          <section className="hopgo-card-surface rounded-[28px] border border-plum-800/8 p-5 sm:p-7 space-y-5 dark:border-cream/10">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f4f6f2] text-plum-900 dark:bg-plum-800 dark:text-cream">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="text-base font-extrabold text-plum-900 dark:text-cream">حساب و حریم خصوصی</h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-plum-800 dark:text-cream">
              <Link to="/terms" className="underline underline-offset-4 decoration-coral hover:text-coral-700">
                قوانین و مقررات
              </Link>
              <Link to="/privacy" className="underline underline-offset-4 decoration-mint hover:text-mint-700">
                حریم خصوصی
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 pt-2 border-t border-plum-800/6 dark:border-cream/8">
              <Button variant="secondary" onClick={() => void handleSignOut()} className="w-full justify-center">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>خروج از حساب</span>
              </Button>
              <Button
                variant="ghost"
                onClick={() => setWipeSheetOpen(true)}
                className="w-full justify-center text-coral-700 hover:bg-coral-50 dark:text-coral dark:hover:bg-coral/15"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>حذف همه‌ی داده‌ها</span>
              </Button>
            </div>
          </section>
        </div>
      </div>

      <BottomSheet
        open={wipeSheetOpen}
        onClose={() => setWipeSheetOpen(false)}
        title="حذف کامل همه‌ی داده‌ها"
        description="با تایید این گزینه، تمامی اطلاعات حساب، حیوانات، درخواست‌های هاپ‌گردی، یادآورها و سوابق سلامت از این مرورگر پاک می‌شوند."
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setWipeSheetOpen(false)} className="w-full sm:w-auto">
            انصراف
          </Button>
          <Button
            variant="primary"
            disabled={wiping}
            onClick={() => void handleWipeAll()}
            className="w-full sm:w-auto"
          >
            {wiping ? 'در حال حذف...' : 'بله، همه را پاک کن'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
