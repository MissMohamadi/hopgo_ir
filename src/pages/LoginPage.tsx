import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { BrandLogo } from '@/src/components/BrandLogo';
import { Button } from '@/src/components/Button';
import { NovaCodeCredit } from '@/src/components/NovaCodeCredit';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { MEDIA } from '@/src/content/media';
import { useAuth } from '@/src/features/auth/AuthProvider';
import { cn } from '@/src/utils/cn';
import { isValidIranMobile, normalizeIranMobile, toPersianDigits } from '@/src/utils/format';

export default function LoginPage() {
  const { user, loading, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role') === 'helper' ? 'helper' : 'owner';

  const [phoneInput, setPhoneInput] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!loading && user) {
    return <Navigate to="/app" replace />;
  }

  const normalized = normalizeIranMobile(phoneInput);
  const isPhoneValid = isValidIranMobile(normalized);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!isPhoneValid) {
      setErrorMessage('لطفاً شماره‌ی موبایل ۱۱ رقمی معتبر با شروع ۰۹ وارد کنید.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(normalized, acceptedTerms, requestedRole);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMessage(res.message);
      return;
    }

    if (res.data.isNewUser) {
      navigate('/app/pets?onboarding=1', { replace: true });
    } else {
      navigate('/app', { replace: true });
    }
  };

  return (
    <div className="hopgo-mesh-light flex min-h-[100dvh] flex-col">
      <header className="h-16 px-4 sm:px-6 pt-safe">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl text-sm font-bold text-plum-800 hover:text-plum-950 dark:text-cream"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <BrandLogo size="sm" />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full max-w-4xl items-center gap-8 lg:grid-cols-12">
          {/* Side lifestyle photo on desktop */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="overflow-hidden rounded-[28px] bg-cream-soft shadow-[var(--shadow-elevated)] ring-1 ring-plum-800/8 dark:ring-cream/12">
              <img
                src={MEDIA.caretakerPuppy}
                alt="مراقب در کنار سگ خانگی با لبخند"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover object-top"
              />
            </div>
            <h2 className="mt-5 text-xl font-extrabold text-plum-900 dark:text-cream">
              {requestedRole === 'helper' ? 'شروع فعالیت به‌عنوان همیار' : 'ورود سریع، بدون رمز و کد تایید'}
            </h2>
            <p className="mt-2 text-sm leading-8 text-plum-800/74 dark:text-cream/74">
              اطلاعات شما در این نسخه فقط روی همین مرورگر ذخیره می‌شود و هر زمان می‌توانید از
              تنظیمات پشتیبان بگیرید.
            </p>
          </div>

          {/* Login form card */}
          <div className="lg:col-span-7">
            <div className="mx-auto w-full max-w-md rounded-3xl border border-plum-800/10 bg-white p-6 shadow-[var(--shadow-elevated)] sm:p-8 dark:border-cream/12 dark:bg-plum-900/90">
              <div className="lg:hidden mb-5 overflow-hidden rounded-2xl bg-cream-soft">
                <img
                  src={MEDIA.caretakerPuppy}
                  alt="مراقب در کنار سگ خانگی با لبخند"
                  referrerPolicy="no-referrer"
                  className="h-36 w-full object-cover object-top"
                />
              </div>

              <p className="text-xs font-bold text-coral-700 dark:text-coral">
                {requestedRole === 'helper' ? 'مسیر همیارها' : 'ورود یا ثبت‌نام'}
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold text-plum-900 dark:text-cream">
                با شماره‌ی موبایل وارد شوید
              </h1>
              <p className="mt-2 text-sm leading-7 text-plum-800/72 dark:text-cream/72">
                در نسخه‌ی فعلی نیازی به رمز عبور یا کد تایید نیست. ارقام فارسی و انگلیسی هر دو
                پذیرفته می‌شوند.
              </p>

              <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 space-y-5" noValidate>
                <div className="space-y-1.5">
                  <label
                    htmlFor="login-phone"
                    className="block text-sm font-bold text-plum-900 dark:text-cream"
                  >
                    شماره‌ی موبایل
                  </label>
                  <input
                    id="login-phone"
                    name="phone"
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="09123456789"
                    value={phoneInput}
                    onChange={(event) => {
                      setPhoneInput(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage ? 'login-error' : 'login-phone-hint'}
                    className={cn(
                      'min-h-[52px] w-full rounded-2xl border bg-white px-4 text-start text-lg font-bold tracking-wider tabular-nums text-plum-950 placeholder:font-normal placeholder:tracking-normal placeholder:text-plum-800/35 focus:outline-none dark:bg-plum-950 dark:text-cream dark:placeholder:text-cream/35',
                      errorMessage
                        ? 'border-coral-600 focus:border-coral-600'
                        : 'border-plum-800/18 focus:border-coral dark:border-cream/18'
                    )}
                  />
                  <div className="flex items-center justify-between text-xs text-plum-800/60 dark:text-cream/60">
                    <span id="login-phone-hint">الگو: ۰۹xxxxxxxxx</span>
                    <span className="tabular-nums">
                      {toPersianDigits(normalized.length)} از {toPersianDigits(11)} رقم
                    </span>
                  </div>
                </div>

                {/* Terms & Privacy acceptance */}
                <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl bg-cream-soft/80 p-3.5 text-sm leading-6 text-plum-900/85 dark:bg-plum-950/70 dark:text-cream/85">
                  <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) => {
                        setAcceptedTerms(event.target.checked);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-colors',
                        acceptedTerms
                          ? 'border-mint-600 bg-mint-600 text-white dark:border-mint dark:bg-mint dark:text-plum-950'
                          : 'border-plum-800/25 bg-white dark:border-cream/30 dark:bg-plum-900'
                      )}
                    >
                      {acceptedTerms && <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />}
                    </span>
                  </span>
                  <span>
                    <Link
                      to="/terms"
                      className="font-bold text-plum-900 underline decoration-coral underline-offset-4 dark:text-cream"
                    >
                      قوانین و مقررات
                    </Link>{' '}
                    و{' '}
                    <Link
                      to="/privacy"
                      className="font-bold text-plum-900 underline decoration-mint underline-offset-4 dark:text-cream"
                    >
                      حریم خصوصی
                    </Link>{' '}
                    هاپگو را می‌پذیرم. (برای ثبت‌نام جدید الزامی است)
                  </span>
                </label>

                {errorMessage && (
                  <p
                    id="login-error"
                    role="alert"
                    className="rounded-2xl border border-coral-600/35 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700 dark:border-coral/40 dark:bg-coral/15 dark:text-coral-200"
                  >
                    {errorMessage}
                  </p>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full"
                >
                  <span>{submitting ? 'در حال ورود...' : 'ورود به هاپگو'}</span>
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </Button>
              </form>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-plum-800/60 dark:text-cream/60">
                <ShieldCheck className="h-4 w-4 text-mint-700 dark:text-mint shrink-0" aria-hidden="true" />
                <span>ذخیره‌سازی فقط روی دستگاه شما انجام می‌شود</span>
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-plum-800/8 px-4 py-5 pb-safe text-center text-xs text-plum-800/58 dark:border-cream/10 dark:text-cream/60">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-1.5">
          <p>© ۱۴۰۵ هاپگو. تمامی حقوق محفوظ است.</p>
          <p>
            <NovaCodeCredit />
          </p>
        </div>
      </footer>
    </div>
  );
}
